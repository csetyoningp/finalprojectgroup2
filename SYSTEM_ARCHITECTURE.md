# System Architecture — Group 2 Discrete Mathematics

**Project:** Graph Neural Network — Interactive Learning Platform

---

## 1. High-Level Architectural Overview

The application is engineered as a client-side **Single-Page Application (SPA)** with strict separation between **pure mathematical computation**, **centralized reactive state**, and **interactive visualization components**.

```
┌──────────────────────────────────────────────────────────────────────┐
│                     Presentation & Interactive UI                    │
│  HomePage · PlaygroundPage · ExplorerPage · GnnSimulatorPage         │
│  AlgorithmsPage · TeamPage · AboutPage                               │
├──────────────────────────────────────────────────────────────────────┤
│                     Shared Visualization & UI Kit                    │
│  GraphCanvas (Cytoscape.js) · MatrixTable · Recharts Charts          │
│  Layout Shell · ConfirmModal · Tooltip                               │
├──────────────────────────────────────────────────────────────────────┤
│                   Centralized Graph State Layer                      │
│  GraphContext (React Context + localStorage persistence)             │
│  Single source of truth for V, E, coordinates, weights & features    │
├──────────────────────────────────────────────────────────────────────┤
│                Pure Mathematical Engine (src/math/)                  │
│  graphTheory.ts        algorithms.ts              gnn.ts             │
│  - Vertex degrees      - BFS (FIFO trace)         - Ã, D̃, D̃⁻¹/²ÃD̃⁻¹/²│
│  - Adjacency matrix    - DFS (LIFO trace)         - GCN/Mean/Sum/Max │
│  - Incidence matrix    - Dijkstra + weight guard  - 2-Layer ReLU     │
│  - Components/SCC/Cyc  - Path reconstruction      - Softmax head     │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 2. Directory Structure

```text
├── index.html                        # Entry HTML with typography & SVG favicon
├── package.json                      # Scripts & lean dependency manifest
├── tsconfig.json                     # Strict TypeScript configuration
├── vite.config.ts                    # Vite bundler + vendor chunking + Vitest config
├── vercel.json                       # Static SPA deployment config
├── public/
│   ├── favicon.svg                   # Group 2 Burgundy/Pink graph emblem
│   └── favicon.ico                   # Legacy browser fallback icon
├── docs/
│   └── screenshots/                  # Verified live application screenshots
└── src/
    ├── main.tsx                      # React root mount
    ├── App.tsx                       # Hash-synchronized router & GraphProvider
    ├── index.css                     # Tailwind v4 theme tokens & glassmorphism styles
    ├── vite-env.d.ts                 # Vite client ambient types
    ├── assets/team/                  # Drop zone for original team portraits
    ├── types/graph.ts                # Core interfaces for Graph, Explorer, GNN, Algorithms
    ├── data/
    │   ├── presets.ts                # 6 mathematically curated sample graphs
    │   └── team.ts                   # Group 2 member profiles & identity colors
    ├── context/
    │   └── GraphContext.tsx          # Centralized CRUD, presets, layouts & persistence
    ├── math/
    │   ├── graphTheory.ts            # Degrees, matrices, connectivity, cycles, K_n, paths
    │   ├── algorithms.ts             # Step-by-step BFS, DFS, Dijkstra engines
    │   ├── gnn.ts                    # 2-Layer Educational GNN & Softmax classifier
    │   └── __tests__/                # Vitest unit test suites (14 test cases)
    ├── components/
    │   ├── Layout.tsx                # Desktop sidebar + mobile drawer + live graph status
    │   ├── GraphCanvas.tsx           # Reusable Cytoscape.js interactive canvas
    │   ├── MatrixTable.tsx           # Interactive row/col-highlighting matrix viewer
    │   ├── ConfirmModal.tsx          # Confirmation dialog for destructive actions
    │   └── Tooltip.tsx               # Accessible hover/focus explanation tooltip
    └── pages/
        ├── HomePage.tsx
        ├── PlaygroundPage.tsx
        ├── ExplorerPage.tsx
        ├── GnnSimulatorPage.tsx
        ├── AlgorithmsPage.tsx
        ├── TeamPage.tsx
        └── AboutPage.tsx
```

---

## 3. Centralized Data Model & Synchronization

All interactive modules share a single `GraphData` object managed in `src/context/GraphContext.tsx`:

```ts
export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  features: [number, number, number]; // H^(0) 3D node feature vector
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
```

### Synchronization Guarantees
- **Playground → Explorer:** Adding/deleting a node or toggling Directed/Weighted immediately recomputes vertex degrees, Adjacency Matrix $A$, Incidence Matrix $B$, connectedness, and cycle witnesses via React `useMemo`.
- **Playground → GNN Simulator:** Editing a node's 3D feature sliders or rewiring edges updates $\tilde{A}$, $\tilde{D}^{-1/2}\tilde{A}\tilde{D}^{-1/2}$, both GNN layers, the 2D scatter plot, and Softmax probabilities in real time.
- **Playground → Algorithms:** Changing edge weights or directionality automatically invalidates and regenerates BFS/DFS/Dijkstra step traces (including guarding against negative edge weights).
- **Directed → Undirected Conversion:** `setDirected(false)` automatically deduplicates opposite parallel edges `(u→v)` and `(v→u)` into a single undirected edge to keep simple-graph matrices mathematically consistent.

---

## 4. Cytoscape.js Integration Design

`src/components/GraphCanvas.tsx` encapsulates Cytoscape.js cleanly inside React:
1. Initializes a single `cytoscape.Core` instance per mount and destroys it cleanly on unmount.
2. Stores callback references in a mutable `useRef` so Cytoscape tap/drag listeners never go stale or force expensive re-mounts.
3. Updates graph elements atomically inside `cy.batch(() => ...)` and applies semantic CSS classes (`is-selected`, `is-active`, `is-neighbor`, `is-visited`, `is-frontier`, `is-path`, `is-active-edge`, `gnn-class-0/1/2`) driven declaratively by page state.
4. Persists dragged vertex coordinates (`dragfree`) back into `GraphContext` so user layouts remain intact across pages.

---

## 5. Build Optimization & Deployment

`vite.config.ts` splits third-party visualization libraries into independent cacheable chunks:
- `index.js` — React app & mathematical engine (~105 kB gzipped)
- `cytoscape.js` — Graph canvas renderer (~144 kB gzipped)
- `recharts.js` — Statistical & embedding charts (~113 kB gzipped)
- `icons.js` — Lucide vector icons (~7.6 kB gzipped)

Because all computations run locally in TypeScript inside the browser, the platform requires **no backend server**, exposes **zero API secrets**, and scales cleanly on any static CDN host.
