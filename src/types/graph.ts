export type PageId =
  | 'home'
  | 'playground'
  | 'explorer'
  | 'gnn'
  | 'algorithms'
  | 'map'
  | 'team'
  | 'about';

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  /** 3D educational node feature vector [x1, x2, x3] used in GNN simulator */
  features: [number, number, number];
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  weight: number;
}

export interface GraphData {
  name: string;
  description: string;
  directed: boolean;
  weighted: boolean;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface GraphPreset extends GraphData {
  id: string;
  category: 'general' | 'algorithm' | 'gnn' | 'theory';
}

/* ---- Graph Theory Explorer Types ---- */

export interface VertexDegreeInfo {
  nodeId: string;
  label: string;
  degree: number;
  inDegree: number;
  outDegree: number;
}

export interface DegreeDistributionBin {
  degree: number;
  count: number;
}

export interface MatrixResult {
  rowLabels: string[];
  colLabels: string[];
  values: number[][];
}

export interface CycleResult {
  hasCycle: boolean;
  cycleNodes: string[];
  cycleLabels: string[];
}

export interface GraphPropertiesSummary {
  vertexCount: number;
  edgeCount: number;
  maxPossibleEdges: number;
  density: number;
  isConnected: boolean;
  connectivityLabel: string;
  components: string[][];
  componentLabels: string[][];
  strongComponents?: string[][];
  strongComponentLabels?: string[][];
  cycle: CycleResult;
  isComplete: boolean;
  isRegular: boolean;
  regularDegree: number | null;
  isBipartite: boolean;
  handshakingSum: number;
  handshakingExpected: number;
}

/* ---- Graph Algorithm Types ---- */

export type AlgorithmType = 'bfs' | 'dfs' | 'dijkstra';

export interface AlgorithmStep {
  stepIndex: number;
  title: string;
  description: string;
  currentNodeId: string | null;
  visitedNodeIds: string[];
  frontierNodeIds: string[];
  activeEdgeId: string | null;
  traversedEdgeIds: string[];
  traversalOrder: string[];
  distances?: Record<string, number>;
  predecessors?: Record<string, string | null>;
  structureLabel: string;
  structureItems: string[];
}

export interface AlgorithmRunResult {
  algorithm: AlgorithmType;
  valid: boolean;
  error?: string;
  steps: AlgorithmStep[];
  finalOrder: string[];
  shortestPathNodeIds: string[];
  shortestPathEdgeIds: string[];
  totalDistance: number | null;
  distances?: Record<string, number>;
}

/* ---- GNN Simulator Types ---- */

export type AggregationType = 'gcn' | 'mean' | 'sum' | 'max';

export interface NodeMessageDetail {
  sourceId: string;
  sourceLabel: string;
  isSelfLoop: boolean;
  edgeWeight: number;
  normCoefficient: number;
  rawVector: number[];
  weightedMessage: number[];
}

export interface NodePrediction {
  nodeId: string;
  label: string;
  logits: [number, number, number];
  probabilities: [number, number, number];
  predictedClassIndex: number;
  predictedClassName: string;
  confidence: number;
}

export interface GnnLayerComputation {
  layerIndex: number;
  inputEmbeddings: Record<string, number[]>;
  aggregatedVectors: Record<string, number[]>;
  preActivation: Record<string, number[]>;
  outputEmbeddings: Record<string, number[]>;
  messagesByTarget: Record<string, NodeMessageDetail[]>;
  weightMatrix: number[][];
}

export interface GnnSimulationResult {
  nodeOrder: string[];
  nodeLabels: string[];
  aggregation: AggregationType;
  featureNames: [string, string, string];
  classNames: [string, string, string];
  aTilde: number[][];
  dTildeDiag: number[];
  dTildeInvSqrt: number[];
  normalizedAdj: number[][];
  layer1: GnnLayerComputation;
  layer2: GnnLayerComputation;
  predictions: NodePrediction[];
  classifierWeights: number[][];
}
