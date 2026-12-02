import {
  CycleResult,
  DegreeDistributionBin,
  GraphData,
  GraphPropertiesSummary,
  MatrixResult,
  VertexDegreeInfo,
} from '../types/graph';

/**
 * Computes degree, in-degree, and out-degree for every vertex in the graph.
 * - Undirected: each incident edge contributes +1 to degree (self-loop contributes +2).
 * - Directed: outDegree counts outgoing edges, inDegree counts incoming edges,
 *   and total degree = inDegree + outDegree.
 */
export function computeDegrees(graph: GraphData): VertexDegreeInfo[] {
  const map = new Map<string, VertexDegreeInfo>();
  for (const node of graph.nodes) {
    map.set(node.id, {
      nodeId: node.id,
      label: node.label,
      degree: 0,
      inDegree: 0,
      outDegree: 0,
    });
  }

  for (const edge of graph.edges) {
    const src = map.get(edge.source);
    const tgt = map.get(edge.target);
    if (!src || !tgt) continue;

    if (graph.directed) {
      src.outDegree += 1;
      src.degree += 1;
      tgt.inDegree += 1;
      tgt.degree += 1;
    } else {
      if (edge.source === edge.target) {
        src.degree += 2;
        src.inDegree += 1;
        src.outDegree += 1;
      } else {
        src.degree += 1;
        src.inDegree += 1;
        src.outDegree += 1;
        tgt.degree += 1;
        tgt.inDegree += 1;
        tgt.outDegree += 1;
      }
    }
  }

  return graph.nodes.map((n) => map.get(n.id)!);
}

/**
 * Computes the frequency distribution of vertex degrees.
 */
export function computeDegreeDistribution(
  degrees: VertexDegreeInfo[],
): DegreeDistributionBin[] {
  if (degrees.length === 0) return [];
  const counts = new Map<number, number>();
  let maxDeg = 0;
  for (const item of degrees) {
    counts.set(item.degree, (counts.get(item.degree) ?? 0) + 1);
    if (item.degree > maxDeg) maxDeg = item.degree;
  }
  const bins: DegreeDistributionBin[] = [];
  for (let d = 0; d <= maxDeg; d++) {
    bins.push({ degree: d, count: counts.get(d) ?? 0 });
  }
  return bins;
}

/**
 * Generates the |V| x |V| adjacency matrix A.
 * When weighted and useWeights=true, entries store edge weights; otherwise 1.
 */
export function computeAdjacencyMatrix(
  graph: GraphData,
  useWeights = true,
): MatrixResult {
  const n = graph.nodes.length;
  const idxMap = new Map<string, number>();
  const labels = graph.nodes.map((node, i) => {
    idxMap.set(node.id, i);
    return node.label;
  });

  const values: number[][] = Array.from({ length: n }, () =>
    Array.from({ length: n }, () => 0),
  );

  for (const edge of graph.edges) {
    const u = idxMap.get(edge.source);
    const v = idxMap.get(edge.target);
    if (u === undefined || v === undefined) continue;
    const val = graph.weighted && useWeights ? edge.weight : 1;

    if (graph.directed) {
      values[u][v] += val;
    } else {
      if (u === v) {
        values[u][v] += val;
      } else {
        values[u][v] += val;
        values[v][u] += val;
      }
    }
  }

  return {
    rowLabels: labels,
    colLabels: labels,
    values,
  };
}

/**
 * Generates the |V| x |E| incidence matrix B.
 * - Undirected convention: B[v][e] = 1 if v is an endpoint of e (2 if self-loop), 0 otherwise.
 * - Directed convention: B[source][e] = -1, B[target][e] = +1 (0 for self-loop or non-incident).
 */
export function computeIncidenceMatrix(graph: GraphData): MatrixResult {
  const n = graph.nodes.length;
  const m = graph.edges.length;
  const idxMap = new Map<string, number>();
  const labelMap = new Map<string, string>();

  const rowLabels = graph.nodes.map((node, i) => {
    idxMap.set(node.id, i);
    labelMap.set(node.id, node.label);
    return node.label;
  });

  const colLabels = graph.edges.map((edge, j) => {
    const s = labelMap.get(edge.source) ?? edge.source;
    const t = labelMap.get(edge.target) ?? edge.target;
    const arrow = graph.directed ? '→' : '—';
    return `e${j + 1} (${s}${arrow}${t})`;
  });

  const values: number[][] = Array.from({ length: n }, () =>
    Array.from({ length: m }, () => 0),
  );

  graph.edges.forEach((edge, j) => {
    const u = idxMap.get(edge.source);
    const v = idxMap.get(edge.target);
    if (u === undefined || v === undefined) return;

    if (graph.directed) {
      if (u !== v) {
        values[u][j] = -1;
        values[v][j] = 1;
      }
    } else {
      if (u === v) {
        values[u][j] = 2;
      } else {
        values[u][j] = 1;
        values[v][j] = 1;
      }
    }
  });

  return {
    rowLabels,
    colLabels,
    values,
  };
}

/**
 * Computes undirected (or weakly connected) components via BFS.
 */
export function computeConnectedComponents(graph: GraphData): string[][] {
  const adj = new Map<string, Set<string>>();
  for (const node of graph.nodes) {
    adj.set(node.id, new Set());
  }
  for (const edge of graph.edges) {
    if (adj.has(edge.source) && adj.has(edge.target)) {
      adj.get(edge.source)!.add(edge.target);
      adj.get(edge.target)!.add(edge.source);
    }
  }

  const visited = new Set<string>();
  const components: string[][] = [];

  for (const node of graph.nodes) {
    if (visited.has(node.id)) continue;
    const comp: string[] = [];
    const queue: string[] = [node.id];
    visited.add(node.id);

    while (queue.length > 0) {
      const curr = queue.shift()!;
      comp.push(curr);
      for (const next of adj.get(curr) ?? []) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    components.push(comp);
  }

  return components;
}

/**
 * Computes strongly connected components (SCCs) for directed graphs using Kosaraju's algorithm.
 */
export function computeStronglyConnectedComponents(
  graph: GraphData,
): string[][] {
  const adj = new Map<string, string[]>();
  const revAdj = new Map<string, string[]>();
  for (const node of graph.nodes) {
    adj.set(node.id, []);
    revAdj.set(node.id, []);
  }
  for (const edge of graph.edges) {
    if (adj.has(edge.source) && adj.has(edge.target)) {
      adj.get(edge.source)!.push(edge.target);
      revAdj.get(edge.target)!.push(edge.source);
    }
  }

  const visited = new Set<string>();
  const finishOrder: string[] = [];

  const dfs1 = (u: string) => {
    visited.add(u);
    for (const v of adj.get(u) ?? []) {
      if (!visited.has(v)) dfs1(v);
    }
    finishOrder.push(u);
  };

  for (const node of graph.nodes) {
    if (!visited.has(node.id)) dfs1(node.id);
  }

  const visitedRev = new Set<string>();
  const sccs: string[][] = [];

  const dfs2 = (u: string, comp: string[]) => {
    visitedRev.add(u);
    comp.push(u);
    for (const v of revAdj.get(u) ?? []) {
      if (!visitedRev.has(v)) dfs2(v, comp);
    }
  };

  for (let i = finishOrder.length - 1; i >= 0; i--) {
    const u = finishOrder[i];
    if (!visitedRev.has(u)) {
      const comp: string[] = [];
      dfs2(u, comp);
      sccs.push(comp);
    }
  }

  return sccs;
}

/**
 * Detects whether the graph contains at least one cycle and returns a witness cycle.
 */
export function detectCycle(graph: GraphData): CycleResult {
  const labelMap = new Map(graph.nodes.map((n) => [n.id, n.label]));

  // Check self-loop first
  for (const edge of graph.edges) {
    if (edge.source === edge.target) {
      const lbl = labelMap.get(edge.source) ?? edge.source;
      return {
        hasCycle: true,
        cycleNodes: [edge.source, edge.source],
        cycleLabels: [lbl, lbl],
      };
    }
  }

  if (graph.directed) {
    const adj = new Map<string, string[]>();
    for (const node of graph.nodes) adj.set(node.id, []);
    for (const edge of graph.edges) {
      if (adj.has(edge.source) && adj.has(edge.target)) {
        adj.get(edge.source)!.push(edge.target);
      }
    }

    const color = new Map<string, 0 | 1 | 2>(); // 0=white, 1=gray, 2=black
    const parent = new Map<string, string | null>();
    for (const node of graph.nodes) color.set(node.id, 0);

    let witness: string[] | null = null;

    const dfs = (u: string) => {
      if (witness) return;
      color.set(u, 1);
      for (const v of adj.get(u) ?? []) {
        if (witness) return;
        const c = color.get(v) ?? 0;
        if (c === 1) {
          // Back-edge u -> v found; reconstruct cycle v -> ... -> u -> v
          const path: string[] = [v];
          let curr: string | null = u;
          while (curr && curr !== v) {
            path.push(curr);
            curr = parent.get(curr) ?? null;
          }
          path.push(v);
          path.reverse();
          witness = path;
          return;
        }
        if (c === 0) {
          parent.set(v, u);
          dfs(v);
        }
      }
      color.set(u, 2);
    };

    for (const node of graph.nodes) {
      if ((color.get(node.id) ?? 0) === 0 && !witness) {
        parent.set(node.id, null);
        dfs(node.id);
      }
    }

    if (witness) {
      const nodesArr: string[] = witness;
      return {
        hasCycle: true,
        cycleNodes: nodesArr,
        cycleLabels: nodesArr.map((id) => labelMap.get(id) ?? id),
      };
    }

    return { hasCycle: false, cycleNodes: [], cycleLabels: [] };
  }

  // Undirected cycle detection using edge-id parent tracking (handles parallel edges cleanly too)
  const adj = new Map<string, { neighbor: string; edgeId: string }[]>();
  for (const node of graph.nodes) adj.set(node.id, []);
  for (const edge of graph.edges) {
    if (adj.has(edge.source) && adj.has(edge.target)) {
      adj.get(edge.source)!.push({ neighbor: edge.target, edgeId: edge.id });
      adj.get(edge.target)!.push({ neighbor: edge.source, edgeId: edge.id });
    }
  }

  const visited = new Set<string>();
  const parent = new Map<string, string | null>();
  const parentEdge = new Map<string, string | null>();
  let witness: string[] | null = null;

  const dfs = (u: string) => {
    if (witness) return;
    visited.add(u);
    for (const { neighbor: v, edgeId } of adj.get(u) ?? []) {
      if (witness) return;
      if (edgeId === parentEdge.get(u)) continue;
      if (visited.has(v)) {
        const path: string[] = [v];
        let curr: string | null = u;
        while (curr && curr !== v) {
          path.push(curr);
          curr = parent.get(curr) ?? null;
        }
        path.push(v);
        path.reverse();
        witness = path;
        return;
      }
      parent.set(v, u);
      parentEdge.set(v, edgeId);
      dfs(v);
    }
  };

  for (const node of graph.nodes) {
    if (!visited.has(node.id) && !witness) {
      parent.set(node.id, null);
      parentEdge.set(node.id, null);
      dfs(node.id);
    }
  }

  if (witness) {
    const nodesArr: string[] = witness;
    return {
      hasCycle: true,
      cycleNodes: nodesArr,
      cycleLabels: nodesArr.map((id) => labelMap.get(id) ?? id),
    };
  }

  return { hasCycle: false, cycleNodes: [], cycleLabels: [] };
}

/**
 * Checks if the graph is a complete graph K_n (every pair of distinct vertices is adjacent).
 */
export function checkCompleteGraph(graph: GraphData): boolean {
  const n = graph.nodes.length;
  if (n <= 1) return n === 1;

  const pairSet = new Set<string>();
  for (const edge of graph.edges) {
    if (edge.source === edge.target) continue;
    if (graph.directed) {
      pairSet.add(`${edge.source}->${edge.target}`);
    } else {
      const key =
        edge.source < edge.target
          ? `${edge.source}--${edge.target}`
          : `${edge.target}--${edge.source}`;
      pairSet.add(key);
    }
  }

  const requiredPairs = graph.directed ? n * (n - 1) : (n * (n - 1)) / 2;
  return pairSet.size === requiredPairs;
}

/**
 * Checks whether the underlying simple graph is bipartite (2-colorable).
 */
export function checkBipartite(graph: GraphData): boolean {
  if (graph.nodes.length === 0) return true;
  for (const edge of graph.edges) {
    if (edge.source === edge.target) return false;
  }

  const adj = new Map<string, Set<string>>();
  for (const node of graph.nodes) adj.set(node.id, new Set());
  for (const edge of graph.edges) {
    if (adj.has(edge.source) && adj.has(edge.target)) {
      adj.get(edge.source)!.add(edge.target);
      adj.get(edge.target)!.add(edge.source);
    }
  }

  const color = new Map<string, number>();
  for (const node of graph.nodes) {
    if (color.has(node.id)) continue;
    color.set(node.id, 0);
    const queue = [node.id];
    while (queue.length > 0) {
      const u = queue.shift()!;
      const nextColor = 1 - color.get(u)!;
      for (const v of adj.get(u) ?? []) {
        if (!color.has(v)) {
          color.set(v, nextColor);
          queue.push(v);
        } else if (color.get(v) === color.get(u)) {
          return false;
        }
      }
    }
  }
  return true;
}

/**
 * Finds a shortest (minimum-hop) path between startId and targetId respecting graph direction.
 */
export function findPathBetween(
  graph: GraphData,
  startId: string,
  targetId: string,
): { found: boolean; nodeIds: string[]; labels: string[] } {
  const labelMap = new Map(graph.nodes.map((n) => [n.id, n.label]));
  if (!labelMap.has(startId) || !labelMap.has(targetId)) {
    return { found: false, nodeIds: [], labels: [] };
  }
  if (startId === targetId) {
    return {
      found: true,
      nodeIds: [startId],
      labels: [labelMap.get(startId)!],
    };
  }

  const adj = new Map<string, string[]>();
  for (const n of graph.nodes) adj.set(n.id, []);
  for (const e of graph.edges) {
    if (adj.has(e.source) && adj.has(e.target)) {
      adj.get(e.source)!.push(e.target);
      if (!graph.directed) {
        adj.get(e.target)!.push(e.source);
      }
    }
  }

  const visited = new Set<string>([startId]);
  const prev = new Map<string, string | null>([[startId, null]]);
  const queue: string[] = [startId];

  while (queue.length > 0) {
    const u = queue.shift()!;
    if (u === targetId) {
      const path: string[] = [];
      let curr: string | null = targetId;
      while (curr) {
        path.push(curr);
        curr = prev.get(curr) ?? null;
      }
      path.reverse();
      return {
        found: true,
        nodeIds: path,
        labels: path.map((id) => labelMap.get(id) ?? id),
      };
    }

    for (const v of adj.get(u) ?? []) {
      if (!visited.has(v)) {
        visited.add(v);
        prev.set(v, u);
        queue.push(v);
      }
    }
  }

  return { found: false, nodeIds: [], labels: [] };
}

/**
 * Computes a complete summary of mathematical graph properties.
 */
export function computeGraphProperties(
  graph: GraphData,
): GraphPropertiesSummary {
  const labelMap = new Map(graph.nodes.map((n) => [n.id, n.label]));
  const vertexCount = graph.nodes.length;
  const edgeCount = graph.edges.length;
  const maxPossibleEdges =
    vertexCount <= 1
      ? 0
      : graph.directed
        ? vertexCount * (vertexCount - 1)
        : (vertexCount * (vertexCount - 1)) / 2;

  const density =
    maxPossibleEdges > 0 ? Math.min(1, edgeCount / maxPossibleEdges) : 0;

  const components = computeConnectedComponents(graph);
  const componentLabels = components.map((comp) =>
    comp.map((id) => labelMap.get(id) ?? id),
  );

  let strongComponents: string[][] | undefined;
  let strongComponentLabels: string[][] | undefined;
  let isConnected = vertexCount > 0 && components.length === 1;
  let connectivityLabel = 'Empty Graph';

  if (vertexCount > 0) {
    if (graph.directed) {
      strongComponents = computeStronglyConnectedComponents(graph);
      strongComponentLabels = strongComponents.map((comp) =>
        comp.map((id) => labelMap.get(id) ?? id),
      );
      if (strongComponents.length === 1) {
        isConnected = true;
        connectivityLabel = 'Strongly Connected';
      } else if (components.length === 1) {
        isConnected = true;
        connectivityLabel = 'Weakly Connected';
      } else {
        isConnected = false;
        connectivityLabel = 'Disconnected';
      }
    } else {
      connectivityLabel = isConnected ? 'Connected' : 'Disconnected';
    }
  }

  const degrees = computeDegrees(graph);
  const handshakingSum = degrees.reduce((acc, d) => acc + d.degree, 0);
  const handshakingExpected = 2 * edgeCount;

  const isRegular =
    degrees.length > 0 && degrees.every((d) => d.degree === degrees[0].degree);
  const regularDegree = isRegular ? degrees[0].degree : null;

  return {
    vertexCount,
    edgeCount,
    maxPossibleEdges,
    density,
    isConnected,
    connectivityLabel,
    components,
    componentLabels,
    strongComponents,
    strongComponentLabels,
    cycle: detectCycle(graph),
    isComplete: checkCompleteGraph(graph),
    isRegular,
    regularDegree,
    isBipartite: checkBipartite(graph),
    handshakingSum,
    handshakingExpected,
  };
}
