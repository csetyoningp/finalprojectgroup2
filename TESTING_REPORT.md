# Testing & Quality Assurance Report — Group 2 Discrete Mathematics

**Project:** Graph Neural Network — Interactive Learning Platform  
**Test Environment:** Ubuntu Linux · Node.js `v26.13.0` · Vitest `v3.2.7` · TypeScript `v5.8.3` · Vite `v6.4.6` · Headless Google Chrome `156.0.8078.47` (CDP)

---

## 1. Executive Summary

| Verification Suite | Executed Command / Method | Result | Pass Rate |
| :--- | :--- | :--- | :--- |
| **TypeScript Strict Typecheck** | `npm run typecheck` (`tsc --noEmit`) | **PASS** (0 errors) | 100% |
| **Mathematical Unit Tests** | `npm test` (`vitest run`) | **PASS** (14 / 14 tests) | 100% |
| **Production Build & Bundling** | `npm run build` (`tsc --noEmit && vite build`) | **PASS** (0 warnings, 2.33s) | 100% |
| **Live Browser E2E & Visual QA** | Headless Chrome CDP against `vite preview` | **PASS** (22 / 22 checks) | 100% |
| **Console / Exception / Asset Audit** | CDP `Runtime` & `Network` listeners | **PASS** (0 errors, 0 404s) | 100% |

---

## 2. Mathematical Unit Test Suite (`npm test`)

All 14 hand-verifiable mathematical test cases in `src/math/__tests__/` were executed and passed:

### A. `src/math/__tests__/graphTheory.test.ts` (5 / 5 Passed)
1. **Undirected Degrees & Handshaking Lemma:** Triangle + tail (`|V|=4, |E|=4`) verified exact degrees `[A:2, B:2, C:3, D:1]`, `∑deg(v) = 8 = 2|E|`, connected = `true`, cyclic = `true`, complete = `false`, bipartite = `false`, and exact degree histogram bins.
2. **Weighted Symmetric Adjacency & Undirected Incidence Matrix:** 3-vertex weighted path `(V1—5—V2—3—V3)` verified exact symmetric adjacency `[[0,5,0],[5,0,3],[0,3,0]]`, incidence `[[1,0],[1,1],[0,1]]`, acyclic = `true`, bipartite = `true`.
3. **Directed Degrees, Asymmetric Adjacency & Signed Incidence Matrix:** Directed DAG verified exact `inDegree`/`outDegree`, asymmetric adjacency `[[0,4,9],[0,0,7],[0,0,0]]`, signed `-1/+1` incidence matrix `[[−1,0,−1],[1,−1,0],[0,1,1]]`, and 3 Kosaraju SCCs.
4. **Complete Graph $K_5$ & Disconnected Components Presets:** Verified $K_5$ (`|V|=5, |E|=10`, `density=1`, `isComplete=true`, `4-regular`) and Disconnected preset (`2 components`, `isConnected=false`, cross-component path = `false`, intra-component path = `true`).
5. **Directed Cycle Witness Detection:** Verified `Directed Cyclic Flow` preset detects a valid closed directed cycle (`cycleNodes[0] === cycleNodes[last]`).

### B. `src/math/__tests__/algorithms.test.ts` (5 / 5 Passed)
1. **BFS Level-Order Traversal:** Verified exact traversal order `['a','b','c','d','e']` and minimum-hop shortest path `['a','c','e']` (2 hops).
2. **DFS Deterministic Stack Traversal:** Verified exact depth-first order `['a','b','d','e','c']` and path `['a','b','d','e']`.
3. **Dijkstra Optimal Shortest Path:** Verified on *Weighted Shortest-Path Network* preset that Dijkstra finds `S → U → V → X → W → T` with exact distances `{S:0, U:2, V:4, X:5, W:7, T:8}` and optimal total cost `8` (avoiding the direct weight-`15` edge).
4. **Dijkstra Negative-Weight Precondition Guard:** Verified inserting an edge with weight `-3` cleanly returns `valid: false` with a clear non-negative weight error message.
5. **Directed Edge Respect:** Verified BFS and Dijkstra strictly honor directed arrows (unreachable in reverse direction).

### C. `src/math/__tests__/gnn.test.ts` (4 / 4 Passed)
1. **Normalized GCN Matrix Construction:** On 2-node unweighted pair, verified $\tilde{A} = [[1,1],[1,1]]$, $\tilde{D} = [2,2]$, and $\tilde{D}^{-1/2}\tilde{A}\tilde{D}^{-1/2} = [[0.5,0.5],[0.5,0.5]]$.
2. **Exact Mean, Sum, Max & GCN Aggregation Values:** On $h_A=[1.0, 0.2, 0.0], h_B=[0.0, 0.6, 0.8]$, verified exact aggregated vectors:
   - Mean / GCN: `[0.5, 0.4, 0.4]`
   - Sum: `[1.0, 0.8, 0.8]`
   - Max: `[1.0, 0.6, 0.8]`
3. **Valid Softmax Probabilities & Community Separation:** Verified on *Two-Community Bridge* preset that all 8 nodes yield probabilities summing to `1.00`, with community-1 vertex `c1` classifying as *Community Alpha* and community-2 vertex `c7` classifying as *Community Gamma*.
4. **Numerical Softmax Stability:** Verified `softmax([1000, 1000, 1000])` produces `[0.33333, 0.33333, 0.33333]` with no `NaN`/`Infinity` overflow.

---

## 3. Live Headless Chrome E2E Verification (22 / 22 Passed)

Executed against the built production preview server (`http://127.0.0.1:4173`) at desktop (`1440×960`) and mobile (`390×844`) viewports:

| # | Verification Check | Status |
| :--- | :--- | :--- |
| 1 | Home page loads Group 2 branding & GNN title | **PASS** |
| 2 | Home page displays all 3 team members | **PASS** |
| 3 | Playground loads default graph (`\|V\| = 6`, `\|E\| = 8`) | **PASS** |
| 4 | Playground node creation (`Z1`) increments `\|V\|` to `7` | **PASS** |
| 5 | Playground edge creation (`A—Z1`) increments `\|E\|` to `9` | **PASS** |
| 6 | Playground edge deletion restores `\|E\|` to `8` | **PASS** |
| 7 | Playground node deletion (with ConfirmModal) restores `\|V\|` to `6` | **PASS** |
| 8 | Explorer renders Degrees, Adjacency, Incidence & Handshaking Lemma (`16 = 2\|E\|`) | **PASS** |
| 9 | GNN Simulator renders GCN formula & Message Passing Inspector | **PASS** |
| 10 | GNN Simulator updates live for `MEAN` aggregation | **PASS** |
| 11 | GNN Simulator updates live for `SUM` aggregation | **PASS** |
| 12 | GNN Simulator updates live for `MAX` aggregation | **PASS** |
| 13 | Algorithms Dijkstra computes optimal `Cost: 8` on Weighted Routing demo | **PASS** |
| 14 | Algorithms BFS runs and completes cleanly | **PASS** |
| 15 | Algorithms DFS runs and completes cleanly | **PASS** |
| 16 | Team Profile displays exact Student IDs (`021202600020`, `021202600044`, `021202600024`) & identity colors (`#F2AEBC`, `#A9C9F0`, `#C62845`) | **PASS** |
| 17 | About Page renders verifiable academic references (Kipf & Welling 2017, Rosen 2019, etc.) | **PASS** |
| 18 | Mobile layout (`390×844`) renders with zero horizontal overflow | **PASS** |
| 19 | Mobile navigation drawer opens cleanly | **PASS** |
| 20 | Zero browser console errors across all 7 pages | **PASS** |
| 21 | Zero uncaught JavaScript runtime exceptions | **PASS** |
| 22 | Zero broken assets / HTTP 4xx–5xx responses | **PASS** |

---

## 4. Defects Found & Resolved During QA

1. **TypeScript `ImportMeta.glob` Type Definition:** Initial `tsc --noEmit` reported missing Vite client types in `TeamPage.tsx`. Resolved by adding `src/vite-env.d.ts` (`/// <reference types="vite/client" />`).
2. **Missing `favicon.ico` 404 in Headless Chrome:** Initial browser network audit detected `404 /favicon.ico`. Resolved by adding both `public/favicon.svg` and a valid 16×16 Burgundy `public/favicon.ico`, bringing failed network requests to `0`.
3. **JetBrains Mono Ligature Spacing on `|V|=6`:** Visual screenshot review noticed `|=` ligature visually merging in badge pills. Added clean mathematical spacing (`|V| = 6 · |E| = 8`) in `GraphCanvas.tsx` and `Layout.tsx`.
4. **Bundle Chunk Size Optimization:** Initial Vite build emitted a >500 kB single-chunk notice. Added `manualChunks` splitting (`cytoscape`, `recharts`, `icons`) in `vite.config.ts`, producing clean parallel chunks with zero warnings.

---

## 5. Production Build Metrics

- `dist/index.html` — `1.21 kB` (`0.62 kB` gzip)
- `dist/assets/index-*.css` — `44.38 kB` (`7.90 kB` gzip)
- `dist/assets/icons-*.js` — `28.30 kB` (`7.60 kB` gzip)
- `dist/assets/index-*.js` — `367.34 kB` (`105.38 kB` gzip)
- `dist/assets/recharts-*.js` — `412.56 kB` (`112.78 kB` gzip)
- `dist/assets/cytoscape-*.js` — `451.17 kB` (`144.50 kB` gzip)
