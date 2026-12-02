# Mathematical Foundations — Group 2 Discrete Mathematics

This document formalizes every discrete mathematics definition, graph algorithm, and Graph Neural Network equation implemented in `src/math/`.

---

## 1. Formal Graph Definition

A graph is an ordered pair $G = (V, E)$, where:
- $V = \{v_1, v_2, \dots, v_n\}$ is a finite set of **vertices** ($|V| = n$).
- $E = \{e_1, e_2, \dots, e_m\}$ is a finite set of **edges** ($|E| = m$).
  - For an **undirected graph**, each edge is an unordered pair $\{u, v\}$.
  - For a **directed graph (digraph)**, each edge is an ordered pair $(u, v)$ directed from source $u$ (tail) to target $v$ (head).
  - For a **weighted graph**, a weight function $w: E \to \mathbb{R}$ assigns a numerical weight $w(e)$ to every edge.

---

## 2. Vertex Degree & The Handshaking Lemma

### Undirected Graphs
The degree $\deg(v)$ is the number of edges incident to vertex $v$, with each self-loop contributing $2$.

$$\sum_{v \in V} \deg(v) = 2|E|$$

### Directed Graphs
Each vertex $v$ has:
- **In-degree** $\deg^-(v)$: number of edges with $v$ as target head.
- **Out-degree** $\deg^+(v)$: number of edges with $v$ as source tail.
- **Total degree** $\deg(v) = \deg^-(v) + \deg^+(v)$.

$$\sum_{v \in V} \deg^-(v) = \sum_{v \in V} \deg^+(v) = |E| \quad \Longrightarrow \quad \sum_{v \in V} \deg(v) = 2|E|$$

---

## 3. Matrix Representations

### Adjacency Matrix $A \in \mathbb{R}^{n \times n}$
For unweighted graphs:

$$A_{ij} = \begin{cases} 1 & \text{if } (v_i, v_j) \in E \\ 0 & \text{otherwise} \end{cases}$$

For weighted graphs, $A_{ij} = w(v_i, v_j)$ when the edge exists and $0$ otherwise. For undirected graphs, $A$ is always symmetric ($A = A^\top$).

### Incidence Matrix $B \in \mathbb{Z}^{n \times m}$
Represents vertex–edge incidence relationships:

- **Undirected convention:**
  $$B_{ij} = \begin{cases} 1 & \text{if vertex } v_i \text{ is an endpoint of edge } e_j \\ 2 & \text{if } e_j \text{ is a self-loop at } v_i \\ 0 & \text{otherwise} \end{cases}$$
  Every column of an undirected incidence matrix sums to $2$.

- **Directed convention:**
  $$B_{ij} = \begin{cases} -1 & \text{if } v_i \text{ is the outgoing tail (source) of } e_j \\ +1 & \text{if } v_i \text{ is the incoming head (target) of } e_j \\ 0 & \text{otherwise (including self-loops)} \end{cases}$$
  Every column of a directed incidence matrix sums to $0$.

---

## 4. Structural Graph Properties

- **Graph Density:**
  - Undirected simple graph: $\rho = \dfrac{|E|}{\binom{n}{2}} = \dfrac{2|E|}{n(n-1)}$
  - Directed simple graph: $\rho = \dfrac{|E|}{n(n-1)}$
- **Connectedness & Components:**
  - Undirected graphs are partitioned into maximal connected components via BFS.
  - Directed graphs are analyzed for both **weakly connected components** (ignoring edge directions) and **strongly connected components (SCCs)** using Kosaraju's two-pass DFS algorithm.
- **Cycle Detection:**
  - Undirected: DFS tracking parent edge IDs to detect back-edges and reconstruct an explicit witness cycle.
  - Directed: Three-color DFS (White/Gray/Black) identifying back-edges to active recursion-stack ancestors.
- **Complete Graph ($K_n$):** True if every pair of distinct vertices is connected ($|E| = \frac{n(n-1)}{2}$ undirected simple edges, or $n(n-1)$ directed edges).
- **Bipartite Check:** Verified via 2-coloring BFS on the underlying simple graph (a graph is bipartite iff it contains no odd-length cycles).

---

## 5. Graph Traversal & Shortest-Path Algorithms

| Algorithm | Data Structure | Weight Support | Time Complexity | Guarantee |
| :--- | :--- | :--- | :--- | :--- |
| **BFS** | FIFO Queue | Unweighted (hops) | $O(\|V\| + \|E\|)$ | Minimum-hop shortest path |
| **DFS** | LIFO Stack | Unweighted | $O(\|V\| + \|E\|)$ | Complete reachability & depth exploration |
| **Dijkstra** | Priority Queue | Non-negative ($w \ge 0$) | $O((\|V\|+\|E\|)\log \|V\|)$ heap / $O(\|V\|^2)$ array | Globally optimal minimum-weight path |

**Dijkstra Relaxation Step:** Whenever unsettled vertex $u$ with minimum tentative distance $d(u)$ is extracted, for each neighbor $v$ via edge $(u, v)$ with weight $w(u, v) \ge 0$:

$$d(v) \leftarrow \min\big(d(v),\; d(u) + w(u, v)\big)$$

If any edge has $w(u, v) < 0$, Dijkstra's greedy invariant fails; our engine explicitly detects negative weights and aborts with a clear mathematical explanation.

---

## 6. Graph Neural Network (GNN) Equations

Let $H^{(0)} \in \mathbb{R}^{n \times 3}$ be the initial node feature matrix where row $i$ is the 3D vector $h_i^{(0)} \in [0, 1]^3$.

### Self-Loop Augmentation & Normalization
To ensure every vertex incorporates its own features during message passing, we define:

$$\tilde{A} = A + I_n, \qquad \tilde{D}_{ii} = \sum_{j=1}^n \tilde{A}_{ij}$$

*(For directed graphs, messages travel from source $j$ to target $i$, so $\tilde{A}_{ij}$ holds the weight of incoming edge $j \to i$.)*

The symmetrically normalized message-passing matrix is:

$$\hat{A} = \tilde{D}^{-1/2} \tilde{A} \tilde{D}^{-1/2}, \qquad \hat{A}_{ij} = \frac{\tilde{A}_{ij}}{\sqrt{\tilde{D}_{ii}\,\tilde{D}_{jj}}}$$

### Layer-Wise Propagation Rule (Kipf & Welling, 2017)

$$H^{(l+1)} = \sigma\left(\tilde{D}^{-1/2} \tilde{A} \tilde{D}^{-1/2} H^{(l)} W^{(l)}\right), \qquad \sigma(x) = \max(0, x)$$

### Supported Educational Neighborhood Aggregators
Before multiplying by $W^{(l)}$ and applying $\text{ReLU}$, the simulator supports four aggregation rules over the self-inclusive neighborhood $\tilde{N}(i) = \{j \in V \mid \tilde{A}_{ij} > 0\}$:

1. **Normalized GCN:** $m_i^{(l)} = \sum_{j \in \tilde{N}(i)} \hat{A}_{ij}\, h_j^{(l)}$
2. **Mean Aggregation:** $m_i^{(l)} = \frac{1}{|\tilde{N}(i)|} \sum_{j \in \tilde{N}(i)} h_j^{(l)}$
3. **Sum Aggregation:** $m_i^{(l)} = \sum_{j \in \tilde{N}(i)} h_j^{(l)}$
4. **Max Pooling:** $m_{i,k}^{(l)} = \max_{j \in \tilde{N}(i)} h_{j,k}^{(l)}$ (element-wise)

### Node Classification Head (Softmax)
After two message-passing layers ($H^{(0)} \to H^{(1)} \to H^{(2)}$), class logits $z_i = h_i^{(2)} W_{\text{cls}} + b_{\text{cls}} \in \mathbb{R}^3$ are mapped to class probabilities:

$$P(y_i = c \mid G, H^{(0)}) = \frac{\exp(z_{i,c})}{\sum_{k=1}^3 \exp(z_{i,k})}, \qquad \sum_{c=1}^3 P(y_i = c) = 1$$

### Worked Verification Example (2-Node Unweighted Pair)
Consider $V = \{A, B\}$, one undirected edge $\{A, B\}$, $h_A^{(0)} = [1.0, 0.2, 0.0]$, $h_B^{(0)} = [0.0, 0.6, 0.8]$:
- $\tilde{A} = \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$, $\tilde{D} = \begin{bmatrix} 2 & 0 \\ 0 & 2 \end{bmatrix}$, $\hat{A} = \begin{bmatrix} 0.5 & 0.5 \\ 0.5 & 0.5 \end{bmatrix}$.
- **GCN / Mean Aggregated $A$:** $0.5[1.0, 0.2, 0.0] + 0.5[0.0, 0.6, 0.8] = [0.5, 0.4, 0.4]$.
- **Sum Aggregated $A$:** $[1.0, 0.2, 0.0] + [0.0, 0.6, 0.8] = [1.0, 0.8, 0.8]$.
- **Max Aggregated $A$:** $[\max(1.0,0.0), \max(0.2,0.6), \max(0.0,0.8)] = [1.0, 0.6, 0.8]$.

All four exact values are automatically verified in `src/math/__tests__/gnn.test.ts`.

---

## 7. Credible References

1. Rosen, K. H. (2019). *Discrete Mathematics and Its Applications* (8th ed.). McGraw-Hill Education.
2. Kipf, T. N., & Welling, M. (2017). *Semi-Supervised Classification with Graph Convolutional Networks*. ICLR 2017 (`arXiv:1609.02907`).
3. Hamilton, W. L., Ying, R., & Leskovec, J. (2017). *Inductive Representation Learning on Large Graphs (GraphSAGE)*. NeurIPS 2017 (`arXiv:1706.02216`).
4. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to Algorithms* (4th ed.). MIT Press.
5. Diestel, R. (2017). *Graph Theory* (5th ed.). Springer-Verlag (GTM 173).
6. Hamilton, W. L. (2020). *Graph Representation Learning*. Morgan & Claypool Publishers.
