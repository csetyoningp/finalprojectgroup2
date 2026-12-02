# Graph Neural Network — Interactive Learning Platform

**Group 2 — Discrete Mathematics**  
An interactive, presentation-ready educational web platform bridging classical **Discrete Mathematics (Graph Theory)** with modern **Graph Neural Networks (GNNs)**.

---

## Team — Group 2

| Member | Student ID | Role | Identity Color |
| :--- | :--- | :--- | :--- |
| **Citra Ayu Setyoningputri** | `021202600020` | Discrete Mathematics & Graph Theory Lead | Pink (`#F2AEBC`) |
| **Elfiandra Putra Permana** | `021202600044` | GNN Architecture & Algorithms Engineer | Light Blue (`#A9C9F0`) |
| **Rachel Lucia Tabitha Silitonga** | `021202600024` | Interactive Visualization & UX Lead | Red (`#C62845`) |

---

## Platform Preview (Captured Live Screenshots)

### Home & Interactive Hero Graph
![Home Page](docs/screenshots/01_home.png)

### Interactive Graph Playground
![Graph Playground](docs/screenshots/02_playground.png)

### Graph Theory Explorer (Degrees, Matrices & Properties)
![Graph Theory Explorer](docs/screenshots/03_explorer.png)

### Graph Neural Network Simulator (Message Passing & Predictions)
![GNN Message Passing](docs/screenshots/04_gnn_message_passing.png)
![GNN Node Classification Predictions](docs/screenshots/05_gnn_predictions.png)

### Animated Graph Algorithms (Dijkstra's Shortest Path)
![Graph Algorithms Dijkstra](docs/screenshots/06_algorithms_dijkstra.png)

### Team Profile & Mobile Responsive View
![Team Profile](docs/screenshots/07_team.png)
![Mobile View](docs/screenshots/09_mobile_home.png)

---

## Key Features

1. **Home / Landing Page** — Group 2 Discrete Mathematics introduction, interactive live Cytoscape hero graph previewing 1-hop neighborhoods, conceptual Graph Theory → GNN bridge, and module shortcuts.
2. **Graph Playground** — Full direct-manipulation Cytoscape.js graph editor: click-to-add vertices, click-to-connect edges, drag-to-reposition, inline label/weight/3D-feature editing, directed/undirected and weighted/unweighted toggles, 6 curated presets, Circle/Grid/Spread layouts, and confirmed Reset/Clear actions.
3. **Graph Theory Explorer** — Real-time calculations synced directly with the active graph: vertex degrees (`deg`, `in-degree`, `out-degree`), Handshaking Lemma verification ($\sum \deg(v) = 2|E|$), degree distribution chart, dynamic Adjacency Matrix $A$, dynamic Incidence Matrix $B$ (undirected `1`/`2` and directed `-1`/`+1` conventions), connected & strongly connected components, interactive path finder, cycle detection with witness cycle, complete graph $K_n$, regularity, and bipartiteness tests.
4. **GNN Simulator (Core Feature)** — Transparent 2-layer educational forward-pass simulator featuring 6 step-by-step pipeline stages, active node & neighbor message highlighting, **Normalized GCN**, **Mean**, **Sum**, and **Max** aggregation, inspectable $H^{(0)} \to H^{(1)} \to H^{(2)}$ embeddings, 2D embedding scatter plot, matrix inspectors ($\tilde{A}$, $\tilde{D}^{-1/2}\tilde{A}\tilde{D}^{-1/2}$, $W^{(0)}$, $W^{(1)}$), and Softmax node classification with probability charts.
5. **Graph Algorithms Studio** — Animated **BFS**, **DFS**, and **Dijkstra's Shortest Path** (with non-negative weight validation), Play/Pause/Step/Speed controls, FIFO queue / LIFO stack / Priority Queue inspection, distance tables, resulting path highlight, and complexity notes.
6. **Team Profile** — Dedicated member profile cards styled with exact individual identity accents and automatic portrait photo loading from `src/assets/team/`.
7. **About Project** — Learning objectives, Discrete Mathematics → GNN conceptual mapping, architecture tiers, technology stack, and verifiable academic references.

---

## Core Mathematical Formula

The GNN Simulator implements the simplified Graph Convolutional Network propagation rule (Kipf & Welling, 2017):

$$H^{(l+1)} = \sigma\left(\tilde{D}^{-1/2} \tilde{A} \tilde{D}^{-1/2} H^{(l)} W^{(l)}\right)$$

where $\tilde{A} = A + I$ adds self-loops, $\tilde{D}_{ii} = \sum_j \tilde{A}_{ij}$ is the diagonal degree matrix, $H^{(l)}$ is the node feature matrix at layer $l$, $W^{(l)}$ is the layer transformation weight matrix, and $\sigma = \text{ReLU}$.

---

## Technology Stack

- **Frontend:** React 19 + TypeScript (strict mode)
- **Build & Bundler:** Vite 6
- **Styling:** Tailwind CSS v4 (custom Group 2 academic palette)
- **Graph Visualization:** Cytoscape.js 3
- **Charts & Analytics:** Recharts 2
- **Icons:** Lucide React
- **Testing:** Vitest (14 mathematical unit tests) + Headless Chromium CDP (22 E2E browser checks)

---

## Installation & Running Locally

### Prerequisites
- Node.js `>= 18` (verified on Node `v26.13.0` / npm `11.20.0`)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Local Development Server
```bash
npm run dev
```
Open the URL printed in your terminal (default: `http://localhost:5173`).

### 3. Run Automated Tests & Typechecks
```bash
npm run typecheck
npm test
```

### 4. Build & Preview Production Bundle
```bash
npm run build
npm run preview
```

---

## Adding Original Team Portrait Photographs

Place the original square portrait photographs into `src/assets/team/`:
- `src/assets/team/citra.jpg` — Citra Ayu Setyoningputri (`021202600020`)
- `src/assets/team/elfiandra.jpg` — Elfiandra Putra Permana (`021202600044`)
- `src/assets/team/rachel.jpg` — Rachel Lucia Tabitha Silitonga (`021202600024`)

Vite automatically bundles matching `.jpg`, `.jpeg`, `.png`, or `.webp` files without requiring any code edits.

---

## Deployment Readiness

The project builds into a purely static production bundle in `dist/` and includes `vercel.json` for single-command deployment on Vercel, Netlify, Cloudflare Pages, or GitHub Pages:
- **Build command:** `npm run build`
- **Output directory:** `dist`

---

## Documentation Suite

- [PROJECT_ANALYSIS.md](./PROJECT_ANALYSIS.md) — Reference inspection, workspace audit, stack justification & roadmap
- [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) — Component hierarchy, state synchronization & engine design
- [MATHEMATICAL_FOUNDATIONS.md](./MATHEMATICAL_FOUNDATIONS.md) — Formal discrete math definitions, GNN equations & worked examples
- [USER_GUIDE.md](./USER_GUIDE.md) — Walkthrough for students and live university presentation demos
- [TESTING_REPORT.md](./TESTING_REPORT.md) — Executed Vitest unit test & Chrome E2E verification results
