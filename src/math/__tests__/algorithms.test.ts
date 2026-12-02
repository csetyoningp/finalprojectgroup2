import { describe, expect, it } from 'vitest';
import { runBFS, runDFS, runDijkstra } from '../algorithms';
import { GRAPH_PRESETS } from '../../data/presets';
import { GraphData } from '../../types/graph';

describe('Graph Algorithms Engine (BFS, DFS, Dijkstra)', () => {
  const sampleGraph: GraphData = {
    name: 'Canonical Traversal Graph',
    description: '',
    directed: false,
    weighted: true,
    nodes: [
      { id: 'a', label: 'A', x: 0, y: 0, features: [1, 0, 0] },
      { id: 'b', label: 'B', x: 0, y: 0, features: [1, 0, 0] },
      { id: 'c', label: 'C', x: 0, y: 0, features: [1, 0, 0] },
      { id: 'd', label: 'D', x: 0, y: 0, features: [1, 0, 0] },
      { id: 'e', label: 'E', x: 0, y: 0, features: [1, 0, 0] },
    ],
    edges: [
      { id: 'e1', source: 'a', target: 'b', weight: 1 },
      { id: 'e2', source: 'a', target: 'c', weight: 4 },
      { id: 'e3', source: 'b', target: 'd', weight: 2 },
      { id: 'e4', source: 'c', target: 'e', weight: 1 },
      { id: 'e5', source: 'd', target: 'e', weight: 5 },
    ],
  };

  it('produces exact BFS level-by-level traversal order and shortest hop path', () => {
    const res = runBFS(sampleGraph, 'a', 'e');
    expect(res.valid).toBe(true);
    expect(res.finalOrder).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(res.shortestPathNodeIds).toEqual(['a', 'c', 'e']);
    expect(res.totalDistance).toBe(2);
  });

  it('produces exact deterministic DFS depth-first traversal order', () => {
    const res = runDFS(sampleGraph, 'a', 'e');
    expect(res.valid).toBe(true);
    // Alphabetical neighbor order: A -> B -> D -> E -> C
    expect(res.finalOrder).toEqual(['a', 'b', 'd', 'e', 'c']);
    expect(res.shortestPathNodeIds).toEqual(['a', 'b', 'd', 'e']);
  });

  it('computes mathematically optimal Dijkstra shortest paths on Weighted Routing preset', () => {
    const routing = GRAPH_PRESETS.find((p) => p.id === 'weighted-routing')!;
    // S(r1) -> U(r2)[2] -> V(r3)[4] -> X(r5)[5] -> W(r4)[7] -> T(r6)[8]
    const res = runDijkstra(routing, 'r1', 'r6');
    expect(res.valid).toBe(true);
    expect(res.shortestPathNodeIds).toEqual(['r1', 'r2', 'r3', 'r5', 'r4', 'r6']);
    expect(res.totalDistance).toBe(8);
    expect(res.distances).toMatchObject({
      r1: 0,
      r2: 2,
      r3: 4,
      r5: 5,
      r4: 7,
      r6: 8,
    });
  });

  it('rejects negative edge weights in Dijkstra with clear validation error', () => {
    const negGraph: GraphData = {
      ...sampleGraph,
      edges: [
        ...sampleGraph.edges,
        { id: 'eneg', source: 'b', target: 'c', weight: -3 },
      ],
    };
    const res = runDijkstra(negGraph, 'a', 'e');
    expect(res.valid).toBe(false);
    expect(res.error).toContain('non-negative');
  });

  it('respects edge direction in directed graphs', () => {
    const directed: GraphData = {
      name: 'One Way',
      description: '',
      directed: true,
      weighted: true,
      nodes: [
        { id: '1', label: 'A', x: 0, y: 0, features: [1, 0, 0] },
        { id: '2', label: 'B', x: 0, y: 0, features: [1, 0, 0] },
      ],
      edges: [{ id: 'e1', source: '1', target: '2', weight: 3 }],
    };
    expect(runBFS(directed, '2', '1').finalOrder).toEqual(['2']);
    expect(runDijkstra(directed, '2', '1').totalDistance).toBeNull();
    expect(runDijkstra(directed, '1', '2').totalDistance).toBe(3);
  });
});
