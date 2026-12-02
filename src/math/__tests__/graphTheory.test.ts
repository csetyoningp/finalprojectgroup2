import { describe, expect, it } from 'vitest';
import {
  checkBipartite,
  checkCompleteGraph,
  computeAdjacencyMatrix,
  computeConnectedComponents,
  computeDegreeDistribution,
  computeDegrees,
  computeGraphProperties,
  computeIncidenceMatrix,
  computeStronglyConnectedComponents,
  detectCycle,
  findPathBetween,
} from '../graphTheory';
import { GRAPH_PRESETS } from '../../data/presets';
import { GraphData } from '../../types/graph';

describe('Graph Theory Mathematical Engine', () => {
  it('computes exact degrees and verifies Handshaking Lemma on undirected triangle + tail', () => {
    const g: GraphData = {
      name: 'Test Undirected',
      description: '',
      directed: false,
      weighted: false,
      nodes: [
        { id: 'a', label: 'A', x: 0, y: 0, features: [1, 0, 0] },
        { id: 'b', label: 'B', x: 0, y: 0, features: [0, 1, 0] },
        { id: 'c', label: 'C', x: 0, y: 0, features: [0, 0, 1] },
        { id: 'd', label: 'D', x: 0, y: 0, features: [0.5, 0.5, 0] },
      ],
      edges: [
        { id: 'e1', source: 'a', target: 'b', weight: 1 },
        { id: 'e2', source: 'b', target: 'c', weight: 1 },
        { id: 'e3', source: 'c', target: 'a', weight: 1 },
        { id: 'e4', source: 'c', target: 'd', weight: 1 },
      ],
    };

    const degrees = computeDegrees(g);
    expect(degrees.map((d) => [d.label, d.degree])).toEqual([
      ['A', 2],
      ['B', 2],
      ['C', 3],
      ['D', 1],
    ]);

    const props = computeGraphProperties(g);
    expect(props.handshakingSum).toBe(8);
    expect(props.handshakingExpected).toBe(2 * g.edges.length);
    expect(props.isConnected).toBe(true);
    expect(props.cycle.hasCycle).toBe(true);
    expect(props.isComplete).toBe(false);
    expect(props.isBipartite).toBe(false); // contains odd cycle A-B-C

    const dist = computeDegreeDistribution(degrees);
    expect(dist).toEqual([
      { degree: 0, count: 0 },
      { degree: 1, count: 1 },
      { degree: 2, count: 2 },
      { degree: 3, count: 1 },
    ]);
  });

  it('computes exact symmetric adjacency matrix and undirected incidence matrix', () => {
    const g: GraphData = {
      name: 'Weighted 3-Path',
      description: '',
      directed: false,
      weighted: true,
      nodes: [
        { id: '1', label: 'V1', x: 0, y: 0, features: [1, 0, 0] },
        { id: '2', label: 'V2', x: 0, y: 0, features: [0, 1, 0] },
        { id: '3', label: 'V3', x: 0, y: 0, features: [0, 0, 1] },
      ],
      edges: [
        { id: 'e1', source: '1', target: '2', weight: 5 },
        { id: 'e2', source: '2', target: '3', weight: 3 },
      ],
    };

    const adj = computeAdjacencyMatrix(g, true);
    expect(adj.values).toEqual([
      [0, 5, 0],
      [5, 0, 3],
      [0, 3, 0],
    ]);

    const inc = computeIncidenceMatrix(g);
    expect(inc.values).toEqual([
      [1, 0],
      [1, 1],
      [0, 1],
    ]);

    expect(detectCycle(g).hasCycle).toBe(false);
    expect(checkBipartite(g)).toBe(true);
  });

  it('computes exact directed in-degree, out-degree, asymmetric adjacency, and signed (-1/+1) incidence matrix', () => {
    const g: GraphData = {
      name: 'Directed DAG',
      description: '',
      directed: true,
      weighted: true,
      nodes: [
        { id: '1', label: 'A', x: 0, y: 0, features: [1, 0, 0] },
        { id: '2', label: 'B', x: 0, y: 0, features: [0, 1, 0] },
        { id: '3', label: 'C', x: 0, y: 0, features: [0, 0, 1] },
      ],
      edges: [
        { id: 'e1', source: '1', target: '2', weight: 4 },
        { id: 'e2', source: '2', target: '3', weight: 7 },
        { id: 'e3', source: '1', target: '3', weight: 9 },
      ],
    };

    const degrees = computeDegrees(g);
    expect(degrees.map((d) => ({ l: d.label, in: d.inDegree, out: d.outDegree }))).toEqual([
      { l: 'A', in: 0, out: 2 },
      { l: 'B', in: 1, out: 1 },
      { l: 'C', in: 2, out: 0 },
    ]);

    const adj = computeAdjacencyMatrix(g, true);
    expect(adj.values).toEqual([
      [0, 4, 9],
      [0, 0, 7],
      [0, 0, 0],
    ]);

    const inc = computeIncidenceMatrix(g);
    expect(inc.values).toEqual([
      [-1, 0, -1],
      [1, -1, 0],
      [0, 1, 1],
    ]);

    expect(detectCycle(g).hasCycle).toBe(false);
    const sccs = computeStronglyConnectedComponents(g);
    expect(sccs.length).toBe(3);
  });

  it('identifies Complete Graph K5 and Disconnected Components presets accurately', () => {
    const k5 = GRAPH_PRESETS.find((p) => p.id === 'complete-k5')!;
    expect(checkCompleteGraph(k5)).toBe(true);
    const k5Props = computeGraphProperties(k5);
    expect(k5Props.vertexCount).toBe(5);
    expect(k5Props.edgeCount).toBe(10);
    expect(k5Props.density).toBe(1);
    expect(k5Props.isRegular).toBe(true);
    expect(k5Props.regularDegree).toBe(4);

    const disc = GRAPH_PRESETS.find((p) => p.id === 'disconnected-components')!;
    const comps = computeConnectedComponents(disc);
    expect(comps.length).toBe(2);
    expect(computeGraphProperties(disc).isConnected).toBe(false);
    expect(findPathBetween(disc, 'u1', 'u6').found).toBe(false);
    expect(findPathBetween(disc, 'u1', 'u3').found).toBe(true);
  });

  it('detects directed cycle in Directed Cyclic Flow preset', () => {
    const flow = GRAPH_PRESETS.find((p) => p.id === 'directed-flow')!;
    const cyc = detectCycle(flow);
    expect(cyc.hasCycle).toBe(true);
    expect(cyc.cycleNodes.length).toBeGreaterThanOrEqual(4);
    expect(cyc.cycleNodes[0]).toBe(cyc.cycleNodes[cyc.cycleNodes.length - 1]);
  });
});
