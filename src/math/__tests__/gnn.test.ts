import { describe, expect, it } from 'vitest';
import { buildGcnMatrices, runGnnSimulation, softmax } from '../gnn';
import { GRAPH_PRESETS } from '../../data/presets';
import { GraphData } from '../../types/graph';

describe('Educational GNN Simulator Mathematical Verification', () => {
  const twoNodeGraph: GraphData = {
    name: '2-Node Pair',
    description: '',
    directed: false,
    weighted: false,
    nodes: [
      { id: 'n1', label: 'A', x: 0, y: 0, features: [1.0, 0.2, 0.0] },
      { id: 'n2', label: 'B', x: 100, y: 0, features: [0.0, 0.6, 0.8] },
    ],
    edges: [{ id: 'e1', source: 'n1', target: 'n2', weight: 1 }],
  };

  it('constructs exact A_tilde = A + I, D_tilde, and D_tilde^(-1/2) A_tilde D_tilde^(-1/2)', () => {
    const m = buildGcnMatrices(twoNodeGraph);
    expect(m.aTilde).toEqual([
      [1, 1],
      [1, 1],
    ]);
    expect(m.dTildeDiag).toEqual([2, 2]);
    // 1 / sqrt(2*2) = 0.5 for every entry
    expect(m.normalizedAdj).toEqual([
      [0.5, 0.5],
      [0.5, 0.5],
    ]);
  });

  it('produces exact Mean, Sum, Max, and GCN aggregations on 2-node pair', () => {
    const meanSim = runGnnSimulation(twoNodeGraph, 'mean');
    expect(meanSim.layer1.aggregatedVectors['n1']).toEqual([0.5, 0.4, 0.4]);

    const sumSim = runGnnSimulation(twoNodeGraph, 'sum');
    expect(sumSim.layer1.aggregatedVectors['n1']).toEqual([1.0, 0.8, 0.8]);

    const maxSim = runGnnSimulation(twoNodeGraph, 'max');
    expect(maxSim.layer1.aggregatedVectors['n1']).toEqual([1.0, 0.6, 0.8]);

    const gcnSim = runGnnSimulation(twoNodeGraph, 'gcn');
    // On symmetric 2-node unweighted graph, D^-1/2 A D^-1/2 = [[0.5,0.5],[0.5,0.5]] == mean
    expect(gcnSim.layer1.aggregatedVectors['n1']).toEqual([0.5, 0.4, 0.4]);
  });

  it('produces valid probability distributions summing to 1.0 for every node', () => {
    const karate = GRAPH_PRESETS.find((p) => p.id === 'karate-community')!;
    const sim = runGnnSimulation(karate, 'gcn', 'balanced');

    expect(sim.predictions.length).toBe(karate.nodes.length);
    for (const pred of sim.predictions) {
      const sum =
        pred.probabilities[0] + pred.probabilities[1] + pred.probabilities[2];
      expect(sum).toBeCloseTo(1, 2);
      expect(pred.confidence).toBeGreaterThanOrEqual(1 / 3 - 0.001);
      expect(pred.confidence).toBeLessThanOrEqual(1);
    }

    // Community 1 node (c1) should predict Community Alpha (index 0)
    // Community 2 node (c7) should predict Community Gamma (index 2)
    const c1Pred = sim.predictions.find((p) => p.nodeId === 'c1')!;
    const c7Pred = sim.predictions.find((p) => p.nodeId === 'c7')!;
    expect(c1Pred.predictedClassIndex).toBe(0);
    expect(c7Pred.predictedClassIndex).toBe(2);
  });

  it('computes numerically stable softmax', () => {
    const probs = softmax([1000, 1000, 1000]);
    expect(probs[0]).toBeCloseTo(1 / 3, 5);
    expect(probs[0] + probs[1] + probs[2]).toBeCloseTo(1, 5);
  });
});
