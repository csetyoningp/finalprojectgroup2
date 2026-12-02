import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  BrainCircuit,
  Info,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { useGraph } from '../context/GraphContext';
import {
  CLASS_NAMES,
  FEATURE_NAMES,
  WEIGHT_PRESETS,
  runGnnSimulation,
} from '../math/gnn';
import { GRAPH_PRESETS } from '../data/presets';
import { GraphCanvas } from '../components/GraphCanvas';
import { MatrixTable } from '../components/MatrixTable';
import { AggregationType, PageId } from '../types/graph';

interface GnnSimulatorPageProps {
  onNavigate: (page: PageId) => void;
}

const PIPELINE_STAGES = [
  {
    id: 0,
    short: 'Input H⁽⁰⁾',
    title: 'Stage 0 — Initial Node Features H⁽⁰⁾',
    desc: 'Each vertex begins with a 3D feature vector [x₁, x₂, x₃] independent of graph edges.',
  },
  {
    id: 1,
    short: 'Message Pass',
    title: 'Stage 1 — Neighbor Discovery & Message Transmission',
    desc: 'Active vertex v gathers incoming feature messages from its 1-hop neighbors N(v) and itself (self-loop via Ã = A + I).',
  },
  {
    id: 2,
    short: 'Aggregate',
    title: 'Stage 2 — Neighborhood Aggregation (Layer 1)',
    desc: 'Incoming neighbor vectors are combined into a single permutation-invariant summary vector using your chosen aggregator.',
  },
  {
    id: 3,
    short: 'Layer 1 H⁽¹⁾',
    title: 'Stage 3 — Linear Transform & ReLU Activation H⁽¹⁾',
    desc: 'Multiply the aggregated vector by learnable weight matrix W⁽⁰⁾ and apply ReLU(x) = max(0, x) to produce 1-hop embeddings.',
  },
  {
    id: 4,
    short: 'Layer 2 H⁽²⁾',
    title: 'Stage 4 — Second Message-Passing Layer H⁽²⁾',
    desc: 'Repeat message passing over H⁽¹⁾ with W⁽¹⁾ so every vertex captures 2-hop structural context from neighbors-of-neighbors.',
  },
  {
    id: 5,
    short: 'Predict',
    title: 'Stage 5 — Node Classification & Softmax Probabilities',
    desc: 'Project final embeddings H⁽²⁾ through a linear classification head and Softmax to compute class probabilities summing to 1.',
  },
];

const AGG_OPTIONS: { id: AggregationType; label: string; formula: string }[] = [
  {
    id: 'gcn',
    label: 'Normalized GCN',
    formula: '∑ (Ãᵢⱼ / √(D̃ᵢᵢ·D̃ⱼⱼ)) · hⱼ',
  },
  {
    id: 'mean',
    label: 'Mean',
    formula: '(1 / |Ñ(i)|) · ∑ hⱼ',
  },
  {
    id: 'sum',
    label: 'Sum',
    formula: '∑ hⱼ',
  },
  {
    id: 'max',
    label: 'Max Pooling',
    formula: 'max_{j ∈ Ñ(i)} (hⱼ)',
  },
];

const CLASS_COLORS = ['#6C0820', '#5A86CB', '#3D5D91'];

export const GnnSimulatorPage: React.FC<GnnSimulatorPageProps> = ({
  onNavigate,
}) => {
  const { graph, loadPreset, updateNodeFeatures } = useGraph();

  const [aggregation, setAggregation] = useState<AggregationType>('gcn');
  const [weightPreset, setWeightPreset] = useState<'balanced' | 'contrast'>(
    'balanced',
  );
  const [stage, setStage] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    graph.nodes[2]?.id ?? graph.nodes[0]?.id ?? '',
  );
  const [matrixTab, setMatrixTab] = useState<'norm' | 'atilde' | 'w1' | 'w2'>(
    'norm',
  );

  const effectiveNodeId = graph.nodes.some((n) => n.id === selectedNodeId)
    ? selectedNodeId
    : (graph.nodes[0]?.id ?? '');

  const sim = useMemo(
    () => runGnnSimulation(graph, aggregation, weightPreset),
    [graph, aggregation, weightPreset],
  );

  // Side-by-side comparison of all 4 aggregators on the selected node
  const aggComparison = useMemo(() => {
    if (!effectiveNodeId || graph.nodes.length === 0) return [];
    return (['gcn', 'mean', 'sum', 'max'] as AggregationType[]).map((agg) => {
      const r = runGnnSimulation(graph, agg, weightPreset);
      return {
        agg,
        label: AGG_OPTIONS.find((o) => o.id === agg)!.label,
        vec: r.layer1.aggregatedVectors[effectiveNodeId] ?? [0, 0, 0],
        out: r.layer1.outputEmbeddings[effectiveNodeId] ?? [0, 0, 0],
      };
    });
  }, [effectiveNodeId, graph, weightPreset]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stage >= PIPELINE_STAGES.length - 1) {
      setIsPlaying(false);
      return;
    }
    const t = window.setTimeout(() => {
      setStage((s) => Math.min(PIPELINE_STAGES.length - 1, s + 1));
    }, 1500);
    return () => window.clearTimeout(t);
  }, [isPlaying, stage]);

  const selectedNode = useMemo(
    () => graph.nodes.find((n) => n.id === effectiveNodeId) ?? null,
    [graph.nodes, effectiveNodeId],
  );

  const activeLayer = stage >= 4 ? sim.layer2 : sim.layer1;
  const activeMessages = effectiveNodeId
    ? (activeLayer.messagesByTarget[effectiveNodeId] ?? [])
    : [];

  const { neighborNodeIds, activeEdgeIds } = useMemo(() => {
    if (!effectiveNodeId || stage === 0 || stage === 5) {
      return { neighborNodeIds: [] as string[], activeEdgeIds: [] as string[] };
    }
    const senderIds = activeMessages
      .filter((m) => !m.isSelfLoop)
      .map((m) => m.sourceId);
    const senderSet = new Set(senderIds);

    const eIds = graph.edges
      .filter((e) =>
        graph.directed
          ? e.target === effectiveNodeId && senderSet.has(e.source)
          : (e.target === effectiveNodeId && senderSet.has(e.source)) ||
            (e.source === effectiveNodeId && senderSet.has(e.target)),
      )
      .map((e) => e.id);

    return { neighborNodeIds: senderIds, activeEdgeIds: eIds };
  }, [activeMessages, effectiveNodeId, graph.directed, graph.edges, stage]);

  const nodeClassMap = useMemo(() => {
    if (stage < 5) return undefined;
    const map: Record<string, number> = {};
    for (const p of sim.predictions) {
      map[p.nodeId] = p.predictedClassIndex;
    }
    return map;
  }, [sim.predictions, stage]);

  const nodeSubLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    if (stage === 5) {
      for (const p of sim.predictions) {
        map[p.nodeId] = `${Math.round(p.confidence * 100)}%`;
      }
    } else if (stage >= 4) {
      for (const n of graph.nodes) {
        const v = sim.layer2.outputEmbeddings[n.id] ?? [0, 0, 0];
        map[n.id] = `h²:[${v[0].toFixed(1)},${v[1].toFixed(1)}]`;
      }
    } else if (stage >= 3) {
      for (const n of graph.nodes) {
        const v = sim.layer1.outputEmbeddings[n.id] ?? [0, 0, 0];
        map[n.id] = `h¹:[${v[0].toFixed(1)},${v[1].toFixed(1)}]`;
      }
    }
    return map;
  }, [graph.nodes, sim, stage]);

  const selectedPrediction = useMemo(
    () => sim.predictions.find((p) => p.nodeId === effectiveNodeId) ?? null,
    [effectiveNodeId, sim.predictions],
  );

  // 2D embedding scatter points (Dim 1 vs Dim 3 for clear cluster separation)
  const scatterData = useMemo(() => {
    return sim.predictions.map((pred) => {
      const emb =
        stage === 0
          ? (sim.layer1.inputEmbeddings[pred.nodeId] ?? [0, 0, 0])
          : stage <= 3
            ? (sim.layer1.outputEmbeddings[pred.nodeId] ?? [0, 0, 0])
            : (sim.layer2.outputEmbeddings[pred.nodeId] ?? [0, 0, 0]);
      return {
        label: pred.label,
        x: Number(emb[0].toFixed(3)),
        y: Number(emb[2].toFixed(3)),
        z: Number((emb[1] * 100 + 40).toFixed(0)),
        classIndex: pred.predictedClassIndex,
        className: pred.predictedClassName,
      };
    });
  }, [sim, stage]);

  const stageInfo = PIPELINE_STAGES[stage];

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-[#6C0820] uppercase">
            Core Interactive Simulation
          </p>
          <h1 className="text-2xl font-extrabold text-[#1F1720] sm:text-3xl">
            Graph Neural Network Simulator
          </h1>
          <p className="mt-1 text-sm text-[#544650]">
            Step through message passing, neighborhood aggregation, multi-layer embeddings, and Softmax node classification on your graph.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              loadPreset('karate-community');
              setStage(1);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#6C0820] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#4E0517]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Two-Community GNN Demo
          </button>
          <select
            value={GRAPH_PRESETS.find((p) => p.name === graph.name)?.id ?? ''}
            onChange={(e) => {
              if (e.target.value) loadPreset(e.target.value);
            }}
            className="rounded-xl border border-[#6C0820]/18 bg-white px-3 py-2 text-xs font-semibold text-[#1F1720]"
            aria-label="Select GNN sample dataset"
          >
            <option value="">Active Playground Graph</option>
            {GRAPH_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Educational Transparency Callout */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#5A86CB]/30 bg-white/90 px-4 py-3 text-xs leading-relaxed text-[#352A33] shadow-xs">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5A86CB]" />
        <p>
          <strong className="text-[#3D5D91]">Educational Forward-Pass Simulator:</strong>{' '}
          This module executes exact, mathematically valid 2-layer GNN matrix operations with transparent deterministic weight matrices{' '}
          <code className="font-mono font-bold text-[#6C0820]">W⁽⁰⁾, W⁽¹⁾</code> so every intermediate number is reproducible by hand. Unlike a production model trained via backpropagation on labeled datasets, weights here are fixed educational presets.
        </p>
      </div>

      {/* Pipeline Stepper + Aggregator Selector */}
      <div className="glass-panel space-y-4 rounded-2xl p-4 sm:p-5">
        {/* Stage Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {PIPELINE_STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStage(st.id);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  stage === st.id
                    ? 'bg-[#6C0820] text-white shadow-sm'
                    : stage > st.id
                      ? 'bg-[#F2DCDB] text-[#6C0820]'
                      : 'bg-[#FAF2F2] text-[#3D5D91] hover:bg-[#F2DCDB]/70'
                }`}
              >
                {st.id}. {st.short}
              </button>
            ))}
          </div>

          {/* Step Playback Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStage(0);
              }}
              className="rounded-xl border border-[#3D5D91]/20 bg-white p-2 text-[#3D5D91] hover:bg-[#FAF2F2]"
              title="Reset stages"
              aria-label="Reset stages"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStage((s) => Math.max(0, s - 1));
              }}
              disabled={stage === 0}
              className="rounded-xl border border-[#3D5D91]/20 bg-white p-2 text-[#3D5D91] hover:bg-[#FAF2F2] disabled:opacity-40"
              aria-label="Previous stage"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (stage >= PIPELINE_STAGES.length - 1) {
                  setStage(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3D5D91] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#2B446D]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause' : 'Step Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStage((s) => Math.min(PIPELINE_STAGES.length - 1, s + 1));
              }}
              disabled={stage === PIPELINE_STAGES.length - 1}
              className="rounded-xl border border-[#3D5D91]/20 bg-white p-2 text-[#3D5D91] hover:bg-[#FAF2F2] disabled:opacity-40"
              aria-label="Next stage"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Aggregation Method & Weight Preset */}
        <div className="grid grid-cols-1 gap-3 border-t border-[#6C0820]/10 pt-3.5 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <p className="mb-1.5 text-[10px] font-bold tracking-wider text-[#3D5D91] uppercase">
              C. Neighborhood Aggregation Rule
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {AGG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAggregation(opt.id)}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    aggregation === opt.id
                      ? 'border-[#6C0820] bg-[#6C0820] text-white shadow-sm'
                      : 'border-[#6C0820]/12 bg-white text-[#1F1720] hover:bg-[#FAF2F2]'
                  }`}
                >
                  <p className="text-xs font-bold">{opt.label}</p>
                  <p
                    className={`mt-0.5 truncate font-mono text-[10px] ${
                      aggregation === opt.id ? 'text-[#F2DCDB]' : 'text-[#5A86CB]'
                    }`}
                  >
                    {opt.formula}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4">
            <p className="mb-1.5 text-[10px] font-bold tracking-wider text-[#3D5D91] uppercase">
              Weight Matrix Preset W⁽ˡ⁾
            </p>
            <div className="flex gap-2">
              {(['balanced', 'contrast'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setWeightPreset(key)}
                  className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                    weightPreset === key
                      ? 'border-[#3D5D91] bg-[#3D5D91] text-white'
                      : 'border-[#3D5D91]/20 bg-white text-[#3D5D91] hover:bg-[#FAF2F2]'
                  }`}
                >
                  {key === 'balanced' ? 'Balanced' : 'High-Contrast'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Empty State Guard */}
      {graph.nodes.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center">
          <p className="text-base font-bold text-[#6C0820]">
            No Vertices to Simulate
          </p>
          <p className="mt-1 text-xs text-[#544650]">
            Create a graph in Graph Playground or load a GNN sample dataset above.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('playground')}
            className="mt-4 rounded-xl bg-[#6C0820] px-4 py-2 text-xs font-bold text-white"
          >
            Go to Graph Playground
          </button>
        </div>
      ) : (
        <>
          {/* Main Interactive Split: Graph Message-Passing Canvas + Active Node Computation */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Left Canvas */}
            <div className="space-y-3.5 xl:col-span-7">
              <GraphCanvas
                graph={graph}
                heightClass="h-[410px] sm:h-[460px]"
                interactiveMode="select"
                draggable={false}
                activeNodeId={stage === 5 ? null : effectiveNodeId}
                selectedNodeId={stage === 5 ? effectiveNodeId : null}
                neighborNodeIds={neighborNodeIds}
                activeEdgeIds={activeEdgeIds}
                nodeClassMap={nodeClassMap}
                nodeSubLabelMap={nodeSubLabelMap}
                onNodeClick={(id) => setSelectedNodeId(id)}
              />

              {/* Stage Narrative & Legend */}
              <div className="glass-misty rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold text-[#6C0820]">
                    {stageInfo.title}
                  </h2>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#3D5D91]">
                    Click any node to inspect its messages
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#4C3E48]">
                  {stageInfo.desc}
                </p>
                {stage === 5 ? (
                  <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-bold">
                    {CLASS_NAMES.map((cname, idx) => (
                      <span key={cname} className="inline-flex items-center gap-1.5">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: CLASS_COLORS[idx] }}
                        />
                        {cname}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-semibold text-[#4C3E48]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded-full bg-[#6C0820] ring-2 ring-[#F2AEBC]" />
                      Target Node ({selectedNode?.label})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded-full bg-[#5A86CB]" />
                      Sending Neighbors ({neighborNodeIds.length})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-0.5 w-5 border-t-2 border-dashed border-[#5A86CB]" />
                      Message Flow
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Active Node Message Passing & Prediction Panel */}
            <div className="space-y-4 xl:col-span-5">
              {/* Target Node Selector & Editable H(0) */}
              {selectedNode && (
                <div className="glass-panel space-y-3.5 rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BrainCircuit className="h-4 w-4 text-[#6C0820]" />
                      <h3 className="text-sm font-bold text-[#1F1720]">
                        B. Message Passing Inspector
                      </h3>
                    </div>
                    <select
                      value={effectiveNodeId}
                      onChange={(e) => setSelectedNodeId(e.target.value)}
                      className="rounded-xl border border-[#6C0820]/20 bg-[#FAF2F2] px-2.5 py-1 text-xs font-bold text-[#6C0820]"
                      aria-label="Select target vertex for GNN inspection"
                    >
                      {graph.nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          Target: {n.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quick inline H(0) feature sliders */}
                  <div className="rounded-xl bg-[#FAF2F2] p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#6C0820]">
                        Edit {selectedNode.label} Input Features H⁽⁰⁾
                      </span>
                      <span className="font-mono font-semibold text-[#3D5D91]">
                        [{selectedNode.features.map((v) => v.toFixed(2)).join(', ')}]
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {selectedNode.features.map((fVal, i) => (
                        <label key={i} className="block text-[10px] text-[#4C3E48]">
                          <span className="block truncate font-semibold">
                            x{i + 1}: {fVal.toFixed(2)}
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={fVal}
                            onChange={(e) => {
                              const next = [...selectedNode.features] as [
                                number,
                                number,
                                number,
                              ];
                              next[i] = parseFloat(e.target.value);
                              updateNodeFeatures(selectedNode.id, next);
                            }}
                            className="mt-1 h-1.5 w-full accent-[#6C0820]"
                          />
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Incoming Messages Table */}
                  <div>
                    <p className="text-[11px] font-bold tracking-wide text-[#3D5D91] uppercase">
                      Incoming Messages to “{selectedNode.label}” (Layer{' '}
                      {activeLayer.layerIndex})
                    </p>
                    <div className="mt-2 max-h-44 space-y-1.5 overflow-y-auto pr-1">
                      {activeMessages.map((msg) => (
                        <div
                          key={msg.sourceId}
                          className="flex items-center justify-between rounded-xl border border-[#6C0820]/10 bg-white px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-bold text-[#6C0820]">
                              {msg.sourceLabel}
                            </span>
                            {msg.isSelfLoop && (
                              <span className="ml-1.5 rounded bg-[#F2DCDB] px-1.5 py-0.5 text-[10px] font-bold text-[#6C0820]">
                                self-loop
                              </span>
                            )}
                            <p className="font-mono text-[10px] text-[#5B4B56]">
                              h = [{msg.rawVector.map((v) => v.toFixed(2)).join(', ')}]
                            </p>
                          </div>
                          <div className="text-right font-mono">
                            <span className="text-[10px] font-bold text-[#5A86CB]">
                              coeff {msg.normCoefficient.toFixed(3)}
                            </span>
                            <p className="text-[11px] font-semibold text-[#3D5D91]">
                              → [{msg.weightedMessage.map((v) => v.toFixed(2)).join(', ')}]
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Aggregation -> Linear -> ReLU Summary */}
                  <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#6C0820]/12 bg-[#FAF2F2]/80 p-3 font-mono text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-sans text-[11px] font-bold text-[#3D5D91]">
                        Aggregated ({aggregation.toUpperCase()}):
                      </span>
                      <span className="font-bold text-[#1F1720]">
                        [
                        {(
                          activeLayer.aggregatedVectors[effectiveNodeId] ?? [0, 0, 0]
                        )
                          .map((v) => v.toFixed(3))
                          .join(', ')}
                        ]
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-sans text-[11px] font-bold text-[#3D5D91]">
                        Pre-ReLU (Agg · W):
                      </span>
                      <span className="text-[#4C3E48]">
                        [
                        {(activeLayer.preActivation[effectiveNodeId] ?? [0, 0, 0])
                          .map((v) => v.toFixed(3))
                          .join(', ')}
                        ]
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#6C0820]/10 pt-1.5">
                      <span className="font-sans text-[11px] font-bold text-[#6C0820]">
                        Output H⁽{activeLayer.layerIndex}⁾ = ReLU(·):
                      </span>
                      <span className="font-extrabold text-[#6C0820]">
                        [
                        {(
                          activeLayer.outputEmbeddings[effectiveNodeId] ?? [0, 0, 0]
                        )
                          .map((v) => v.toFixed(3))
                          .join(', ')}
                        ]
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* E. Node Classification Prediction Card */}
              {selectedPrediction && (
                <div className="glass-panel space-y-3 rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#1F1720]">
                      E. Softmax Prediction — “{selectedPrediction.label}”
                    </h3>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                      style={{
                        backgroundColor:
                          CLASS_COLORS[selectedPrediction.predictedClassIndex],
                      }}
                    >
                      {selectedPrediction.predictedClassName}
                    </span>
                  </div>

                  <p className="text-[11px] leading-relaxed text-[#544650]">
                    Logits{' '}
                    <code className="font-mono font-semibold text-[#6C0820]">
                      z = H⁽²⁾·W_cls + b = [
                      {selectedPrediction.logits.map((v) => v.toFixed(2)).join(', ')}]
                    </code>{' '}
                    are converted via{' '}
                    <code className="font-mono">P(c) = exp(z_c) / ∑ exp(z_k)</code>.
                  </p>

                  <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={CLASS_NAMES.map((name, idx) => ({
                          name,
                          prob: Number(
                            (selectedPrediction.probabilities[idx] * 100).toFixed(1),
                          ),
                        }))}
                        layout="vertical"
                        margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#F2DCDB" />
                        <XAxis
                          type="number"
                          domain={[0, 100]}
                          unit="%"
                          tick={{ fontSize: 10, fill: '#3D5D91' }}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={118}
                          tick={{ fontSize: 10, fill: '#1F1720', fontWeight: 600 }}
                        />
                        <RechartsTooltip
                          formatter={(val: number) => [`${val}%`, 'Probability']}
                        />
                        <Bar dataKey="prob" radius={[0, 8, 8, 0]}>
                          {CLASS_NAMES.map((_, i) => (
                            <Cell key={i} fill={CLASS_COLORS[i]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* GCN Mathematical Formula Breakdown */}
          <section className="glass-panel rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#6C0820]" />
                <h2 className="text-base font-extrabold text-[#1F1720]">
                  Simplified GCN Propagation Formula (Kipf &amp; Welling, 2017)
                </h2>
              </div>
              <span className="rounded-full bg-[#F2DCDB] px-3 py-1 text-[11px] font-bold text-[#6C0820]">
                {WEIGHT_PRESETS[weightPreset].name}
              </span>
            </div>

            <div className="math-formula mt-4 overflow-x-auto rounded-2xl px-4 py-3.5 text-center text-sm font-bold text-[#6C0820] sm:text-base">
              H<sup>(l+1)</sup> = σ( D̃<sup>−1/2</sup> Ã D̃<sup>−1/2</sup> H<sup>(l)</sup> W<sup>(l)</sup> )
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  sym: 'Ã = A + I',
                  title: 'Adjacency + Self-Loops',
                  text: 'Adds the identity matrix I to A so each vertex retains its own previous features alongside neighbor features.',
                },
                {
                  sym: 'D̃ᵢᵢ = ∑ⱼ Ãᵢⱼ',
                  title: 'Degree Matrix',
                  text: 'Diagonal matrix recording the total self-inclusive degree (or weight sum) of each vertex.',
                },
                {
                  sym: 'D̃⁻¹/² Ã D̃⁻¹/²',
                  title: 'Symmetric Normalization',
                  text: 'Scales messages inversely by √(dᵢ·dⱼ) to prevent high-degree hubs from blowing up embedding magnitudes.',
                },
                {
                  sym: 'H⁽ˡ⁾ ∈ ℝ^(|V|×d)',
                  title: 'Node Feature Matrix',
                  text: `Row i holds the ${FEATURE_NAMES.length}D representation of vertex i at layer l (${FEATURE_NAMES.join(', ')}).`,
                },
                {
                  sym: 'W⁽ˡ⁾ ∈ ℝ^(d×d′)',
                  title: 'Layer Weight Matrix',
                  text: 'Shared linear transformation applied identically across every vertex to project aggregated signals.',
                },
                {
                  sym: 'σ(x) = ReLU(x)',
                  title: 'Non-Linear Activation',
                  text: 'Applies max(0, x) element-wise so stacked GNN layers learn non-linear structural representations.',
                },
              ].map((item) => (
                <div
                  key={item.sym}
                  className="rounded-xl border border-[#6C0820]/10 bg-[#FAF2F2]/70 p-3.5"
                >
                  <p className="font-mono text-xs font-extrabold text-[#6C0820]">
                    {item.sym}
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#3D5D91]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#4C3E48]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* D. Embeddings Table + 2D Embedding Scatter + Aggregator Comparison */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Embeddings & Classification Table */}
            <div className="glass-panel rounded-2xl p-5 xl:col-span-7">
              <h2 className="text-sm font-bold text-[#1F1720]">
                D. Node Embedding Evolution (H⁽⁰⁾ → H⁽¹⁾ → H⁽²⁾) &amp; Predictions
              </h2>
              <p className="mt-1 text-xs text-[#544650]">
                Numerical feature vectors for every vertex across both GNN propagation layers.
              </p>

              <div className="mt-3.5 overflow-x-auto rounded-xl border border-[#6C0820]/12">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF2F2] text-[#6C0820]">
                    <tr>
                      <th className="px-3 py-2.5 font-bold">Node</th>
                      <th className="px-3 py-2.5 font-bold">H⁽⁰⁾ Input</th>
                      <th className="px-3 py-2.5 font-bold">H⁽¹⁾ Layer 1</th>
                      <th className="px-3 py-2.5 font-bold">H⁽²⁾ Layer 2</th>
                      <th className="px-3 py-2.5 font-bold">Predicted Class</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#6C0820]/8 bg-white font-mono text-[11px]">
                    {sim.predictions.map((pred) => {
                      const h0 = sim.layer1.inputEmbeddings[pred.nodeId] ?? [0, 0, 0];
                      const h1 = sim.layer1.outputEmbeddings[pred.nodeId] ?? [0, 0, 0];
                      const h2 = sim.layer2.outputEmbeddings[pred.nodeId] ?? [0, 0, 0];
                      return (
                        <tr
                          key={pred.nodeId}
                          onClick={() => setSelectedNodeId(pred.nodeId)}
                          className={`cursor-pointer transition ${
                            effectiveNodeId === pred.nodeId
                              ? 'bg-[#F2AEBC]/25'
                              : 'hover:bg-[#FAF2F2]'
                          }`}
                        >
                          <td className="px-3 py-2 font-sans font-bold text-[#6C0820]">
                            {pred.label}
                          </td>
                          <td className="px-3 py-2 text-[#544650]">
                            [{h0.map((v) => v.toFixed(2)).join(', ')}]
                          </td>
                          <td className="px-3 py-2 text-[#3D5D91]">
                            [{h1.map((v) => v.toFixed(2)).join(', ')}]
                          </td>
                          <td className="px-3 py-2 font-semibold text-[#1F1720]">
                            [{h2.map((v) => v.toFixed(2)).join(', ')}]
                          </td>
                          <td className="px-3 py-2 font-sans">
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                              style={{
                                backgroundColor:
                                  CLASS_COLORS[pred.predictedClassIndex],
                              }}
                            >
                              {pred.predictedClassName} (
                              {Math.round(pred.confidence * 100)}%)
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2D Embedding Space Scatter Plot + Aggregator Comparison */}
            <div className="space-y-4 xl:col-span-5">
              <div className="glass-panel rounded-2xl p-5">
                <h3 className="text-sm font-bold text-[#1F1720]">
                  2D Embedding Space Projection (
                  {stage === 0 ? 'H⁽⁰⁾' : stage <= 3 ? 'H⁽¹⁾' : 'H⁽²⁾'})
                </h3>
                <p className="mt-0.5 text-xs text-[#544650]">
                  Plots embedding Dimension 1 vs Dimension 3; connected communities drift together after propagation.
                </p>
                <div className="mt-3 h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 16, bottom: 10, left: -12 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F2DCDB" />
                      <XAxis
                        type="number"
                        dataKey="x"
                        name="Dim 1"
                        tick={{ fontSize: 10, fill: '#3D5D91' }}
                      />
                      <YAxis
                        type="number"
                        dataKey="y"
                        name="Dim 3"
                        tick={{ fontSize: 10, fill: '#3D5D91' }}
                      />
                      <ZAxis type="number" dataKey="z" range={[70, 200]} />
                      <RechartsTooltip
                        cursor={{ strokeDasharray: '3 3' }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload as (typeof scatterData)[0];
                          return (
                            <div className="rounded-xl border border-[#6C0820]/15 bg-white px-3 py-2 text-xs shadow-md">
                              <p className="font-bold text-[#6C0820]">
                                Vertex {d.label}
                              </p>
                              <p className="font-mono text-[11px] text-[#3D5D91]">
                                ({d.x}, {d.y})
                              </p>
                              <p className="text-[11px] font-semibold">
                                {d.className}
                              </p>
                            </div>
                          );
                        }}
                      />
                      <Scatter data={scatterData} name="Nodes">
                        {scatterData.map((entry, idx) => (
                          <Cell
                            key={idx}
                            fill={CLASS_COLORS[entry.classIndex]}
                          />
                        ))}
                      </Scatter>
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Side-by-Side Aggregator Comparison */}
              <div className="glass-panel rounded-2xl p-5">
                <h3 className="text-xs font-bold tracking-wider text-[#6C0820] uppercase">
                  Aggregator Comparison for “{selectedNode?.label}” (Layer 1)
                </h3>
                <div className="mt-2.5 space-y-1.5 font-mono text-[11px]">
                  {aggComparison.map((row) => (
                    <div
                      key={row.agg}
                      onClick={() => setAggregation(row.agg)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 transition ${
                        aggregation === row.agg
                          ? 'border-[#6C0820] bg-[#F2DCDB]/60 font-bold text-[#6C0820]'
                          : 'border-[#6C0820]/10 bg-white text-[#352A33] hover:bg-[#FAF2F2]'
                      }`}
                    >
                      <span className="font-sans font-bold">{row.label}</span>
                      <span>
                        [{row.vec.map((v) => v.toFixed(2)).join(', ')}]
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Underlying Matrices Inspector */}
          <section className="glass-panel space-y-3.5 rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#1F1720]">
                  Inspect Underlying GNN Matrices
                </h2>
                <p className="text-xs text-[#544650]">
                  Verify the exact matrices multiplying H⁽ˡ⁾ in this simulation.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { id: 'norm' as const, label: 'D̃⁻¹/² Ã D̃⁻¹/²' },
                  { id: 'atilde' as const, label: 'Ã = A + I' },
                  { id: 'w1' as const, label: 'Weights W⁽⁰⁾' },
                  { id: 'w2' as const, label: 'Weights W⁽¹⁾' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setMatrixTab(t.id)}
                    className={`rounded-xl px-3 py-1.5 font-mono text-xs font-bold transition ${
                      matrixTab === t.id
                        ? 'bg-[#3D5D91] text-white'
                        : 'bg-[#FAF2F2] text-[#3D5D91] hover:bg-[#F2DCDB]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {matrixTab === 'norm' && (
              <MatrixTable
                rowLabels={sim.nodeLabels}
                colLabels={sim.nodeLabels}
                values={sim.normalizedAdj}
                precision={3}
                highlightRowIndex={sim.nodeOrder.indexOf(effectiveNodeId)}
                caption="Normalized Message-Passing Adjacency Matrix D̃⁻¹/² Ã D̃⁻¹/²"
              />
            )}
            {matrixTab === 'atilde' && (
              <MatrixTable
                rowLabels={sim.nodeLabels}
                colLabels={sim.nodeLabels}
                values={sim.aTilde}
                precision={2}
                highlightRowIndex={sim.nodeOrder.indexOf(effectiveNodeId)}
                caption="Self-Loop Augmented Adjacency Matrix Ã = A + I"
              />
            )}
            {matrixTab === 'w1' && (
              <MatrixTable
                rowLabels={['x₁', 'x₂', 'x₃']}
                colLabels={['h₁', 'h₂', 'h₃']}
                values={sim.layer1.weightMatrix}
                precision={2}
                caption="Layer 1 Linear Transformation Matrix W⁽⁰⁾ (3 × 3)"
              />
            )}
            {matrixTab === 'w2' && (
              <MatrixTable
                rowLabels={['h₁', 'h₂', 'h₃']}
                colLabels={['z₁', 'z₂', 'z₃']}
                values={sim.layer2.weightMatrix}
                precision={2}
                caption="Layer 2 Linear Transformation Matrix W⁽¹⁾ (3 × 3)"
              />
            )}
          </section>
        </>
      )}
    </div>
  );
};
