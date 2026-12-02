import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BrainCircuit,
  CircleDot,
  GitBranch,
  Grid,
  LayoutGrid,
  Link2,
  MousePointer2,
  Plus,
  RotateCcw,
  Sigma,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useGraph } from '../context/GraphContext';
import { GRAPH_PRESETS } from '../data/presets';
import { FEATURE_NAMES } from '../math/gnn';
import { GraphCanvas } from '../components/GraphCanvas';
import { ConfirmModal } from '../components/ConfirmModal';
import { Tooltip } from '../components/Tooltip';
import { PageId } from '../types/graph';

interface PlaygroundPageProps {
  onNavigate: (page: PageId) => void;
}

type ToolMode = 'select' | 'add-node' | 'connect';

export const PlaygroundPage: React.FC<PlaygroundPageProps> = ({ onNavigate }) => {
  const {
    graph,
    addNode,
    deleteNode,
    updateNodeLabel,
    updateNodeFeatures,
    updateNodePosition,
    addEdge,
    deleteEdge,
    updateEdgeWeight,
    setDirected,
    setWeighted,
    loadPreset,
    resetToDefault,
    clearGraph,
    applyLayout,
  } = useGraph();

  const [mode, setMode] = useState<ToolMode>('select');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    graph.nodes[0]?.id ?? null,
  );
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);

  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [edgeSrc, setEdgeSrc] = useState<string>(graph.nodes[0]?.id ?? '');
  const [edgeTgt, setEdgeTgt] = useState<string>(graph.nodes[1]?.id ?? '');
  const [edgeWeightInput, setEdgeWeightInput] = useState('1');

  const [feedback, setFeedback] = useState<{
    type: 'info' | 'error';
    text: string;
  } | null>(null);

  const [confirmAction, setConfirmAction] = useState<
    null | { type: 'reset' | 'clear' | 'delete-node'; nodeId?: string }
  >(null);

  const selectedNode = useMemo(
    () => graph.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [graph.nodes, selectedNodeId],
  );

  const selectedEdge = useMemo(
    () => graph.edges.find((e) => e.id === selectedEdgeId) ?? null,
    [graph.edges, selectedEdgeId],
  );

  const labelMap = useMemo(
    () => new Map(graph.nodes.map((n) => [n.id, n.label])),
    [graph.nodes],
  );

  const selectedNeighbors = useMemo(() => {
    if (!selectedNode) return { nodeIds: [] as string[], edgeIds: [] as string[] };
    const nSet = new Set<string>();
    const eIds: string[] = [];
    for (const e of graph.edges) {
      if (e.source === selectedNode.id) {
        if (e.target !== selectedNode.id) nSet.add(e.target);
        eIds.push(e.id);
      } else if (e.target === selectedNode.id) {
        if (e.source !== selectedNode.id) nSet.add(e.source);
        eIds.push(e.id);
      }
    }
    return { nodeIds: Array.from(nSet), edgeIds: eIds };
  }, [graph.edges, selectedNode]);

  const showMessage = (text: string, type: 'info' | 'error' = 'info') => {
    setFeedback({ type, text });
  };

  const handleCanvasClick = (pos: { x: number; y: number }) => {
    if (mode === 'add-node') {
      const node = addNode(newNodeLabel || undefined, pos.x, pos.y);
      setNewNodeLabel('');
      setSelectedNodeId(node.id);
      setSelectedEdgeId(null);
      showMessage(`Created vertex "${node.label}" at (${node.x}, ${node.y}).`);
      return;
    }

    if (mode === 'connect') {
      setConnectSourceId(null);
      return;
    }

    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  };

  const handleNodeClick = (nodeId: string) => {
    if (mode === 'connect') {
      if (!connectSourceId) {
        setConnectSourceId(nodeId);
        showMessage(
          `Selected source "${labelMap.get(nodeId)}". Now click a target vertex to create an edge.`,
        );
        return;
      }

      const w = parseFloat(edgeWeightInput);
      const res = addEdge(connectSourceId, nodeId, Number.isFinite(w) ? w : 1);
      if (res.ok) {
        showMessage(
          `Connected "${labelMap.get(connectSourceId)}" ${graph.directed ? '→' : '—'} "${labelMap.get(nodeId)}".`,
        );
      } else {
        showMessage(res.message ?? 'Could not create edge.', 'error');
      }
      setConnectSourceId(null);
      return;
    }

    setSelectedNodeId(nodeId);
    setSelectedEdgeId(null);
  };

  const handleEdgeClick = (edgeId: string) => {
    setSelectedEdgeId(edgeId);
    setSelectedNodeId(null);
    setConnectSourceId(null);
  };

  const handleQuickAddNode = (e: React.FormEvent) => {
    e.preventDefault();
    const node = addNode(newNodeLabel || undefined);
    setNewNodeLabel('');
    setSelectedNodeId(node.id);
    setSelectedEdgeId(null);
    showMessage(`Added vertex "${node.label}". Drag it on the canvas to reposition.`);
  };

  const handleQuickAddEdge = (e: React.FormEvent) => {
    e.preventDefault();
    const s = edgeSrc || graph.nodes[0]?.id;
    const t = edgeTgt || graph.nodes[1]?.id || graph.nodes[0]?.id;
    const w = parseFloat(edgeWeightInput);
    const res = addEdge(s, t, Number.isFinite(w) ? w : 1);
    if (res.ok) {
      showMessage(
        `Added edge ${labelMap.get(s)} ${graph.directed ? '→' : '—'} ${labelMap.get(t)}.`,
      );
    } else {
      showMessage(res.message ?? 'Unable to connect vertices.', 'error');
    }
  };

  const handleConfirm = () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'reset') {
      resetToDefault();
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
      setConnectSourceId(null);
      showMessage('Restored default Academic Citation Network.');
    } else if (confirmAction.type === 'clear') {
      clearGraph();
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
      setConnectSourceId(null);
      showMessage('Cleared canvas. Click "Add Node" to build a fresh graph.');
    } else if (confirmAction.type === 'delete-node' && confirmAction.nodeId) {
      const lbl = labelMap.get(confirmAction.nodeId) ?? 'vertex';
      deleteNode(confirmAction.nodeId);
      setSelectedNodeId(null);
      showMessage(`Deleted vertex "${lbl}" and its incident edges.`);
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-[#6C0820] uppercase">
            Interactive Graph Editor
          </p>
          <h1 className="text-2xl font-extrabold text-[#1F1720] sm:text-3xl">
            Graph Playground
          </h1>
          <p className="mt-1 text-sm text-[#544650]">
            Construct and edit vertices, edges, weights, and 3D node feature vectors. Every change updates all analyzers live.
          </p>
        </div>

        {/* Cross-Module Quick Launch */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#3D5D91]/20 bg-white px-3.5 py-2 text-xs font-bold text-[#3D5D91] transition hover:bg-[#F2DCDB]/50 hover:text-[#6C0820]"
          >
            <Sigma className="h-3.5 w-3.5" />
            Analyze Matrices
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gnn')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#6C0820] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#4E0517]"
          >
            <BrainCircuit className="h-3.5 w-3.5" />
            Simulate GNN
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mode & Controls Bar */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5">
        {/* Interaction Modes */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'select' as ToolMode, label: 'Select / Drag', icon: MousePointer2 },
            { id: 'add-node' as ToolMode, label: 'Click to Add Node', icon: Plus },
            { id: 'connect' as ToolMode, label: 'Connect Edge', icon: Link2 },
          ].map((tool) => {
            const Icon = tool.icon;
            const active = mode === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setMode(tool.id);
                  setConnectSourceId(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-[#6C0820] text-white shadow-sm'
                    : 'bg-[#FAF2F2] text-[#3D5D91] hover:bg-[#F2DCDB]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tool.label}
              </button>
            );
          })}
        </div>

        {/* Graph Type Toggles + Layouts + Reset */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#3D5D91]/15 bg-white p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setDirected(false)}
              className={`rounded-lg px-2.5 py-1.5 transition ${
                !graph.directed
                  ? 'bg-[#3D5D91] text-white'
                  : 'text-[#3D5D91] hover:bg-[#F2DCDB]/40'
              }`}
            >
              Undirected
            </button>
            <button
              type="button"
              onClick={() => setDirected(true)}
              className={`rounded-lg px-2.5 py-1.5 transition ${
                graph.directed
                  ? 'bg-[#3D5D91] text-white'
                  : 'text-[#3D5D91] hover:bg-[#F2DCDB]/40'
              }`}
            >
              Directed
            </button>
          </div>

          <button
            type="button"
            onClick={() => setWeighted(!graph.weighted)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              graph.weighted
                ? 'border-[#5A86CB] bg-[#5A86CB] text-white'
                : 'border-[#3D5D91]/20 bg-white text-[#3D5D91] hover:bg-[#FAF2F2]'
            }`}
          >
            {graph.weighted ? 'Weighted: ON' : 'Weighted: OFF'}
          </button>

          <div className="hidden h-5 w-px bg-[#6C0820]/15 sm:block" />

          <button
            type="button"
            onClick={() => applyLayout('circle')}
            className="inline-flex items-center gap-1 rounded-xl border border-[#6C0820]/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#3D5D91] hover:bg-[#FAF2F2]"
            title="Arrange vertices in a circle"
          >
            <CircleDot className="h-3.5 w-3.5" />
            Circle
          </button>
          <button
            type="button"
            onClick={() => applyLayout('grid')}
            className="inline-flex items-center gap-1 rounded-xl border border-[#6C0820]/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#3D5D91] hover:bg-[#FAF2F2]"
            title="Arrange vertices in a grid"
          >
            <Grid className="h-3.5 w-3.5" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => applyLayout('spread')}
            className="inline-flex items-center gap-1 rounded-xl border border-[#6C0820]/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#3D5D91] hover:bg-[#FAF2F2]"
            title="Spread vertices across concentric layers"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Spread
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction({ type: 'reset' })}
            className="inline-flex items-center gap-1 rounded-xl border border-[#3D5D91]/20 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#3D5D91] hover:bg-[#F2DCDB]/50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => setConfirmAction({ type: 'clear' })}
            className="inline-flex items-center gap-1 rounded-xl border border-[#6C0820]/20 bg-[#FAF2F2] px-2.5 py-1.5 text-xs font-semibold text-[#6C0820] hover:bg-[#6C0820] hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            feedback.type === 'error'
              ? 'border-[#C62845]/30 bg-[#C62845]/10 text-[#6C0820]'
              : 'border-[#5A86CB]/25 bg-[#5A86CB]/10 text-[#3D5D91]'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="ml-4 text-[11px] underline opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Editor Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Canvas + Presets */}
        <div className="space-y-4 xl:col-span-8">
          <GraphCanvas
            graph={graph}
            heightClass="h-[440px] sm:h-[520px]"
            interactiveMode={mode}
            draggable={true}
            selectedNodeId={selectedNodeId}
            selectedEdgeId={selectedEdgeId}
            connectSourceId={connectSourceId}
            neighborNodeIds={selectedNeighbors.nodeIds}
            activeEdgeIds={selectedNeighbors.edgeIds}
            onNodeClick={handleNodeClick}
            onEdgeClick={handleEdgeClick}
            onCanvasClick={handleCanvasClick}
            onNodeMove={updateNodePosition}
            emptyTitle="Blank Graph Canvas"
            emptyDescription='Switch to "Click to Add Node" mode, use the Quick Add panel, or choose one of the sample graphs below.'
          />

          {/* Mode Hint Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#6C0820]/10 bg-white/80 px-4 py-2.5 text-xs text-[#4C3E48]">
            <span>
              {mode === 'select' &&
                'Tip: Drag any vertex to reposition it. Click a vertex or edge to inspect, rename, edit weights/features, or delete.'}
              {mode === 'add-node' &&
                'Add Node Mode: Click anywhere on the dotted canvas grid to create a new vertex at that exact coordinate.'}
              {mode === 'connect' &&
                (connectSourceId
                  ? `Connect Mode: Source "${labelMap.get(connectSourceId)}" selected — now click a target vertex.`
                  : 'Connect Mode: Click a source vertex, then click a target vertex to create an edge.')}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('algorithms')}
              className="inline-flex items-center gap-1 font-bold text-[#3D5D91] hover:text-[#6C0820]"
            >
              <GitBranch className="h-3.5 w-3.5" />
              Run Algorithms
            </button>
          </div>

          {/* Sample Graph Presets */}
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#6C0820]" />
              <h2 className="text-sm font-bold text-[#1F1720]">
                Generate Sample Graphs
              </h2>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {GRAPH_PRESETS.map((preset) => {
                const isCurrent = graph.name === preset.name;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      loadPreset(preset.id);
                      setSelectedNodeId(preset.nodes[0]?.id ?? null);
                      setSelectedEdgeId(null);
                      setConnectSourceId(null);
                      showMessage(`Loaded preset "${preset.name}".`);
                    }}
                    className={`rounded-xl border p-3 text-left transition ${
                      isCurrent
                        ? 'border-[#6C0820] bg-[#F2DCDB]/50 shadow-xs'
                        : 'border-[#6C0820]/10 bg-white hover:border-[#5A86CB] hover:bg-[#FAF2F2]/70'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#1F1720]">
                      {preset.name}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#5B4B56]">
                      {preset.description}
                    </p>
                    <p className="mt-2 font-mono text-[10px] font-semibold text-[#3D5D91]">
                      |V|={preset.nodes.length} · |E|={preset.edges.length} ·{' '}
                      {preset.directed ? 'Directed' : 'Undirected'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Inspector & Builders */}
        <div className="space-y-4 xl:col-span-4">
          {/* Selected Element Inspector */}
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#6C0820]">
                Selection Inspector
              </h2>
              <Tooltip text="Click any vertex or edge on the canvas to edit its label, weight, or GNN feature vector." />
            </div>

            {selectedNode ? (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-[11px] font-bold tracking-wide text-[#3D5D91] uppercase">
                    Vertex Label
                  </label>
                  <input
                    type="text"
                    value={selectedNode.label}
                    maxLength={14}
                    onChange={(e) =>
                      updateNodeLabel(selectedNode.id, e.target.value)
                    }
                    className="mt-1 w-full rounded-xl border border-[#6C0820]/20 bg-white px-3 py-2 text-sm font-bold text-[#1F1720] focus:border-[#6C0820] focus:outline-none"
                  />
                </div>

                {/* 3D Node Features for GNN */}
                <div className="space-y-2.5 rounded-xl bg-[#FAF2F2] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold tracking-wide text-[#6C0820] uppercase">
                      GNN Initial Features H<sup>(0)</sup>
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#3D5D91]">
                      [{selectedNode.features.map((f) => f.toFixed(2)).join(', ')}]
                    </span>
                  </div>
                  {selectedNode.features.map((val, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[#4C3E48]">
                        <span>{FEATURE_NAMES[idx]}</span>
                        <span className="font-mono font-semibold">
                          {val.toFixed(2)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={val}
                        onChange={(e) => {
                          const next = [...selectedNode.features] as [
                            number,
                            number,
                            number,
                          ];
                          next[idx] = parseFloat(e.target.value);
                          updateNodeFeatures(selectedNode.id, next);
                        }}
                        className="h-1.5 w-full cursor-pointer accent-[#6C0820]"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-[#544650]">
                  <span>
                    Coordinates:{' '}
                    <code className="font-mono text-[#3D5D91]">
                      ({selectedNode.x}, {selectedNode.y})
                    </code>
                  </span>
                  <span>
                    Neighbors:{' '}
                    <strong className="font-mono text-[#6C0820]">
                      {selectedNeighbors.nodeIds.length}
                    </strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setConfirmAction({
                      type: 'delete-node',
                      nodeId: selectedNode.id,
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#C62845]/30 bg-[#C62845]/10 px-4 py-2 text-xs font-bold text-[#6C0820] transition hover:bg-[#6C0820] hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Vertex “{selectedNode.label}”
                </button>
              </div>
            ) : selectedEdge ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl bg-[#FAF2F2] p-3 text-center">
                  <p className="text-[11px] font-bold text-[#3D5D91] uppercase">
                    Selected Edge
                  </p>
                  <p className="mt-1 font-mono text-base font-extrabold text-[#6C0820]">
                    {labelMap.get(selectedEdge.source)}{' '}
                    {graph.directed ? '→' : '—'}{' '}
                    {labelMap.get(selectedEdge.target)}
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-wide text-[#3D5D91] uppercase">
                    Edge Weight
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={selectedEdge.weight}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (Number.isFinite(val)) {
                        updateEdgeWeight(selectedEdge.id, val);
                      }
                    }}
                    className="mt-1 w-full rounded-xl border border-[#6C0820]/20 bg-white px-3 py-2 font-mono text-sm font-bold text-[#1F1720] focus:border-[#6C0820] focus:outline-none"
                  />
                  {selectedEdge.weight < 0 && (
                    <p className="mt-1 text-[11px] font-semibold text-[#C62845]">
                      Note: Negative weights are disallowed by Dijkstra’s algorithm.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    deleteEdge(selectedEdge.id);
                    setSelectedEdgeId(null);
                    showMessage('Deleted selected edge.');
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#C62845]/30 bg-[#C62845]/10 px-4 py-2 text-xs font-bold text-[#6C0820] transition hover:bg-[#6C0820] hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Edge
                </button>
              </div>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-[#6C0820]/15 bg-[#FAF2F2]/60 p-4 text-xs leading-relaxed text-[#5B4B56]">
                Click any vertex or edge on the graph canvas to rename labels, adjust GNN feature vectors, edit weights, or remove elements.
              </p>
            )}
          </div>

          {/* Quick Add Node & Edge Forms */}
          <div className="glass-panel space-y-5 rounded-2xl p-5">
            <form onSubmit={handleQuickAddNode} className="space-y-2.5">
              <h3 className="text-xs font-bold tracking-wider text-[#3D5D91] uppercase">
                Add Vertex
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNodeLabel}
                  onChange={(e) => setNewNodeLabel(e.target.value)}
                  placeholder="Label (auto if blank)"
                  maxLength={14}
                  className="min-w-0 flex-1 rounded-xl border border-[#6C0820]/18 bg-white px-3 py-2 text-xs font-medium text-[#1F1720] focus:border-[#6C0820] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#3D5D91] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#2B446D]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </form>

            <div className="h-px bg-[#6C0820]/10" />

            <form onSubmit={handleQuickAddEdge} className="space-y-2.5">
              <h3 className="text-xs font-bold tracking-wider text-[#3D5D91] uppercase">
                Connect Two Vertices
              </h3>
              {graph.nodes.length < 2 ? (
                <p className="text-xs text-[#5B4B56]">
                  Add at least 2 vertices to create an edge.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={edgeSrc || graph.nodes[0]?.id || ''}
                      onChange={(e) => setEdgeSrc(e.target.value)}
                      className="rounded-xl border border-[#6C0820]/18 bg-white px-2.5 py-2 text-xs font-semibold text-[#1F1720]"
                      aria-label="Edge source vertex"
                    >
                      {graph.nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          From: {n.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={edgeTgt || graph.nodes[1]?.id || ''}
                      onChange={(e) => setEdgeTgt(e.target.value)}
                      className="rounded-xl border border-[#6C0820]/18 bg-white px-2.5 py-2 text-xs font-semibold text-[#1F1720]"
                      aria-label="Edge target vertex"
                    >
                      {graph.nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          To: {n.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.5"
                      value={edgeWeightInput}
                      onChange={(e) => setEdgeWeightInput(e.target.value)}
                      placeholder="Weight"
                      className="w-24 rounded-xl border border-[#6C0820]/18 bg-white px-3 py-2 font-mono text-xs font-semibold text-[#1F1720]"
                      aria-label="Edge weight"
                    />
                    <button
                      type="submit"
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#6C0820] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#4E0517]"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      Create Edge
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>

          {/* Edge Ledger */}
          <div className="glass-panel rounded-2xl p-5">
            <h3 className="text-xs font-bold tracking-wider text-[#3D5D91] uppercase">
              Edges ({graph.edges.length})
            </h3>
            {graph.edges.length === 0 ? (
              <p className="mt-2 text-xs text-[#5B4B56]">No edges yet.</p>
            ) : (
              <div className="mt-2.5 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {graph.edges.map((e) => (
                  <div
                    key={e.id}
                    onClick={() => handleEdgeClick(e.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-1.5 text-xs transition ${
                      selectedEdgeId === e.id
                        ? 'border-[#6C0820] bg-[#F2DCDB]/60 font-bold text-[#6C0820]'
                        : 'border-[#6C0820]/10 bg-white hover:bg-[#FAF2F2]'
                    }`}
                  >
                    <span className="font-mono">
                      {labelMap.get(e.source)} {graph.directed ? '→' : '—'}{' '}
                      {labelMap.get(e.target)}
                      {graph.weighted && (
                        <span className="ml-2 rounded bg-[#5A86CB]/15 px-1.5 py-0.5 text-[10px] text-[#3D5D91]">
                          w={e.weight}
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        deleteEdge(e.id);
                        if (selectedEdgeId === e.id) setSelectedEdgeId(null);
                      }}
                      className="rounded-lg p-1 text-[#C62845] hover:bg-[#C62845]/10"
                      aria-label={`Delete edge ${labelMap.get(e.source)} to ${labelMap.get(e.target)}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'clear'
            ? 'Clear Entire Graph?'
            : confirmAction?.type === 'reset'
              ? 'Reset to Default Sample Graph?'
              : 'Delete Vertex?'
        }
        description={
          confirmAction?.type === 'clear'
            ? 'This will remove all vertices and edges from the canvas so you can start from scratch.'
            : confirmAction?.type === 'reset'
              ? 'This will discard your current edits and restore the default Academic Citation Network.'
              : 'Deleting this vertex will also remove all edges connected to it.'
        }
        confirmLabel={
          confirmAction?.type === 'clear'
            ? 'Clear Canvas'
            : confirmAction?.type === 'reset'
              ? 'Reset Graph'
              : 'Delete Vertex'
        }
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
