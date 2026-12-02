# Project Analysis — Group 2 Discrete Mathematics

**Project Title:** Graph Neural Network — Interactive Learning Platform  
**Group:** Group 2 — Discrete Mathematics  
**Team Members:**
- Citra Ayu Setyoningputri (`021202600020`) — Identity Accent: Pink (`#F2AEBC`)
- Elfiandra Putra Permana (`021202600044`) — Identity Accent: Light Blue (`#A9C9F0`)
- Rachel Lucia Tabitha Silitonga (`021202600024`) — Identity Accent: Red (`#C62845`)

---

## 1. Reference Application Analysis

**Reference URL:** `https://finalproject-re9catvyuj9yziuxul5fre.streamlit.app/`

### Inspection Findings & Documented Limitation
The reference URL was inspected via HTTP requests and headless Chromium (Google Chrome 156 via Chrome DevTools Protocol, observed across multiple sessions up to 30 seconds each):

1. **Confirmed Platform:** The reference is hosted on Streamlit Community Cloud (`Hosted with Streamlit`, attributed to `gunanjarahmadprasetyo-eng`) and wraps the app inside an embedded `iframe[title="streamlitApp"]` pointing to `/~/+/`.
2. **Agent API Status:** Querying `/~/+/_stcore/agent/openapi.json` returned HTTP 200 with `"x-streamlit-agent-api": "disabled"`.
3. **Inaccessibility Limitation:** Although the Streamlit Cloud shell loaded and transitioned its container state to `RUNNING`, the inner application remained indefinitely on a centered loading spinner and emitted HTTP 404 resource errors in headless Chrome. Because the internal screens, sidebar layout, and widgets did not finish rendering, its specific internal UI components and educational text could **not** be directly inspected.
4. **Action Taken:** In strict adherence to Phase 0 guidelines, no assumptions or fabricated descriptions of the reference app's unrendered screens are made. Instead, the platform is engineered directly from the comprehensive requirements for Group 2 — Discrete Mathematics, elevating interactivity and visual quality beyond standard Streamlit dashboard limitations.

---

## 2. Existing Workspace Audit

- **Workspace Path:** `/home/firza-ilmi/Downloads/streamlit_task`
- **Pre-existing Contents:** Empty directory (no source files, no `package.json`, no `requirements.txt`, no `.git` repository, and no uploaded portrait photographs).
- **Available Environment:**
  - Node.js `v26.13.0` / npm `11.20.0`
  - Python `3.14.4` (no `streamlit` package installed)
  - Google Chrome `156.0.8078.47` (available for automated headless E2E & visual QA)
- **Team Portrait Assets:** Since original portrait photographs are not present in the workspace, polished identity-colored geometric monogram placeholders are implemented with automatic image loading from `public/team/` (`citra.jpg`, `elfiandra.jpg`, `rachel.jpg`) and graceful fallback, documented in `USER_GUIDE.md` and `README.md`.

---

## 3. Technical Architecture Decision

### Stack Selection: React + TypeScript + Vite + Tailwind CSS + Cytoscape.js
Although the reference URL uses Streamlit, a modern **React + TypeScript** single-page application is the optimal stack for this project for five concrete reasons:

1. **True Direct-Manipulation Graph Canvas:** Cytoscape.js provides native 60fps dragging, node/edge selection, directed/undirected rendering, weighted labels, custom animations, and pan/zoom without Streamlit's full-script rerun latency or iframe bridge friction.
2. **Real-Time Synchronization:** A single centralized React Context (`GraphContext`) keeps Graph Playground edits immediately synchronized across Graph Theory Explorer (matrices, degrees, properties), GNN Simulator (message passing, embeddings, predictions), and Graph Algorithms (BFS, DFS, Dijkstra).
3. **Smooth Step-by-Step Animations:** Message transmission pulses in GNN Simulator and frontier/visited/path animations in BFS, DFS, and Dijkstra execute smoothly on the client with Play/Pause/Step/Speed controls.
4. **Premium Academic Visual Design:** Tailwind CSS enables exact palette control (`#6C0820`, `#F2AEBC`, `#F2DCDB`, `#5A86CB`, `#3D5D91`), subtle glassmorphism, crisp typography, and responsive desktop/tablet/mobile layouts without generic dashboard chrome.
5. **Mathematical Rigor & Automated Verification:** All graph theory calculations, matrix generators, traversal algorithms, and GNN tensor operations are isolated in pure, strongly typed TypeScript modules (`src/math/`) covered by automated Vitest unit tests with hand-verifiable test cases.

### Planned Technology Stack
- **Frontend Framework:** React 19 + TypeScript (strict mode)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS v4 + custom design tokens
- **Graph Visualization:** Cytoscape.js (`cytoscape`)
- **Charts & Data Visualization:** Recharts (`recharts`) for degree distributions, 2D embedding scatter plots, and softmax probability charts
- **Icons:** Lucide React (`lucide-react`)
- **Testing:** Vitest (mathematical unit tests) + Headless Chrome CDP (runtime, console, responsive, and visual QA)

---

## 4. Feature Requirements Breakdown

| Module | Core Capabilities |
| :--- | :--- |
| **1. Home / Landing** | Group 2 Discrete Mathematics branding, interactive live hero graph preview, Graph Theory & GNN conceptual intro, feature cards, team overview with identity accents, direct Playground CTA. |
| **2. Graph Playground** | Cytoscape.js editor: add/delete nodes, connect/delete edges, drag-to-reposition (coordinates persisted), edit labels & 3D node feature vectors, toggle directed/undirected & weighted/unweighted, highlight selection & neighborhood, 6 preset sample graphs, layout switcher, confirmed reset. |
| **3. Graph Theory Explorer** | Real-time vertex degrees (degree, in-degree, out-degree), Handshaking Lemma verification, degree distribution chart, dynamic Adjacency Matrix $A$, dynamic Incidence Matrix $B$ (undirected & directed conventions), graph properties ($|V|, |E|$, density, connectedness/weak/strong components, interactive path finder, cycle detection with witness cycle, complete graph $K_n$ test). |
| **4. GNN Simulator** | Uses live Playground graph or built-in GNN presets; interactive step-by-step Message Passing with neighbor highlighting; Mean, Sum, Max, and Normalized GCN ($\tilde{D}^{-1/2}\tilde{A}\tilde{D}^{-1/2}H^{(l)}W^{(l)}$) aggregation; inspectable $H^{(0)}, H^{(1)}, H^{(2)}$ embeddings & intermediate matrices; 2D embedding scatter plot; Softmax node classification with probability breakdown and transparent educational disclaimer. |
| **5. Graph Algorithms** | BFS (queue trace & levels), DFS (stack trace & discovery order), Dijkstra's shortest path (priority queue, distance relaxation, negative-weight guard & warning). Start/target node selector, animated playback (Play/Pause/Step/Speed/Reset), path highlight, time & space complexity notes. |
| **6. Team Profile** | Dedicated profile cards for Citra Ayu Setyoningputri (`021202600020`, `#F2AEBC`), Elfiandra Putra Permana (`021202600044`, `#A9C9F0`), and Rachel Lucia Tabitha Silitonga (`021202600024`, `#C62845`) with polished placeholders ready for original photos. |
| **7. About Project** | Project overview, learning objectives, Discrete Mathematics-to-GNN conceptual bridge, mathematical foundations, architecture diagram, technology stack, and verifiable academic references. |

---

## 5. Visual Design System

### Core Palette
- **Burgundy:** `#6C0820` (Primary academic authority, active states, primary CTAs, selected/active nodes)
- **Cherry Blossom Pink:** `#F2AEBC` (Soft highlights, decorative accents, subtle badges)
- **Misty Rose:** `#F2DCDB` (Warm academic tinted surface panels, secondary cards, canvas backdrop tint)
- **Silver Lake Blue:** `#5A86CB` (Interactive graph elements, neighbor highlights, secondary actions, data series)
- **Lapis Lazuli:** `#3D5D91` (Secondary headings, technical metadata, visited nodes, borders/accents)

### Typography & Surface Principles
- **Display & UI Sans:** `Plus Jakarta Sans` / `Inter`
- **Mathematical / Matrix Monospace:** `JetBrains Mono`
- **Surfaces:** Crisp white (`#FFFFFF`) and Misty Rose (`#F2DCDB` / `#FAF1F1`) with subtle frosted glassmorphism (`rgba(255,255,255,0.82)` + `backdrop-filter: blur(12px)`).
- **Layout:** Persistent responsive navigation shell (collapsible sidebar on desktop, top bar + drawer on mobile/tablet) keeping the interactive graph canvas prominent.

---

## 6. Implementation Roadmap

1. **Phase 0:** Reference inspection, workspace audit, `PROJECT_ANALYSIS.md` *(Complete)*
2. **Phase 1:** Scaffold Vite + React + TypeScript + Tailwind CSS project and design tokens
3. **Phase 2:** Build pure mathematical engine (`src/math/graphTheory.ts`, `src/math/algorithms.ts`, `src/math/gnn.ts`) + centralized `GraphContext` + sample presets
4. **Phase 3:** Build reusable `GraphCanvas` (Cytoscape.js) and shared UI primitives (modals, tooltips, math blocks, matrix tables)
5. **Phase 4:** Implement all 7 pages with full interactivity, responsive polish, empty/error states, and confirmations
6. **Phase 5:** Execute Vitest mathematical test suite, TypeScript typecheck, production build, and live headless Chrome verification across all 7 pages & mobile viewport
7. **Phase 6:** Author complete documentation suite (`README.md`, `SYSTEM_ARCHITECTURE.md`, `MATHEMATICAL_FOUNDATIONS.md`, `USER_GUIDE.md`, `TESTING_REPORT.md`) with real screenshots
