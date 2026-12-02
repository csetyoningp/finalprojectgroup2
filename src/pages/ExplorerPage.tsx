import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Compass,
  GitCommitHorizontal,
  Grid2x2,
  Info,
  Network,
  Route,
  XCircle,
} from 'lucide-react';
import { useGraph } from '../context/GraphContext';
import {
  computeAdjacencyMatrix,
  computeDegreeDistribution,
  computeDegrees,
  computeGraphProperties,
  computeIncidenceMatrix,
  findPathBetween,
} from '../math/graphTheory';
import { GRAPH_PRESETS } from '../data/presets';
import { GraphCanvas } from '../components/GraphCanvas';
import { MatrixTable } from '../components/MatrixTable';
import { PageId } from '../types/graph';

interface ExplorerPageProps {
  onNavigate: (page: PageId) => void;
}

export const ExplorerPage: React.FC<ExplorerPageProps> = ({ onNavigate }) => {
  const { graph, loadPreset } = useGraph();

  const [useWeightsInAdj, setUseWeightsInAdj] = useState(true);
  const [selectedVertexIdx, setSelectedVertexIdx] = useState<number | null>(null);
  const [pathStart, setPathStart] = useState<string>(graph.nodes[0]?.id ?? '');
  const [pathEnd, setPathEnd] = useState<string>(
    graph.nodes[graph.nodes.length - 1]?.id ?? '',
  );
  const [highlightMode, setHighlightMode] = useState<'none' | 'path' | 'cycle'>(
    'none',
  );

  const effectiveStart = graph.nodes.some((n) => n.id === pathStart)
    ? pathStart
    : (graph.nodes[0]?.id ?? '');
  const effectiveEnd = graph.nodes.some((n) => n.id === pathEnd)
    ? pathEnd
    : (graph.nodes[graph.nodes.length - 1]?.id ?? '');

  const degrees = useMemo(() => computeDegrees(graph), [graph]);
  const distribution = useMemo(
    () => computeDegreeDistribution(degrees),
    [degrees],
  );
  const adjMatrix = useMemo(
    () => computeAdjacencyMatrix(graph, useWeightsInAdj),
    [graph, useWeightsInAdj],
  );
  const incMatrix = useMemo(() => computeIncidenceMatrix(graph), [graph]);
  const properties = useMemo(() => computeGraphProperties(graph), [graph]);

  const pathResult = useMemo(
    () => findPathBetween(graph, effectiveStart, effectiveEnd),
    [graph, effectiveStart, effectiveEnd],
  );

  const { pathNodeIds, pathEdgeIds } = useMemo(() => {
    const seq =
      highlightMode === 'path' && pathResult.found
        ? pathResult.nodeIds
        : highlightMode === 'cycle' && properties.cycle.hasCycle
          ? properties.cycle.cycleNodes
          : [];

    if (seq.length === 0) return { pathNodeIds: [] as string[], pathEdgeIds: [] as string[] };

    const edgeIds: string[] = [];
    for (let i = 0; i < seq.length - 1; i++) {
      const u = seq[i];
      const v = seq[i + 1];
      const match = graph.edges.find((e) =>
        graph.directed
          ? e.source === u && e.target === v
          : (e.source === u && e.target === v) ||
            (e.source === v && e.target === u),
      );
      if (match) edgeIds.push(match.id);
    }

    return { pathNodeIds: seq, pathEdgeIds: edgeIds };
  }, [graph, highlightMode, pathResult, properties.cycle]);

  const degreeSubLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const d of degrees) {
      map[d.nodeId] = graph.directed
        ? `in:${d.inDegree} out:${d.outDegree}`
        : `deg:${d.degree}`;
    }
    return map;
  }, [degrees, graph.directed]);

  const selectedNodeId =
    selectedVertexIdx !== null ? (graph.nodes[selectedVertexIdx]?.id ?? null) : null;

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-[#6C0820] uppercase">
            Discrete Mathematics Analysis
          </p>
          <h1 className="text-2xl font-extrabold text-[#1F1720] sm:text-3xl">
            Graph Theory Explorer
          </h1>
          <p className="mt-1 text-sm text-[#544650]">
            Real-time mathematical computations synchronized directly with your active graph.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={
              GRAPH_PRESETS.find((p) => p.name === graph.name)?.id ?? ''
            }
            onChange={(e) => {
              if (e.target.value) {
                loadPreset(e.target.value);
                setHighlightMode('none');
              }
            }}
            className="rounded-xl border border-[#6C0820]/18 bg-white px-3 py-2 text-xs font-semibold text-[#1F1720]"
            aria-label="Switch sample graph preset"
          >
            <option value="">Switch Preset Graph...</option>
            {GRAPH_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onNavigate('playground')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#3D5D91] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#2B446D]"
          >
            <Network className="h-3.5 w-3.5" />
            Edit Graph
          </button>
        </div>
      </div>

      {/* Live Preview + Graph Properties Summary (Section D) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-7">
          <GraphCanvas
            graph={graph}
            heightClass="h-[360px] sm:h-[400px]"
            interactiveMode="select"
            draggable={false}
            selectedNodeId={selectedNodeId}
            pathNodeIds={pathNodeIds}
            pathEdgeIds={pathEdgeIds}
            nodeSubLabelMap={degreeSubLabels}
            onNodeClick={(id) => {
              const idx = graph.nodes.findIndex((n) => n.id === id);
              setSelectedVertexIdx(idx >= 0 ? idx : null);
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#544650]">
            <span>
              Click any vertex to highlight its corresponding row in the Adjacency &amp; Incidence matrices below.
            </span>
            {highlightMode !== 'none' && (
              <button
                type="button"
                onClick={() => setHighlightMode('none')}
                className="font-bold text-[#6C0820] underline"
              >
                Clear Path/Cycle Highlight
              </button>
            )}
          </div>
        </div>

        {/* D. Graph Properties Panel */}
        <div className="glass-panel flex flex-col justify-between space-y-4 rounded-2xl p-5 xl:col-span-5">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#6C0820]" />
              <h2 className="text-sm font-bold text-[#1F1720]">
                D. Structural Graph Properties
              </h2>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl bg-[#FAF2F2] p-3">
                <p className="text-[10px] font-bold text-[#6C0820] uppercase">
                  Vertices |V|
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-[#1F1720]">
                  {properties.vertexCount}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF2F2] p-3">
                <p className="text-[10px] font-bold text-[#3D5D91] uppercase">
                  Edges |E|
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-[#1F1720]">
                  {properties.edgeCount}
                </p>
              </div>
              <div className="col-span-2 rounded-xl bg-[#FAF2F2] p-3 sm:col-span-1">
                <p className="text-[10px] font-bold text-[#5A86CB] uppercase">
                  Density
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-[#1F1720]">
                  {properties.density.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Boolean & Structural Checks */}
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-[#6C0820]/10 bg-white px-3.5 py-2.5">
                <span className="font-semibold text-[#352A33]">Connectedness</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                    properties.isConnected
                      ? 'bg-[#5A86CB]/15 text-[#3D5D91]'
                      : 'bg-[#C62845]/12 text-[#6C0820]'
                  }`}
                >
                  {properties.isConnected ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  {properties.connectivityLabel}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#6C0820]/10 bg-white px-3.5 py-2.5">
                <span className="font-semibold text-[#352A33]">
                  Complete Graph (K<sub>n</sub>)
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    properties.isComplete ? 'text-[#3D5D91]' : 'text-[#6A5A66]'
                  }`}
                >
                  {properties.isComplete
                    ? `Yes (K${properties.vertexCount})`
                    : `No (${properties.edgeCount}/${properties.maxPossibleEdges} pairs)`}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#6C0820]/10 bg-white px-3.5 py-2.5">
                <span className="font-semibold text-[#352A33]">Cycles</span>
                {properties.cycle.hasCycle ? (
                  <button
                    type="button"
                    onClick={() =>
                      setHighlightMode(
                        highlightMode === 'cycle' ? 'none' : 'cycle',
                      )
                    }
                    className="rounded-lg bg-[#6C0820] px-2.5 py-1 font-mono text-[11px] font-bold text-white transition hover:bg-[#4E0517]"
                  >
                    Cyclic: {properties.cycle.cycleLabels.join('→')}
                  </button>
                ) : (
                  <span className="font-bold text-[#3D5D91]">
                    Acyclic ({graph.directed ? 'DAG' : 'Forest/Tree'})
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#6C0820]/10 bg-white px-3.5 py-2.5">
                <span className="font-semibold text-[#352A33]">
                  Regularity &amp; Bipartiteness
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#3D5D91]">
                  {properties.isRegular
                    ? `${properties.regularDegree}-Regular`
                    : 'Non-Regular'}{' '}
                  · {properties.isBipartite ? 'Bipartite' : 'Non-Bipartite'}
                </span>
              </div>
            </div>
          </div>

          {/* Connected Components List */}
          <div className="rounded-xl bg-[#FAF2F2] p-3.5 text-xs">
            <p className="font-bold text-[#6C0820]">
              {graph.directed ? 'Weakly Connected Components' : 'Connected Components'} (
              {properties.componentLabels.length})
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {properties.componentLabels.length === 0 ? (
                <span className="text-[#5B4B56]">∅ (No vertices)</span>
              ) : (
                properties.componentLabels.map((comp, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg border border-[#3D5D91]/20 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#3D5D91]"
                  >
                    C{idx + 1}: {'{'}
                    {comp.join(', ')}
                    {'}'}
                  </span>
                ))
              )}
            </div>
            {graph.directed && properties.strongComponentLabels && (
              <div className="mt-2.5 border-t border-[#6C0820]/10 pt-2">
                <p className="font-bold text-[#3D5D91]">
                  Strongly Connected Components (Kosaraju SCCs:{' '}
                  {properties.strongComponentLabels.length})
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {properties.strongComponentLabels.map((comp, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg bg-[#3D5D91]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#3D5D91]"
                    >
                      {'{'}
                      {comp.join(', ')}
                      {'}'}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Path Checker */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Route className="h-4 w-4 text-[#6C0820]" />
            <h2 className="text-sm font-bold text-[#1F1720]">
              Interactive Path Existence &amp; Minimum-Hop Path Finder
            </h2>
          </div>

          {graph.nodes.length >= 2 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={effectiveStart}
                onChange={(e) => {
                  setPathStart(e.target.value);
                  setHighlightMode('path');
                }}
                className="rounded-xl border border-[#6C0820]/18 bg-white px-3 py-1.5 font-semibold"
                aria-label="Path start vertex"
              >
                {graph.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    Start: {n.label}
                  </option>
                ))}
              </select>
              <span className="font-bold text-[#6C0820]">→</span>
              <select
                value={effectiveEnd}
                onChange={(e) => {
                  setPathEnd(e.target.value);
                  setHighlightMode('path');
                }}
                className="rounded-xl border border-[#6C0820]/18 bg-white px-3 py-1.5 font-semibold"
                aria-label="Path target vertex"
              >
                {graph.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    Target: {n.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setHighlightMode('path')}
                className="rounded-xl bg-[#6C0820] px-3.5 py-1.5 font-bold text-white hover:bg-[#4E0517]"
              >
                Highlight Path
              </button>
            </div>
          )}
        </div>

        <div className="mt-3 rounded-xl bg-[#FAF2F2] px-4 py-3 text-xs">
          {graph.nodes.length === 0 ? (
            <span className="text-[#5B4B56]">Add vertices in Graph Playground to inspect paths.</span>
          ) : pathResult.found ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#1F1720]">
                Shortest unweighted path found ({pathResult.labels.length - 1} edge
                {pathResult.labels.length - 1 === 1 ? '' : 's'}):{' '}
                <strong className="font-mono text-[#6C0820]">
                  {pathResult.labels.join(' → ')}
                </strong>
              </span>
              <span className="font-mono text-[11px] text-[#3D5D91]">
                Simple path P = (v₀, v₁, …, vₖ)
              </span>
            </div>
          ) : (
            <span className="font-semibold text-[#C62845]">
              No {graph.directed ? 'directed ' : ''}path exists between the selected vertices.
            </span>
          )}
        </div>
      </div>

      {/* Section A: Vertex Degrees & Degree Distribution */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GitCommitHorizontal className="h-4 w-4 text-[#6C0820]" />
              <h2 className="text-sm font-bold text-[#1F1720]">
                A. Degree of a Vertex
              </h2>
            </div>
            <span className="rounded-full bg-[#F2DCDB] px-3 py-1 font-mono text-[11px] font-bold text-[#6C0820]">
              Handshaking: ∑deg(v) = {properties.handshakingSum} = 2|E| (
              {properties.handshakingExpected})
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-[#544650]">
            {graph.directed
              ? 'In a directed graph, in-degree deg⁻(v) counts incoming edges, out-degree deg⁺(v) counts outgoing edges, and total degree is deg(v) = deg⁻(v) + deg⁺(v). Notice ∑deg⁻(v) = ∑deg⁺(v) = |E|.'
              : 'In an undirected graph, the degree deg(v) is the number of edges incident to vertex v (self-loops count twice). By the Handshaking Lemma, ∑deg(v) = 2|E|.'}
          </p>

          <div className="mt-4 overflow-x-auto rounded-xl border border-[#6C0820]/12">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF2F2] text-[#6C0820]">
                <tr>
                  <th className="px-3.5 py-2.5 font-bold">Vertex</th>
                  <th className="px-3.5 py-2.5 font-bold">Total deg(v)</th>
                  <th className="px-3.5 py-2.5 font-bold">In-Degree deg⁻(v)</th>
                  <th className="px-3.5 py-2.5 font-bold">Out-Degree deg⁺(v)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#6C0820]/8 bg-white font-mono">
                {degrees.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center font-sans text-[#5B4B56]">
                      No vertices in graph.
                    </td>
                  </tr>
                ) : (
                  degrees.map((d, i) => (
                    <tr
                      key={d.nodeId}
                      onClick={() => setSelectedVertexIdx(i)}
                      className={`cursor-pointer transition ${
                        selectedVertexIdx === i
                          ? 'bg-[#F2AEBC]/25 font-bold'
                          : 'hover:bg-[#FAF2F2]'
                      }`}
                    >
                      <td className="px-3.5 py-2 font-sans font-bold text-[#6C0820]">
                        {d.label}
                      </td>
                      <td className="px-3.5 py-2 font-bold text-[#1F1720]">
                        {d.degree}
                      </td>
                      <td className="px-3.5 py-2 text-[#3D5D91]">{d.inDegree}</td>
                      <td className="px-3.5 py-2 text-[#5A86CB]">{d.outDegree}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Degree Distribution Chart */}
        <div className="glass-panel flex flex-col justify-between rounded-2xl p-5 lg:col-span-5">
          <div>
            <h3 className="text-sm font-bold text-[#1F1720]">
              Degree Distribution P(k)
            </h3>
            <p className="mt-1 text-xs text-[#544650]">
              Count of vertices grouped by their total degree k.
            </p>
          </div>

          <div className="mt-4 h-56 w-full">
            {distribution.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[#6C0820]/15 text-xs text-[#5B4B56]">
                Add vertices to view degree distribution.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={distribution}
                  margin={{ top: 10, right: 12, left: -18, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F2DCDB" />
                  <XAxis
                    dataKey="degree"
                    tick={{ fill: '#3D5D91', fontSize: 11 }}
                    label={{
                      value: 'Degree k',
                      position: 'insideBottom',
                      offset: -2,
                      fill: '#6C0820',
                      fontSize: 11,
                    }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#3D5D91', fontSize: 11 }}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid rgba(108,8,32,0.15)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="Vertices"
                    fill="#6C0820"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      {/* Sections B & C: Adjacency Matrix & Incidence Matrix */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* B. Adjacency Matrix */}
        <div className="glass-panel space-y-3.5 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Grid2x2 className="h-4 w-4 text-[#6C0820]" />
              <h2 className="text-sm font-bold text-[#1F1720]">
                B. Adjacency Matrix (A)
              </h2>
            </div>
            {graph.weighted && (
              <button
                type="button"
                onClick={() => setUseWeightsInAdj((v) => !v)}
                className="rounded-lg border border-[#3D5D91]/20 bg-[#FAF2F2] px-2.5 py-1 text-[11px] font-bold text-[#3D5D91] hover:bg-[#F2DCDB]"
              >
                Showing: {useWeightsInAdj ? 'Weighted Entries' : 'Binary (0/1)'}
              </button>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-[#FAF2F2] p-3 text-xs leading-relaxed text-[#4C3E48]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5A86CB]" />
            <span>
              An <code className="font-mono font-bold text-[#6C0820]">|V| × |V|</code> matrix where{' '}
              <code className="font-mono">A[i,j]</code> records the connection{' '}
              {graph.weighted && useWeightsInAdj ? '(edge weight) ' : '(1 or 0) '}
              from vertex <code className="font-mono">i</code> to <code className="font-mono">j</code>.{' '}
              {graph.directed
                ? 'Because the graph is directed, A is generally asymmetric.'
                : 'Because the graph is undirected, A is symmetric (A = Aᵀ).'}
            </span>
          </div>

          <MatrixTable
            rowLabels={adjMatrix.rowLabels}
            colLabels={adjMatrix.colLabels}
            values={adjMatrix.values}
            precision={graph.weighted && useWeightsInAdj ? 2 : 0}
            highlightRowIndex={selectedVertexIdx}
            caption={`Dimensions: ${graph.nodes.length} × ${graph.nodes.length}`}
          />
        </div>

        {/* C. Incidence Matrix */}
        <div className="glass-panel space-y-3.5 rounded-2xl p-5">
          <div className="flex items-center gap-2">
            <Grid2x2 className="h-4 w-4 text-[#3D5D91]" />
            <h2 className="text-sm font-bold text-[#1F1720]">
              C. Incidence Matrix (B)
            </h2>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-[#FAF2F2] p-3 text-xs leading-relaxed text-[#4C3E48]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#6C0820]" />
            <span>
              A <code className="font-mono font-bold text-[#6C0820]">|V| × |E|</code> vertex-edge matrix.{' '}
              {graph.directed
                ? 'Directed convention: −1 for the outgoing source vertex (tail), +1 for the incoming target vertex (head), and 0 otherwise (each column sums to 0).'
                : 'Undirected convention: 1 if the vertex is an endpoint of the edge (2 for a self-loop), and 0 otherwise (each column sums to 2).'}
            </span>
          </div>

          <MatrixTable
            rowLabels={incMatrix.rowLabels}
            colLabels={incMatrix.colLabels}
            values={incMatrix.values}
            precision={0}
            highlightRowIndex={selectedVertexIdx}
            caption={`Dimensions: ${graph.nodes.length} × ${graph.edges.length}`}
          />
        </div>
      </section>
    </div>
  );
};
