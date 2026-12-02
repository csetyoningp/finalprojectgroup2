# User Guide — Group 2 Interactive GNN Platform

Welcome to the **Graph Neural Network — Interactive Learning Platform** built by **Group 2 — Discrete Mathematics**. This guide walks students and presenters through every module.

---

## 1. Navigation & Shared Graph Concept

Use the left navigation sidebar (or the top-right menu button on mobile/tablet) to switch among all 7 pages:
- **Home** — Overview and live 1-hop neighborhood preview
- **Graph Playground** — Build and edit graphs
- **Graph Theory Explorer** — Live degrees, matrices, and properties
- **GNN Simulator** — Message passing, aggregation, embeddings, and classification
- **Graph Algorithms** — Animated BFS, DFS, and Dijkstra
- **Team Profile** — Group 2 member profiles
- **About Project** — Foundations, architecture, and references

> **Key Tip:** Any edit you make in **Graph Playground** is automatically shared across **Graph Theory Explorer**, **GNN Simulator**, and **Graph Algorithms** (and saved in browser `localStorage`).

---

## 2. Using Graph Playground

1. **Select / Drag Mode:** Drag vertices to rearrange the layout; click a vertex or edge to open it in the **Selection Inspector**.
2. **Click to Add Node Mode:** Click anywhere on the dotted canvas to drop a new vertex at that exact coordinate, or use the **Add Vertex** form on the right.
3. **Connect Edge Mode:** Click a source vertex (it highlights with a dashed Burgundy ring), then click a target vertex to connect them—or use the **Connect Two Vertices** form.
4. **Edit Labels, Weights & GNN Features:** Select a vertex to rename it or adjust its 3D GNN input sliders (`Topic α`, `Bridge`, `Topic γ`). Select an edge to edit its numerical weight.
5. **Directed / Undirected & Weighted Toggles:** Switch between directed arrows and undirected lines, or toggle edge weight visibility at any time.
6. **Sample Presets & Layouts:** Load any of the 6 built-in presets or re-arrange vertices into **Circle**, **Grid**, or **Spread** layouts.
7. **Reset / Clear:** Both destructive actions prompt a confirmation modal before modifying your canvas.

---

## 3. Using Graph Theory Explorer

- **Live Graph Preview:** Shows every vertex's live degree (`deg:k` or `in:a out:b`). Clicking a vertex highlights its corresponding row in the Adjacency and Incidence matrices.
- **Section A (Degrees):** Inspect `deg(v)`, `in-degree`, `out-degree`, the Handshaking Lemma verification pill, and the interactive Degree Distribution bar chart.
- **Section B (Adjacency Matrix $A$):** Toggle between weighted entries and binary `0/1` entries when the graph is weighted. Hover over any cell to highlight its row and column.
- **Section C (Incidence Matrix $B$):** Inspect undirected `1`/`2` or directed `-1`/`+1` vertex-edge relationships.
- **Section D (Properties):** Review connectedness, components (plus Kosaraju SCCs on directed graphs), complete graph $K_n$ check, bipartiteness, cycle detection (click the Burgundy cycle pill to highlight the witness cycle!), and the interactive **Path Finder**.

---

## 4. Using the GNN Simulator

1. **Choose a Graph:** Use your edited Playground graph or click **Load Two-Community GNN Demo** to see clear community clustering.
2. **Step Through the 6 Stages:** Click **Step Play**, **Next**, or any stage tab (`0. Input H⁽⁰⁾` through `5. Predict`):
   - **Stage 1:** Highlights the active target vertex (Burgundy) and its incoming message neighbors (Silver Lake Blue) with dashed message-passing lines.
   - **Stage 2–4:** Inspect exact numerical incoming messages, normalization coefficients, aggregated vectors, pre-ReLU values, and Layer 1 / Layer 2 embeddings.
   - **Stage 5:** Color-codes all vertices by their predicted class and displays Softmax confidence percentages.
3. **Compare Aggregators:** Switch between **Normalized GCN**, **Mean**, **Sum**, and **Max Pooling** and observe the side-by-side comparison card.
4. **Inspect Underlying Matrices:** Use the matrix tabs at the bottom to inspect $\tilde{D}^{-1/2}\tilde{A}\tilde{D}^{-1/2}$, $\tilde{A} = A + I$, $W^{(0)}$, and $W^{(1)}$.

---

## 5. Using Graph Algorithms Studio

1. Choose **BFS**, **DFS**, or **Dijkstra**.
2. Select a **Start Vertex** and an optional **Target Vertex** (to highlight the final path).
3. Click **Animate** to watch the traversal unfold, or step manually with **Next / Previous** and adjust playback **Speed** (`Slow`, `Normal`, `Fast`).
4. Watch the live **FIFO Queue**, **LIFO Stack**, or **Priority Queue** and tentative distance table update at every step.
5. **Negative Weight Guard:** If you enter a negative weight in Graph Playground and run Dijkstra, the app clearly alerts you and provides a quick link back to Playground.

---

## 6. Inserting Original Team Portrait Photographs

By default, the **Team Profile** page renders polished monogram placeholders styled with each member's identity color (no broken images or stock placeholders). To display your original team photographs:

1. Prepare square (1:1) `.jpg` or `.png` photos (recommended ≥ 400×400 px).
2. Save them into `src/assets/team/` with these exact filenames:
   - `src/assets/team/citra.jpg` — Citra Ayu Setyoningputri (`021202600020`)
   - `src/assets/team/elfiandra.jpg` — Elfiandra Putra Permana (`021202600044`)
   - `src/assets/team/rachel.jpg` — Rachel Lucia Tabitha Silitonga (`021202600024`)
3. Restart `npm run dev` or rebuild with `npm run build`. Vite automatically bundles and renders the photographs.

---

## 7. Suggested 5-Minute Live Presentation Demo Flow

1. **Home (30s):** Introduce Group 2, click a vertex on the hero graph to demonstrate 1-hop neighborhoods, and present the GCN equation.
2. **Graph Playground (60s):** Add a new vertex, connect it with an edge, drag it, and show real-time feature sliders.
3. **Graph Theory Explorer (60s):** Show the newly updated Adjacency & Incidence matrices, Handshaking Lemma verification, and cycle highlight.
4. **Graph Algorithms (60s):** Click *Load Weighted Shortest-Path Demo* and animate Dijkstra discovering `S → U → V → X → W → T` (cost `8`) instead of the direct weight-`15` edge.
5. **GNN Simulator (90s):** Click *Load Two-Community GNN Demo*, step from `Stage 1` to `Stage 5`, switch between *Normalized GCN* and *Mean*, and show how embeddings cluster in the 2D scatter plot.
6. **Team Profile & About (30s):** Present Group 2 members and academic references.
