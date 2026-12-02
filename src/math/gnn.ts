import {
  AggregationType,
  GnnLayerComputation,
  GnnSimulationResult,
  GraphData,
  NodeMessageDetail,
  NodePrediction,
} from '../types/graph';

export const FEATURE_NAMES: [string, string, string] = [
  'Topic α Signal',
  'Bridge / Cross Signal',
  'Topic γ Signal',
];

export const CLASS_NAMES: [string, string, string] = [
  'Community Alpha',
  'Bridge / Connector',
  'Community Gamma',
];

/**
 * Deterministic educational weight presets so students can inspect exact
 * matrix multiplications H^(l+1) = ReLU(Agg(H^(l)) * W^(l)) reproducibly.
 */
export const WEIGHT_PRESETS: Record<
  'balanced' | 'contrast',
  {
    name: string;
    description: string;
    w1: number[][];
    w2: number[][];
    wCls: number[][];
    bCls: [number, number, number];
  }
> = {
  balanced: {
    name: 'Academic Balanced Weights',
    description:
      'Well-conditioned deterministic weights that preserve feature interpretability across 2 message-passing layers.',
    w1: [
      [0.85, 0.25, -0.15],
      [0.2, 0.9, 0.2],
      [-0.15, 0.25, 0.85],
    ],
    w2: [
      [0.9, 0.15, -0.2],
      [0.15, 0.95, 0.15],
      [-0.2, 0.15, 0.9],
    ],
    wCls: [
      [2.4, -0.6, -1.2],
      [-0.5, 2.3, -0.5],
      [-1.2, -0.6, 2.4],
    ],
    bCls: [-0.2, -0.35, -0.2],
  },
  contrast: {
    name: 'High-Contrast Filter Weights',
    description:
      'Stronger off-diagonal inhibition that amplifies structural clustering differences after neighborhood aggregation.',
    w1: [
      [1.1, 0.1, -0.35],
      [0.15, 1.05, 0.15],
      [-0.35, 0.1, 1.1],
    ],
    w2: [
      [1.05, 0.05, -0.3],
      [0.1, 1.1, 0.1],
      [-0.3, 0.05, 1.05],
    ],
    wCls: [
      [2.8, -0.8, -1.5],
      [-0.6, 2.6, -0.6],
      [-1.5, -0.8, 2.8],
    ],
    bCls: [-0.25, -0.4, -0.25],
  },
};

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

function relu(x: number): number {
  return x > 0 ? x : 0;
}

export function softmax(logits: [number, number, number]): [number, number, number] {
  const maxVal = Math.max(logits[0], logits[1], logits[2]);
  const exps = logits.map((v) => Math.exp(v - maxVal));
  const sum = exps[0] + exps[1] + exps[2];
  return [exps[0] / sum, exps[1] / sum, exps[2] / sum];
}

function matVecMul(vec: number[], weight: number[][]): number[] {
  const outDim = weight[0].length;
  const out = Array.from({ length: outDim }, () => 0);
  for (let c = 0; c < outDim; c++) {
    let acc = 0;
    for (let r = 0; r < vec.length; r++) {
      acc += vec[r] * weight[r][c];
    }
    out[c] = round4(acc);
  }
  return out;
}

/**
 * Builds A_tilde = A + I, D_tilde, and symmetric normalization D_tilde^(-1/2) A_tilde D_tilde^(-1/2).
 * Note on directionality: for a directed edge u -> v, message flows from source u to target v,
 * so A_tilde[v][u] carries the incoming message weight.
 */
export function buildGcnMatrices(graph: GraphData): {
  nodeOrder: string[];
  nodeLabels: string[];
  aTilde: number[][];
  dTildeDiag: number[];
  dTildeInvSqrt: number[];
  normalizedAdj: number[][];
} {
  const n = graph.nodes.length;
  const nodeOrder = graph.nodes.map((node) => node.id);
  const nodeLabels = graph.nodes.map((node) => node.label);
  const idxMap = new Map(nodeOrder.map((id, i) => [id, i]));

  // Start with identity matrix I_n (self-loops)
  const aTilde: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );

  for (const edge of graph.edges) {
    const s = idxMap.get(edge.source);
    const t = idxMap.get(edge.target);
    if (s === undefined || t === undefined) continue;
    // Clamp negative weights to positive magnitude for stable educational GCN normalization
    const w = graph.weighted ? Math.max(0.1, Math.abs(edge.weight)) : 1;

    if (graph.directed) {
      // Message flows source s -> target t, so row t receives from col s
      if (s !== t) aTilde[t][s] = w;
    } else {
      if (s !== t) {
        aTilde[s][t] = w;
        aTilde[t][s] = w;
      }
    }
  }

  const dTildeDiag = aTilde.map((row) =>
    round4(row.reduce((sum, val) => sum + val, 0)),
  );
  const dTildeInvSqrt = dTildeDiag.map((d) =>
    d > 0 ? round4(1 / Math.sqrt(d)) : 0,
  );

  const normalizedAdj: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      if (aTilde[i][j] === 0) return 0;
      const val =
        aTilde[i][j] / Math.sqrt(Math.max(1e-9, dTildeDiag[i] * dTildeDiag[j]));
      return round4(val);
    }),
  );

  return {
    nodeOrder,
    nodeLabels,
    aTilde,
    dTildeDiag,
    dTildeInvSqrt,
    normalizedAdj,
  };
}

function runSingleLayer(
  layerIndex: number,
  nodeOrder: string[],
  nodeLabels: string[],
  inputEmbeddings: Record<string, number[]>,
  aTilde: number[][],
  normalizedAdj: number[][],
  aggregation: AggregationType,
  weightMatrix: number[][],
): GnnLayerComputation {
  const n = nodeOrder.length;
  const featDim = n > 0 ? inputEmbeddings[nodeOrder[0]].length : 3;

  const aggregatedVectors: Record<string, number[]> = {};
  const preActivation: Record<string, number[]> = {};
  const outputEmbeddings: Record<string, number[]> = {};
  const messagesByTarget: Record<string, NodeMessageDetail[]> = {};

  for (let i = 0; i < n; i++) {
    const targetId = nodeOrder[i];
    // Collect active neighbors j where aTilde[i][j] > 0 (includes self-loop i=j)
    const activeIndices: number[] = [];
    for (let j = 0; j < n; j++) {
      if (aTilde[i][j] > 0) activeIndices.push(j);
    }

    const messages: NodeMessageDetail[] = [];
    const agg = Array.from({ length: featDim }, () =>
      aggregation === 'max' ? -Infinity : 0,
    );

    const neighborCount = Math.max(1, activeIndices.length);

    for (const j of activeIndices) {
      const sourceId = nodeOrder[j];
      const rawVec = inputEmbeddings[sourceId];
      let coeff = 1;

      if (aggregation === 'gcn') {
        coeff = normalizedAdj[i][j];
      } else if (aggregation === 'mean') {
        coeff = round4(1 / neighborCount);
      } else if (aggregation === 'sum') {
        coeff = 1;
      } else if (aggregation === 'max') {
        coeff = 1;
      }

      const weightedMsg = rawVec.map((v) => round4(v * coeff));

      messages.push({
        sourceId,
        sourceLabel: nodeLabels[j],
        isSelfLoop: i === j,
        edgeWeight: aTilde[i][j],
        normCoefficient: coeff,
        rawVector: rawVec.map(round4),
        weightedMessage: weightedMsg,
      });

      for (let k = 0; k < featDim; k++) {
        if (aggregation === 'max') {
          if (rawVec[k] > agg[k]) agg[k] = rawVec[k];
        } else {
          agg[k] += rawVec[k] * coeff;
        }
      }
    }

    const finalAgg = agg.map((v) => round4(Number.isFinite(v) ? v : 0));
    const pre = matVecMul(finalAgg, weightMatrix);
    const out = pre.map((v) => round4(relu(v)));

    messagesByTarget[targetId] = messages;
    aggregatedVectors[targetId] = finalAgg;
    preActivation[targetId] = pre;
    outputEmbeddings[targetId] = out;
  }

  return {
    layerIndex,
    inputEmbeddings,
    aggregatedVectors,
    preActivation,
    outputEmbeddings,
    messagesByTarget,
    weightMatrix,
  };
}

/**
 * Runs a complete 2-layer educational Graph Neural Network forward pass
 * plus Softmax node classification over the current graph.
 */
export function runGnnSimulation(
  graph: GraphData,
  aggregation: AggregationType = 'gcn',
  weightPresetKey: 'balanced' | 'contrast' = 'balanced',
): GnnSimulationResult {
  const preset = WEIGHT_PRESETS[weightPresetKey];
  const {
    nodeOrder,
    nodeLabels,
    aTilde,
    dTildeDiag,
    dTildeInvSqrt,
    normalizedAdj,
  } = buildGcnMatrices(graph);

  const h0: Record<string, number[]> = {};
  for (const node of graph.nodes) {
    h0[node.id] = [...node.features];
  }

  const layer1 = runSingleLayer(
    1,
    nodeOrder,
    nodeLabels,
    h0,
    aTilde,
    normalizedAdj,
    aggregation,
    preset.w1,
  );

  const layer2 = runSingleLayer(
    2,
    nodeOrder,
    nodeLabels,
    layer1.outputEmbeddings,
    aTilde,
    normalizedAdj,
    aggregation,
    preset.w2,
  );

  const predictions: NodePrediction[] = graph.nodes.map((node) => {
    const emb = layer2.outputEmbeddings[node.id] ?? [0, 0, 0];
    // Normalize embedding scale slightly for Sum aggregation so logits remain legible
    const normFactor =
      aggregation === 'sum'
        ? Math.max(1, Math.hypot(emb[0], emb[1], emb[2]))
        : 1;
    const scaledEmb = emb.map((v) => v / normFactor);
    const rawLogits = matVecMul(scaledEmb, preset.wCls);
    const logits: [number, number, number] = [
      round4(rawLogits[0] + preset.bCls[0]),
      round4(rawLogits[1] + preset.bCls[1]),
      round4(rawLogits[2] + preset.bCls[2]),
    ];
    const probs = softmax(logits);
    const probabilities: [number, number, number] = [
      round4(probs[0]),
      round4(probs[1]),
      round4(probs[2]),
    ];

    let bestIdx = 0;
    if (probabilities[1] > probabilities[bestIdx]) bestIdx = 1;
    if (probabilities[2] > probabilities[bestIdx]) bestIdx = 2;

    return {
      nodeId: node.id,
      label: node.label,
      logits,
      probabilities,
      predictedClassIndex: bestIdx,
      predictedClassName: CLASS_NAMES[bestIdx],
      confidence: probabilities[bestIdx],
    };
  });

  return {
    nodeOrder,
    nodeLabels,
    aggregation,
    featureNames: FEATURE_NAMES,
    classNames: CLASS_NAMES,
    aTilde,
    dTildeDiag,
    dTildeInvSqrt,
    normalizedAdj,
    layer1,
    layer2,
    predictions,
    classifierWeights: preset.wCls,
  };
}
