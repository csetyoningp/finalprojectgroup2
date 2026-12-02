import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { useGraph } from '../context/GraphContext';
import { runBFS, runDFS, runDijkstra } from '../math/algorithms';
import { GRAPH_PRESETS } from '../data/presets';
import { GraphCanvas } from '../components/GraphCanvas';
import { AlgorithmType, PageId } from '../types/graph';

interface AlgorithmsPageProps {
  onNavigate: (page: PageId) => void;
}

const ALGO_META: Record<
  AlgorithmType,
  {
    name: string;
    short: string;
    timeComplexity: string;
    spaceComplexity: string;
    summary: string;
    constraintNote: string;
  }
> = {
  bfs: {
    name: 'Breadth-First Search (BFS)',
    short: 'BFS',
    timeComplexity: 'O(|V| + |E|)',
    spaceComplexity: 'O(|V|)',
    summary:
      'Explores the graph level by level using a First-In, First-Out (FIFO) queue. Guarantees the minimum number of edges (unweighted shortest path) from the source.',
    constraintNote:
      'Ignores numerical edge weights (treats every edge as 1 hop) and respects directed edge orientations.',
  },
  dfs: {
    name: 'Depth-First Search (DFS)',
    short: 'DFS',
    timeComplexity: 'O(|V| + |E|)',
    spaceComplexity: 'O(|V|)',
    summary:
      'Explores as deeply as possible along each branch before backtracking using a Last-In, First-Out (LIFO) stack. Fundamental for cycle detection and topological sorting.',
    constraintNote:
      'Finds a valid path when reachable, though not necessarily shortest. Respects directed edges.',
  },
  dijkstra: {
    name: "Dijkstra's Shortest Path",
    short: 'Dijkstra',
    timeComplexity: 'O(|V|² + |E|) array / O((|V| + |E|) log |V|) heap',
    spaceComplexity: 'O(|V|)',
    summary:
      'Greedily extracts the unsettled vertex with the smallest tentative cumulative distance and relaxes all adjacent edges to compute optimal weighted shortest paths.',
    constraintNote:
      'Strictly requires non-negative edge weights (w ≥ 0). Automatically uses weight = 1 when graph is unweighted.',
  },
};

export const AlgorithmsPage: React.FC<AlgorithmsPageProps> = ({ onNavigate }) => {
  const { graph, loadPreset } = useGraph();

  const [algorithm, setAlgorithm] = useState<AlgorithmType>('dijkstra');
  const [startId, setStartId] = useState<string>(graph.nodes[0]?.id ?? '');
  const [targetId, setTargetId] = useState<string>(
    graph.nodes[graph.nodes.length - 1]?.id ?? '',
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(850);

  const effectiveStart = graph.nodes.some((n) => n.id === startId)
    ? startId
    : (graph.nodes[0]?.id ?? '');

  const effectiveTarget =
    targetId === ''
      ? ''
      : graph.nodes.some((n) => n.id === targetId)
        ? targetId
        : (graph.nodes[graph.nodes.length - 1]?.id ?? '');

  const labelMap = useMemo(
    () => new Map(graph.nodes.map((n) => [n.id, n.label])),
    [graph.nodes],
  );

  const runResult = useMemo(() => {
    if (graph.nodes.length === 0 || !effectiveStart) {
      return {
        algorithm,
        valid: false,
        error: 'The graph is empty. Add vertices or load a sample graph to run algorithms.',
        steps: [],
        finalOrder: [],
        shortestPathNodeIds: [],
        shortestPathEdgeIds: [],
        totalDistance: null,
      };
    }

    const tgt = effectiveTarget || undefined;
    if (algorithm === 'bfs') return runBFS(graph, effectiveStart, tgt);
    if (algorithm === 'dfs') return runDFS(graph, effectiveStart, tgt);
    return runDijkstra(graph, effectiveStart, tgt);
  }, [algorithm, effectiveStart, effectiveTarget, graph]);

  // Reset step index cleanly when inputs change
  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [algorithm, effectiveStart, effectiveTarget, graph]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying || !runResult.valid || runResult.steps.length === 0) return;
    if (stepIdx >= runResult.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(runResult.steps.length - 1, prev + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, runResult.steps.length, runResult.valid, speedMs, stepIdx]);

  const currentStep = runResult.steps[stepIdx] ?? null;
  const isFinalStep =
    runResult.steps.length > 0 && stepIdx === runResult.steps.length - 1;

  const nodeSubLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    if (!currentStep?.distances) return map;
    for (const [id, d] of Object.entries(currentStep.distances)) {
      map[id] = Number.isFinite(d)
        ? algorithm === 'bfs'
          ? `L${d}`
          : `d=${d}`
        : 'd=∞';
    }
    return map;
  }, [algorithm, currentStep]);

  const meta = ALGO_META[algorithm];

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-[#6C0820] uppercase">
            Traversal &amp; Shortest Paths
          </p>
          <h1 className="text-2xl font-extrabold text-[#1F1720] sm:text-3xl">
            Graph Algorithms Studio
          </h1>
          <p className="mt-1 text-sm text-[#544650]">
            Animate BFS, DFS, and Dijkstra step-by-step on your live graph with full queue, stack, and relaxation traces.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            loadPreset('weighted-routing');
            setAlgorithm('dijkstra');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#6C0820]/20 bg-[#FAF2F2] px-3.5 py-2 text-xs font-bold text-[#6C0820] transition hover:bg-[#6C0820] hover:text-white"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Load Weighted Shortest-Path Demo
        </button>
      </div>

      {/* Controls Bar */}
      <div className="glass-panel grid grid-cols-1 gap-4 rounded-2xl p-4 lg:grid-cols-12 lg:items-center">
        {/* Algorithm Selector Tabs */}
        <div className="flex flex-wrap gap-1.5 lg:col-span-5">
          {(['bfs', 'dfs', 'dijkstra'] as AlgorithmType[]).map((alg) => (
            <button
              key={alg}
              type="button"
              onClick={() => setAlgorithm(alg)}
              className={`flex-1 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                algorithm === alg
                  ? 'bg-[#6C0820] text-white shadow-sm'
                  : 'bg-[#FAF2F2] text-[#3D5D91] hover:bg-[#F2DCDB]'
              }`}
            >
              {ALGO_META[alg].short}
            </button>
          ))}
        </div>

        {/* Start & Target Selectors */}
        <div className="grid grid-cols-2 gap-2.5 lg:col-span-4">
          <div>
            <label className="block text-[10px] font-bold tracking-wider text-[#3D5D91] uppercase">
              Start Vertex
            </label>
            <select
              value={effectiveStart}
              onChange={(e) => setStartId(e.target.value)}
              disabled={graph.nodes.length === 0}
              className="mt-1 w-full rounded-xl border border-[#6C0820]/18 bg-white px-2.5 py-2 text-xs font-bold text-[#1F1720]"
            >
              {graph.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold tracking-wider text-[#3D5D91] uppercase">
              Target (Path Highlight)
            </label>
            <select
              value={effectiveTarget}
              onChange={(e) => setTargetId(e.target.value)}
              disabled={graph.nodes.length === 0}
              className="mt-1 w-full rounded-xl border border-[#6C0820]/18 bg-white px-2.5 py-2 text-xs font-bold text-[#1F1720]"
            >
              <option value="">All Reachable</option>
              {graph.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Preset Switcher */}
        <div className="lg:col-span-3">
          <label className="block text-[10px] font-bold tracking-wider text-[#3D5D91] uppercase">
            Sample Graph
          </label>
          <select
            value={GRAPH_PRESETS.find((p) => p.name === graph.name)?.id ?? ''}
            onChange={(e) => {
              if (e.target.value) loadPreset(e.target.value);
            }}
            className="mt-1 w-full rounded-xl border border-[#6C0820]/18 bg-white px-2.5 py-2 text-xs font-semibold text-[#1F1720]"
          >
            <option value="">Current Workspace Graph</option>
            {GRAPH_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Validation Error Alert (e.g. negative weight for Dijkstra) */}
      {!runResult.valid && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C62845]/30 bg-[#C62845]/10 p-4 text-sm text-[#6C0820]">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C62845]" />
            <div>
              <p className="font-bold">Algorithm Constraint Alert</p>
              <p className="mt-0.5 text-xs">{runResult.error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('playground')}
            className="rounded-xl bg-[#6C0820] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#4E0517]"
          >
            Fix in Playground
          </button>
        </div>
      )}

      {/* Main Split: Animated Canvas + Step Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <GraphCanvas
            graph={graph}
            heightClass="h-[420px] sm:h-[460px]"
            interactiveMode="readonly"
            draggable={false}
            activeNodeId={currentStep?.currentNodeId ?? null}
            visitedNodeIds={currentStep?.visitedNodeIds ?? []}
            frontierNodeIds={currentStep?.frontierNodeIds ?? []}
            activeEdgeIds={
              currentStep?.activeEdgeId ? [currentStep.activeEdgeId] : []
            }
            traversedEdgeIds={currentStep?.traversedEdgeIds ?? []}
            pathNodeIds={isFinalStep ? runResult.shortestPathNodeIds : []}
            pathEdgeIds={isFinalStep ? runResult.shortestPathEdgeIds : []}
            nodeSubLabelMap={nodeSubLabelMap}
          />

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#6C0820]/10 bg-white/85 px-4 py-2.5 text-[11px] font-semibold text-[#4C3E48]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#6C0820] ring-2 ring-[#F2AEBC]" />
              Current / Final Path
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#5A86CB]" />
              Frontier (Queue / Stack / PQ)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#3D5D91]" />
              Visited / Settled
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border-2 border-[#3D5D91] bg-white" />
              Unvisited
            </span>
          </div>

          {/* Playback Controls */}
          {runResult.valid && runResult.steps.length > 0 && (
            <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                  className="rounded-xl border border-[#3D5D91]/20 bg-white p-2 text-[#3D5D91] hover:bg-[#FAF2F2]"
                  title="Reset animation"
                  aria-label="Reset animation"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((s) => Math.max(0, s - 1));
                  }}
                  disabled={stepIdx === 0}
                  className="rounded-xl border border-[#3D5D91]/20 bg-white p-2 text-[#3D5D91] hover:bg-[#FAF2F2] disabled:opacity-40"
                  title="Previous step"
                  aria-label="Previous step"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (stepIdx >= runResult.steps.length - 1) {
                      setStepIdx(0);
                      setIsPlaying(true);
                    } else {
                      setIsPlaying((p) => !p);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6C0820] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#4E0517]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      {isFinalStep ? 'Replay' : 'Animate'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((s) =>
                      Math.min(runResult.steps.length - 1, s + 1),
                    );
                  }}
                  disabled={isFinalStep}
                  className="rounded-xl border border-[#3D5D91]/20 bg-white p-2 text-[#3D5D91] hover:bg-[#FAF2F2] disabled:opacity-40"
                  title="Next step"
                  aria-label="Next step"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="font-mono font-bold text-[#6C0820]">
                  Step {stepIdx + 1} / {runResult.steps.length}
                </span>
                <label className="flex items-center gap-1.5 text-[#3D5D91]">
                  <span>Speed</span>
                  <select
                    value={speedMs}
                    onChange={(e) => setSpeedMs(Number(e.target.value))}
                    className="rounded-lg border border-[#3D5D91]/20 bg-white px-2 py-1 text-xs font-semibold"
                  >
                    <option value={1300}>Slow</option>
                    <option value={850}>Normal</option>
                    <option value={420}>Fast</option>
                  </select>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Right: Step Details, Order, Distances & Complexity */}
        <div className="space-y-4 xl:col-span-5">
          {/* Active Step Narrative */}
          {currentStep && (
            <div className="glass-misty rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#6C0820] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
                  Step {stepIdx + 1}
                </span>
                <span className="text-[11px] font-bold text-[#3D5D91]">
                  {meta.name}
                </span>
              </div>
              <h2 className="mt-2.5 text-base font-extrabold text-[#1F1720]">
                {currentStep.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4C3E48]">
                {currentStep.description}
              </p>

              {/* Data Structure Contents */}
              <div className="mt-4 rounded-xl bg-white/90 p-3">
                <p className="text-[10px] font-bold tracking-wider text-[#3D5D91] uppercase">
                  {currentStep.structureLabel}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-xs">
                  {currentStep.structureItems.length === 0 ? (
                    <span className="text-[#7B6B75]">[ empty ]</span>
                  ) : (
                    currentStep.structureItems.map((item, i) => (
                      <span
                        key={`${item}-${i}`}
                        className="rounded-lg bg-[#5A86CB]/15 px-2.5 py-1 font-bold text-[#3D5D91]"
                      >
                        {item}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Traversal Order & Resulting Path */}
          {runResult.valid && (
            <div className="glass-panel space-y-3.5 rounded-2xl p-5">
              <div>
                <h3 className="text-xs font-bold tracking-wider text-[#6C0820] uppercase">
                  Traversal Order (So Far)
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-xs">
                  {(currentStep?.traversalOrder ?? []).length === 0 ? (
                    <span className="text-[#6A5A66]">
                      Press Animate or Next Step to begin traversal.
                    </span>
                  ) : (
                    currentStep!.traversalOrder.map((id, i) => (
                      <React.Fragment key={`${id}-${i}`}>
                        <span className="rounded-lg bg-[#F2DCDB] px-2.5 py-1 font-bold text-[#6C0820]">
                          {labelMap.get(id) ?? id}
                        </span>
                        {i < currentStep!.traversalOrder.length - 1 && (
                          <span className="text-[#5A86CB]">→</span>
                        )}
                      </React.Fragment>
                    ))
                  )}
                </div>
              </div>

              {effectiveTarget && (
                <div className="rounded-xl border border-[#6C0820]/12 bg-[#FAF2F2] p-3.5 text-xs">
                  <p className="font-bold text-[#6C0820]">
                    Resulting Path ({labelMap.get(effectiveStart)} →{' '}
                    {labelMap.get(effectiveTarget)})
                  </p>
                  {runResult.shortestPathNodeIds.length > 0 ? (
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#1F1720]">
                        {runResult.shortestPathNodeIds
                          .map((id) => labelMap.get(id))
                          .join(' → ')}
                      </span>
                      {runResult.totalDistance !== null && (
                        <span className="rounded-lg bg-[#6C0820] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                          {algorithm === 'dijkstra'
                            ? `Cost: ${runResult.totalDistance}`
                            : `Hops: ${runResult.totalDistance}`}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="mt-1 text-[#C62845]">
                      Target is not reachable from the starting vertex.
                    </p>
                  )}
                </div>
              )}

              {/* Distance Table (Dijkstra & BFS) */}
              {currentStep?.distances && (
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-[#3D5D91] uppercase">
                    {algorithm === 'dijkstra'
                      ? 'Tentative Shortest Distances'
                      : 'BFS Discovery Levels'}
                  </h3>
                  <div className="mt-2 grid grid-cols-3 gap-1.5 font-mono text-xs sm:grid-cols-4">
                    {graph.nodes.map((n) => {
                      const val = currentStep.distances?.[n.id];
                      const display =
                        val === undefined || !Number.isFinite(val)
                          ? '∞'
                          : String(val);
                      return (
                        <div
                          key={n.id}
                          className={`rounded-lg border px-2.5 py-1.5 text-center ${
                            currentStep.currentNodeId === n.id
                              ? 'border-[#6C0820] bg-[#6C0820] text-white'
                              : 'border-[#6C0820]/10 bg-white text-[#1F1720]'
                          }`}
                        >
                          <span className="font-bold">{n.label}</span>:{' '}
                          <span>{display}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Complexity & Theoretical Notes */}
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#3D5D91]" />
              <h3 className="text-sm font-bold text-[#1F1720]">
                Complexity &amp; Theoretical Notes
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#4C3E48]">
              {meta.summary}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[#FAF2F2] p-2.5">
                <p className="text-[10px] font-bold text-[#6C0820] uppercase">
                  Time Complexity
                </p>
                <p className="mt-1 font-mono font-bold text-[#1F1720]">
                  {meta.timeComplexity}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF2F2] p-2.5">
                <p className="text-[10px] font-bold text-[#3D5D91] uppercase">
                  Space Complexity
                </p>
                <p className="mt-1 font-mono font-bold text-[#1F1720]">
                  {meta.spaceComplexity}
                </p>
              </div>
            </div>
            <p className="mt-2.5 text-[11px] text-[#5B4B56]">
              <strong>Graph Constraint:</strong> {meta.constraintNote}
            </p>
          </div>
        </div>
      </div>

      {/* Complete Clickable Step Log */}
      {runResult.valid && runResult.steps.length > 0 && (
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="text-sm font-bold text-[#1F1720]">
            Complete Execution Trace (Click any step to jump)
          </h3>
          <div className="mt-3 grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-1 md:grid-cols-2">
            {runResult.steps.map((s) => (
              <button
                key={s.stepIndex}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(s.stepIndex);
                }}
                className={`rounded-xl border p-3 text-left text-xs transition ${
                  stepIdx === s.stepIndex
                    ? 'border-[#6C0820] bg-[#F2DCDB]/60 shadow-xs'
                    : 'border-[#6C0820]/10 bg-white hover:bg-[#FAF2F2]'
                }`}
              >
                <p className="font-bold text-[#6C0820]">
                  #{s.stepIndex + 1} — {s.title}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[11px] text-[#544650]">
                  {s.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
