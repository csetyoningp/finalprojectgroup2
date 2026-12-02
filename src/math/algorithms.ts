import {
  AlgorithmRunResult,
  AlgorithmStep,
  GraphData,
} from '../types/graph';

interface NeighborEdge {
  to: string;
  edgeId: string;
  weight: number;
  label: string;
}

function buildAdjacencyList(graph: GraphData): Map<string, NeighborEdge[]> {
  const labelMap = new Map(graph.nodes.map((n) => [n.id, n.label]));
  const adj = new Map<string, NeighborEdge[]>();
  for (const node of graph.nodes) {
    adj.set(node.id, []);
  }

  for (const edge of graph.edges) {
    if (!adj.has(edge.source) || !adj.has(edge.target)) continue;
    const w = graph.weighted ? edge.weight : 1;

    adj.get(edge.source)!.push({
      to: edge.target,
      edgeId: edge.id,
      weight: w,
      label: labelMap.get(edge.target) ?? edge.target,
    });

    if (!graph.directed && edge.source !== edge.target) {
      adj.get(edge.target)!.push({
        to: edge.source,
        edgeId: edge.id,
        weight: w,
        label: labelMap.get(edge.source) ?? edge.source,
      });
    }
  }

  // Sort neighbors deterministically by vertex label for predictable academic traces
  for (const list of adj.values()) {
    list.sort((a, b) => a.label.localeCompare(b.label));
  }

  return adj;
}

function reconstructPath(
  startId: string,
  targetId: string | undefined,
  prevNode: Map<string, string | null>,
  prevEdge: Map<string, string | null>,
): { nodes: string[]; edges: string[] } {
  if (!targetId || !prevNode.has(targetId)) {
    return { nodes: [], edges: [] };
  }
  const nodes: string[] = [];
  const edges: string[] = [];
  let curr: string | null = targetId;

  while (curr) {
    nodes.push(curr);
    const eId = prevEdge.get(curr);
    if (eId) edges.push(eId);
    if (curr === startId) break;
    curr = prevNode.get(curr) ?? null;
  }

  if (nodes[nodes.length - 1] !== startId) {
    return { nodes: [], edges: [] };
  }

  nodes.reverse();
  edges.reverse();
  return { nodes, edges };
}

/**
 * Breadth-First Search (BFS) with full step-by-step FIFO queue trace.
 */
export function runBFS(
  graph: GraphData,
  startId: string,
  targetId?: string,
): AlgorithmRunResult {
  const labelMap = new Map(graph.nodes.map((n) => [n.id, n.label]));
  if (!labelMap.has(startId)) {
    return {
      algorithm: 'bfs',
      valid: false,
      error: 'Please select a valid starting vertex.',
      steps: [],
      finalOrder: [],
      shortestPathNodeIds: [],
      shortestPathEdgeIds: [],
      totalDistance: null,
    };
  }

  const adj = buildAdjacencyList(graph);
  const visited = new Set<string>([startId]);
  const queue: string[] = [startId];
  const traversalOrder: string[] = [];
  const traversedEdges: string[] = [];
  const prevNode = new Map<string, string | null>([[startId, null]]);
  const prevEdge = new Map<string, string | null>([[startId, null]]);
  const levels: Record<string, number> = { [startId]: 0 };
  const steps: AlgorithmStep[] = [];

  const toLabels = (ids: string[]) => ids.map((id) => labelMap.get(id) ?? id);

  steps.push({
    stepIndex: 0,
    title: `Initialize BFS at ${labelMap.get(startId)}`,
    description: `Mark starting vertex ${labelMap.get(startId)} as discovered (level 0) and enqueue it into the FIFO queue.`,
    currentNodeId: startId,
    visitedNodeIds: Array.from(visited),
    frontierNodeIds: [...queue],
    activeEdgeId: null,
    traversedEdgeIds: [],
    traversalOrder: [],
    distances: { ...levels },
    structureLabel: 'FIFO Queue',
    structureItems: toLabels(queue),
  });

  while (queue.length > 0) {
    const u = queue.shift()!;
    traversalOrder.push(u);

    steps.push({
      stepIndex: steps.length,
      title: `Dequeue & Visit ${labelMap.get(u)}`,
      description: `Pop ${labelMap.get(u)} (level ${levels[u]}) from the front of the queue and inspect its ${graph.directed ? 'outgoing' : 'adjacent'} neighbors.`,
      currentNodeId: u,
      visitedNodeIds: Array.from(visited),
      frontierNodeIds: [...queue],
      activeEdgeId: null,
      traversedEdgeIds: [...traversedEdges],
      traversalOrder: [...traversalOrder],
      distances: { ...levels },
      structureLabel: 'FIFO Queue',
      structureItems: toLabels(queue),
    });

    for (const edge of adj.get(u) ?? []) {
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        queue.push(edge.to);
        prevNode.set(edge.to, u);
        prevEdge.set(edge.to, edge.edgeId);
        levels[edge.to] = levels[u] + 1;
        traversedEdges.push(edge.edgeId);

        steps.push({
          stepIndex: steps.length,
          title: `Discover ${labelMap.get(edge.to)} from ${labelMap.get(u)}`,
          description: `Neighbor ${labelMap.get(edge.to)} is unvisited. Record parent ${labelMap.get(u)}, set level = ${levels[edge.to]}, and enqueue ${labelMap.get(edge.to)}.`,
          currentNodeId: u,
          visitedNodeIds: Array.from(visited),
          frontierNodeIds: [...queue],
          activeEdgeId: edge.edgeId,
          traversedEdgeIds: [...traversedEdges],
          traversalOrder: [...traversalOrder],
          distances: { ...levels },
          structureLabel: 'FIFO Queue',
          structureItems: toLabels(queue),
        });
      }
    }
  }

  const path = reconstructPath(startId, targetId, prevNode, prevEdge);

  steps.push({
    stepIndex: steps.length,
    title: 'BFS Traversal Complete',
    description: `Explored ${traversalOrder.length} reachable vertex(es) in order: ${toLabels(traversalOrder).join(' → ')}.`,
    currentNodeId: null,
    visitedNodeIds: Array.from(visited),
    frontierNodeIds: [],
    activeEdgeId: null,
    traversedEdgeIds: [...traversedEdges],
    traversalOrder: [...traversalOrder],
    distances: { ...levels },
    structureLabel: 'FIFO Queue',
    structureItems: [],
  });

  return {
    algorithm: 'bfs',
    valid: true,
    steps,
    finalOrder: traversalOrder,
    shortestPathNodeIds: path.nodes,
    shortestPathEdgeIds: path.edges,
    totalDistance:
      targetId && levels[targetId] !== undefined ? levels[targetId] : null,
    distances: levels,
  };
}

/**
 * Depth-First Search (DFS) using an explicit LIFO stack with step-by-step trace.
 */
export function runDFS(
  graph: GraphData,
  startId: string,
  targetId?: string,
): AlgorithmRunResult {
  const labelMap = new Map(graph.nodes.map((n) => [n.id, n.label]));
  if (!labelMap.has(startId)) {
    return {
      algorithm: 'dfs',
      valid: false,
      error: 'Please select a valid starting vertex.',
      steps: [],
      finalOrder: [],
      shortestPathNodeIds: [],
      shortestPathEdgeIds: [],
      totalDistance: null,
    };
  }

  const adj = buildAdjacencyList(graph);
  const visited = new Set<string>();
  const stack: { nodeId: string; fromNode: string | null; viaEdge: string | null }[] = [
    { nodeId: startId, fromNode: null, viaEdge: null },
  ];
  const traversalOrder: string[] = [];
  const traversedEdges: string[] = [];
  const prevNode = new Map<string, string | null>();
  const prevEdge = new Map<string, string | null>();
  const steps: AlgorithmStep[] = [];

  const stackIds = () => stack.map((s) => s.nodeId);
  const stackLabels = () =>
    stack.map((s) => labelMap.get(s.nodeId) ?? s.nodeId);

  steps.push({
    stepIndex: 0,
    title: `Initialize DFS at ${labelMap.get(startId)}`,
    description: `Push starting vertex ${labelMap.get(startId)} onto the LIFO stack.`,
    currentNodeId: startId,
    visitedNodeIds: [],
    frontierNodeIds: [startId],
    activeEdgeId: null,
    traversedEdgeIds: [],
    traversalOrder: [],
    structureLabel: 'LIFO Stack (bottom → top)',
    structureItems: stackLabels(),
  });

  while (stack.length > 0) {
    const top = stack.pop()!;
    const u = top.nodeId;

    if (visited.has(u)) {
      continue;
    }

    visited.add(u);
    traversalOrder.push(u);
    prevNode.set(u, top.fromNode);
    prevEdge.set(u, top.viaEdge);
    if (top.viaEdge) {
      traversedEdges.push(top.viaEdge);
    }

    steps.push({
      stepIndex: steps.length,
      title: `Pop & Visit ${labelMap.get(u)}`,
      description: top.fromNode
        ? `Pop ${labelMap.get(u)} (reached via ${labelMap.get(top.fromNode)} → ${labelMap.get(u)}), mark visited, and dive deeper.`
        : `Pop starting vertex ${labelMap.get(u)} and mark it visited.`,
      currentNodeId: u,
      visitedNodeIds: Array.from(visited),
      frontierNodeIds: stackIds(),
      activeEdgeId: top.viaEdge,
      traversedEdgeIds: [...traversedEdges],
      traversalOrder: [...traversalOrder],
      structureLabel: 'LIFO Stack (bottom → top)',
      structureItems: stackLabels(),
    });

    // Push unvisited neighbors in reverse alphabetical order so lowest label pops first
    const neighbors = [...(adj.get(u) ?? [])].reverse();
    const pushedLabels: string[] = [];
    for (const edge of neighbors) {
      if (!visited.has(edge.to)) {
        stack.push({ nodeId: edge.to, fromNode: u, viaEdge: edge.edgeId });
        pushedLabels.push(labelMap.get(edge.to) ?? edge.to);
      }
    }

    if (pushedLabels.length > 0) {
      steps.push({
        stepIndex: steps.length,
        title: `Push Neighbors of ${labelMap.get(u)}`,
        description: `Push unvisited neighbors [${pushedLabels.reverse().join(', ')}] onto the stack (alphabetically first placed on top).`,
        currentNodeId: u,
        visitedNodeIds: Array.from(visited),
        frontierNodeIds: stackIds(),
        activeEdgeId: null,
        traversedEdgeIds: [...traversedEdges],
        traversalOrder: [...traversalOrder],
        structureLabel: 'LIFO Stack (bottom → top)',
        structureItems: stackLabels(),
      });
    }
  }

  const path = reconstructPath(startId, targetId, prevNode, prevEdge);

  steps.push({
    stepIndex: steps.length,
    title: 'DFS Traversal Complete',
    description: `Explored ${traversalOrder.length} reachable vertex(es) in depth-first order: ${traversalOrder.map((id) => labelMap.get(id)).join(' → ')}.`,
    currentNodeId: null,
    visitedNodeIds: Array.from(visited),
    frontierNodeIds: [],
    activeEdgeId: null,
    traversedEdgeIds: [...traversedEdges],
    traversalOrder: [...traversalOrder],
    structureLabel: 'LIFO Stack (bottom → top)',
    structureItems: [],
  });

  return {
    algorithm: 'dfs',
    valid: true,
    steps,
    finalOrder: traversalOrder,
    shortestPathNodeIds: path.nodes,
    shortestPathEdgeIds: path.edges,
    totalDistance: path.nodes.length > 0 ? path.nodes.length - 1 : null,
  };
}

/**
 * Dijkstra's Shortest Path algorithm for non-negative edge weights.
 * Validates edge weights before executing and traces every distance relaxation.
 */
export function runDijkstra(
  graph: GraphData,
  startId: string,
  targetId?: string,
): AlgorithmRunResult {
  const labelMap = new Map(graph.nodes.map((n) => [n.id, n.label]));
  if (!labelMap.has(startId)) {
    return {
      algorithm: 'dijkstra',
      valid: false,
      error: 'Please select a valid starting vertex.',
      steps: [],
      finalOrder: [],
      shortestPathNodeIds: [],
      shortestPathEdgeIds: [],
      totalDistance: null,
    };
  }

  // Enforce non-negative edge weight precondition
  if (graph.weighted) {
    const negativeEdge = graph.edges.find((e) => e.weight < 0);
    if (negativeEdge) {
      const s = labelMap.get(negativeEdge.source) ?? negativeEdge.source;
      const t = labelMap.get(negativeEdge.target) ?? negativeEdge.target;
      return {
        algorithm: 'dijkstra',
        valid: false,
        error: `Dijkstra's algorithm requires non-negative edge weights. Edge (${s}, ${t}) has weight ${negativeEdge.weight}. Please update edge weights in Graph Playground to ≥ 0.`,
        steps: [],
        finalOrder: [],
        shortestPathNodeIds: [],
        shortestPathEdgeIds: [],
        totalDistance: null,
      };
    }
  }

  const adj = buildAdjacencyList(graph);
  const dist: Record<string, number> = {};
  const prevNode = new Map<string, string | null>();
  const prevEdge = new Map<string, string | null>();
  const settled = new Set<string>();
  const unvisited = new Set<string>();

  for (const node of graph.nodes) {
    dist[node.id] = node.id === startId ? 0 : Infinity;
    prevNode.set(node.id, null);
    prevEdge.set(node.id, null);
    unvisited.add(node.id);
  }

  const traversalOrder: string[] = [];
  const traversedEdges: string[] = [];
  const steps: AlgorithmStep[] = [];

  const getPriorityList = () =>
    Array.from(unvisited)
      .filter((id) => Number.isFinite(dist[id]))
      .sort((a, b) => dist[a] - dist[b] || (labelMap.get(a) ?? a).localeCompare(labelMap.get(b) ?? b));

  const formatPQ = () =>
    getPriorityList().map((id) => `${labelMap.get(id)}:${dist[id]}`);

  steps.push({
    stepIndex: 0,
    title: `Initialize Distances from ${labelMap.get(startId)}`,
    description: `Set d(${labelMap.get(startId)}) = 0 and d(v) = ∞ for all other vertices. Place source into the priority queue.`,
    currentNodeId: startId,
    visitedNodeIds: [],
    frontierNodeIds: [startId],
    activeEdgeId: null,
    traversedEdgeIds: [],
    traversalOrder: [],
    distances: { ...dist },
    predecessors: Object.fromEntries(prevNode),
    structureLabel: 'Priority Queue (vertex:dist)',
    structureItems: formatPQ(),
  });

  while (unvisited.size > 0) {
    const candidates = getPriorityList();
    if (candidates.length === 0) break;

    const u = candidates[0];
    unvisited.delete(u);
    settled.add(u);
    traversalOrder.push(u);

    const incomingEdge = prevEdge.get(u);
    if (incomingEdge && !traversedEdges.includes(incomingEdge)) {
      traversedEdges.push(incomingEdge);
    }

    steps.push({
      stepIndex: steps.length,
      title: `Extract Minimum: ${labelMap.get(u)} (d = ${dist[u]})`,
      description: `Select unsettled vertex ${labelMap.get(u)} with smallest tentative distance ${dist[u]}. Its shortest path distance is now finalized.`,
      currentNodeId: u,
      visitedNodeIds: Array.from(settled),
      frontierNodeIds: getPriorityList(),
      activeEdgeId: incomingEdge ?? null,
      traversedEdgeIds: [...traversedEdges],
      traversalOrder: [...traversalOrder],
      distances: { ...dist },
      predecessors: Object.fromEntries(prevNode),
      structureLabel: 'Priority Queue (vertex:dist)',
      structureItems: formatPQ(),
    });

    for (const edge of adj.get(u) ?? []) {
      if (settled.has(edge.to)) continue;
      const alt = Number((dist[u] + edge.weight).toFixed(6));
      if (alt < dist[edge.to]) {
        const oldVal = Number.isFinite(dist[edge.to]) ? `${dist[edge.to]}` : '∞';
        dist[edge.to] = alt;
        prevNode.set(edge.to, u);
        prevEdge.set(edge.to, edge.edgeId);

        steps.push({
          stepIndex: steps.length,
          title: `Relax Edge ${labelMap.get(u)} → ${labelMap.get(edge.to)} (w = ${edge.weight})`,
          description: `Found shorter path to ${labelMap.get(edge.to)}: d(${labelMap.get(u)}) + ${edge.weight} = ${alt} < ${oldVal}. Update d(${labelMap.get(edge.to)}) = ${alt}.`,
          currentNodeId: u,
          visitedNodeIds: Array.from(settled),
          frontierNodeIds: getPriorityList(),
          activeEdgeId: edge.edgeId,
          traversedEdgeIds: [...traversedEdges],
          traversalOrder: [...traversalOrder],
          distances: { ...dist },
          predecessors: Object.fromEntries(prevNode),
          structureLabel: 'Priority Queue (vertex:dist)',
          structureItems: formatPQ(),
        });
      }
    }
  }

  const path =
    targetId && Number.isFinite(dist[targetId])
      ? reconstructPath(startId, targetId, prevNode, prevEdge)
      : { nodes: [], edges: [] };

  const totalDistance =
    targetId && Number.isFinite(dist[targetId]) ? dist[targetId] : null;

  steps.push({
    stepIndex: steps.length,
    title: 'Dijkstra Complete',
    description:
      targetId && path.nodes.length > 0
        ? `Shortest path ${labelMap.get(startId)} → ${labelMap.get(targetId)}: ${path.nodes.map((id) => labelMap.get(id)).join(' → ')} with total cost ${totalDistance}.`
        : targetId
          ? `Target ${labelMap.get(targetId)} is unreachable from ${labelMap.get(startId)}.`
          : `Finalized shortest distances to all ${settled.size} reachable vertices.`,
    currentNodeId: null,
    visitedNodeIds: Array.from(settled),
    frontierNodeIds: [],
    activeEdgeId: null,
    traversedEdgeIds: [...traversedEdges],
    traversalOrder: [...traversalOrder],
    distances: { ...dist },
    predecessors: Object.fromEntries(prevNode),
    structureLabel: 'Priority Queue (vertex:dist)',
    structureItems: [],
  });

  return {
    algorithm: 'dijkstra',
    valid: true,
    steps,
    finalOrder: traversalOrder,
    shortestPathNodeIds: path.nodes,
    shortestPathEdgeIds: path.edges,
    totalDistance,
    distances: dist,
  };
}
