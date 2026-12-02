import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_GRAPH, GRAPH_PRESETS } from '../data/presets';
import { GraphData, GraphEdge, GraphNode } from '../types/graph';

const STORAGE_KEY = 'group2_dm_gnn_graph_v1';

interface ActionResult {
  ok: boolean;
  message?: string;
}

interface GraphContextValue {
  graph: GraphData;
  addNode: (
    label?: string,
    x?: number,
    y?: number,
    features?: [number, number, number],
  ) => GraphNode;
  deleteNode: (nodeId: string) => void;
  updateNodeLabel: (nodeId: string, label: string) => void;
  updateNodeFeatures: (
    nodeId: string,
    features: [number, number, number],
  ) => void;
  updateNodePosition: (nodeId: string, x: number, y: number) => void;
  addEdge: (source: string, target: string, weight?: number) => ActionResult;
  deleteEdge: (edgeId: string) => void;
  updateEdgeWeight: (edgeId: string, weight: number) => void;
  setDirected: (directed: boolean) => void;
  setWeighted: (weighted: boolean) => void;
  loadPreset: (presetId: string) => void;
  resetToDefault: () => void;
  clearGraph: () => void;
  applyLayout: (mode: 'circle' | 'grid' | 'spread') => void;
}

const GraphContext = createContext<GraphContextValue | null>(null);

function cloneGraph(g: GraphData): GraphData {
  return {
    ...g,
    nodes: g.nodes.map((n) => ({ ...n, features: [...n.features] as [number, number, number] })),
    edges: g.edges.map((e) => ({ ...e })),
  };
}

function loadInitialGraph(): GraphData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneGraph(DEFAULT_GRAPH);
    const parsed = JSON.parse(raw) as GraphData;
    if (
      parsed &&
      Array.isArray(parsed.nodes) &&
      Array.isArray(parsed.edges) &&
      typeof parsed.directed === 'boolean' &&
      typeof parsed.weighted === 'boolean'
    ) {
      return parsed;
    }
  } catch {
    // Fallback safely to default graph
  }
  return cloneGraph(DEFAULT_GRAPH);
}

function nextNodeLabel(existing: GraphNode[]): string {
  const used = new Set(existing.map((n) => n.label.toUpperCase()));
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < alphabet.length; i++) {
    if (!used.has(alphabet[i])) return alphabet[i];
  }
  let idx = existing.length + 1;
  while (used.has(`V${idx}`)) idx += 1;
  return `V${idx}`;
}

export const GraphProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [graph, setGraph] = useState<GraphData>(loadInitialGraph);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(graph));
    } catch {
      // Ignore storage quota issues
    }
  }, [graph]);

  const addNode = useCallback(
    (
      label?: string,
      x?: number,
      y?: number,
      features?: [number, number, number],
    ): GraphNode => {
      const id = `n_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      let created: GraphNode | null = null;

      setGraph((prev) => {
        const finalLabel = (label?.trim() || nextNodeLabel(prev.nodes)).slice(0, 14);
        const angle = (prev.nodes.length * 1.15) % (Math.PI * 2);
        const radius = 140 + (prev.nodes.length % 3) * 35;
        const defaultX = Math.round(380 + Math.cos(angle) * radius);
        const defaultY = Math.round(215 + Math.sin(angle) * radius * 0.72);
        const defaultFeatures: [number, number, number] = features ?? [
          Number((0.3 + ((prev.nodes.length * 0.19) % 0.65)).toFixed(2)),
          Number((0.25 + ((prev.nodes.length * 0.27) % 0.65)).toFixed(2)),
          Number((0.2 + ((prev.nodes.length * 0.31) % 0.7)).toFixed(2)),
        ];

        const node: GraphNode = {
          id,
          label: finalLabel,
          x: x !== undefined ? Math.round(x) : defaultX,
          y: y !== undefined ? Math.round(y) : defaultY,
          features: defaultFeatures,
        };
        created = node;
        return {
          ...prev,
          name: prev.name.includes('(Custom)') ? prev.name : `${prev.name} (Custom)`,
          nodes: [...prev.nodes, node],
        };
      });

      return (
        created ?? {
          id,
          label: label?.trim() || 'V',
          x: x ?? 360,
          y: y ?? 200,
          features: features ?? [0.5, 0.5, 0.5],
        }
      );
    },
    [],
  );

  const deleteNode = useCallback((nodeId: string) => {
    setGraph((prev) => ({
      ...prev,
      nodes: prev.nodes.filter((n) => n.id !== nodeId),
      edges: prev.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
    }));
  }, []);

  const updateNodeLabel = useCallback((nodeId: string, label: string) => {
    const clean = label.trim().slice(0, 14);
    if (!clean) return;
    setGraph((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === nodeId ? { ...n, label: clean } : n)),
    }));
  }, []);

  const updateNodeFeatures = useCallback(
    (nodeId: string, features: [number, number, number]) => {
      const clamped: [number, number, number] = [
        Math.max(0, Math.min(1, Number(features[0]) || 0)),
        Math.max(0, Math.min(1, Number(features[1]) || 0)),
        Math.max(0, Math.min(1, Number(features[2]) || 0)),
      ];
      setGraph((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) =>
          n.id === nodeId ? { ...n, features: clamped } : n,
        ),
      }));
    },
    [],
  );

  const updateNodePosition = useCallback((nodeId: string, x: number, y: number) => {
    setGraph((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === nodeId ? { ...n, x: Math.round(x), y: Math.round(y) } : n,
      ),
    }));
  }, []);

  const addEdge = useCallback(
    (source: string, target: string, weight = 1): ActionResult => {
      if (!source || !target) {
        return { ok: false, message: 'Select both source and target vertices.' };
      }

      let outcome: ActionResult = { ok: true };

      setGraph((prev) => {
        const hasSource = prev.nodes.some((n) => n.id === source);
        const hasTarget = prev.nodes.some((n) => n.id === target);
        if (!hasSource || !hasTarget) {
          outcome = { ok: false, message: 'Selected vertices do not exist.' };
          return prev;
        }

        const exists = prev.edges.some((e) =>
          prev.directed
            ? e.source === source && e.target === target
            : (e.source === source && e.target === target) ||
              (e.source === target && e.target === source),
        );

        if (exists) {
          outcome = {
            ok: false,
            message: 'An edge between these vertices already exists.',
          };
          return prev;
        }

        const parsedWeight = Number.isFinite(weight) ? weight : 1;
        const newEdge: GraphEdge = {
          id: `e_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
          source,
          target,
          weight: parsedWeight,
        };

        return {
          ...prev,
          edges: [...prev.edges, newEdge],
        };
      });

      return outcome;
    },
    [],
  );

  const deleteEdge = useCallback((edgeId: string) => {
    setGraph((prev) => ({
      ...prev,
      edges: prev.edges.filter((e) => e.id !== edgeId),
    }));
  }, []);

  const updateEdgeWeight = useCallback((edgeId: string, weight: number) => {
    if (!Number.isFinite(weight)) return;
    setGraph((prev) => ({
      ...prev,
      edges: prev.edges.map((e) => (e.id === edgeId ? { ...e, weight } : e)),
    }));
  }, []);

  const setDirected = useCallback((directed: boolean) => {
    setGraph((prev) => {
      if (prev.directed === directed) return prev;
      if (!directed) {
        // Deduplicate reverse pairs when converting directed -> undirected
        const seen = new Set<string>();
        const deduped = prev.edges.filter((e) => {
          const key =
            e.source < e.target
              ? `${e.source}--${e.target}`
              : `${e.target}--${e.source}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        return { ...prev, directed, edges: deduped };
      }
      return { ...prev, directed };
    });
  }, []);

  const setWeighted = useCallback((weighted: boolean) => {
    setGraph((prev) => ({ ...prev, weighted }));
  }, []);

  const loadPreset = useCallback((presetId: string) => {
    const preset = GRAPH_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setGraph(cloneGraph(preset));
  }, []);

  const resetToDefault = useCallback(() => {
    setGraph(cloneGraph(DEFAULT_GRAPH));
  }, []);

  const clearGraph = useCallback(() => {
    setGraph((prev) => ({
      ...prev,
      name: 'Blank Graph Workspace',
      description: 'Start adding vertices and edges in Graph Playground.',
      nodes: [],
      edges: [],
    }));
  }, []);

  const applyLayout = useCallback((mode: 'circle' | 'grid' | 'spread') => {
    setGraph((prev) => {
      const n = prev.nodes.length;
      if (n === 0) return prev;
      const cx = 390;
      const cy = 220;

      const nextNodes = prev.nodes.map((node, i) => {
        if (mode === 'circle') {
          const angle = (2 * Math.PI * i) / n - Math.PI / 2;
          const r = Math.max(120, Math.min(200, n * 24));
          return {
            ...node,
            x: Math.round(cx + Math.cos(angle) * r * 1.2),
            y: Math.round(cy + Math.sin(angle) * r * 0.85),
          };
        }
        if (mode === 'grid') {
          const cols = Math.max(2, Math.ceil(Math.sqrt(n)));
          const row = Math.floor(i / cols);
          const col = i % cols;
          return {
            ...node,
            x: Math.round(160 + col * 165),
            y: Math.round(115 + row * 145),
          };
        }
        // 'spread': deterministic layered ellipse
        const ring = i % 2 === 0 ? 1 : 0.56;
        const angle = (2 * Math.PI * i) / n;
        return {
          ...node,
          x: Math.round(cx + Math.cos(angle) * 230 * ring),
          y: Math.round(cy + Math.sin(angle) * 145 * ring),
        };
      });

      return { ...prev, nodes: nextNodes };
    });
  }, []);

  return (
    <GraphContext.Provider
      value={{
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
      }}
    >
      {children}
    </GraphContext.Provider>
  );
};

export function useGraph(): GraphContextValue {
  const ctx = useContext(GraphContext);
  if (!ctx) throw new Error('useGraph must be used within GraphProvider');
  return ctx;
}
