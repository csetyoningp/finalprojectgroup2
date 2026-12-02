import React from 'react';
import {
  BookOpen,
  BrainCircuit,
  Cpu,
  GraduationCap,
  Layers,
  Sigma,
  Target,
} from 'lucide-react';
import { PageId } from '../types/graph';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

const REFERENCES = [
  {
    citation:
      'Rosen, K. H. (2019). Discrete Mathematics and Its Applications (8th ed.). McGraw-Hill Education.',
    detail:
      'Foundational definitions of graphs, vertex degrees, Handshaking Lemma, adjacency and incidence matrices, paths, connectivity, and Dijkstra’s algorithm.',
    tag: 'Textbook · ISBN 978-1259676512',
  },
  {
    citation:
      'Kipf, T. N., & Welling, M. (2017). Semi-Supervised Classification with Graph Convolutional Networks. International Conference on Learning Representations (ICLR 2017).',
    detail:
      'Introduces the symmetric normalized layer-wise propagation rule H^(l+1) = σ(D̃^(-1/2) Ã D̃^(-1/2) H^(l) W^(l)) demonstrated in our GNN Simulator.',
    tag: 'ICLR 2017 · arXiv:1609.02907',
  },
  {
    citation:
      'Hamilton, W. L., Ying, R., & Leskovec, J. (2017). Inductive Representation Learning on Large Graphs (GraphSAGE). Advances in Neural Information Processing Systems (NeurIPS 2017).',
    detail:
      'Formalizes permutation-invariant neighborhood aggregators including Mean and Max pooling over local graph neighborhoods.',
    tag: 'NeurIPS 2017 · arXiv:1706.02216',
  },
  {
    citation:
      'Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). Introduction to Algorithms (4th ed.). MIT Press.',
    detail:
      'Standard algorithmic formulations and complexity proofs for Breadth-First Search (BFS), Depth-First Search (DFS), and Dijkstra’s shortest-path algorithm.',
    tag: 'CLRS · ISBN 978-0262046305',
  },
  {
    citation:
      'Diestel, R. (2017). Graph Theory (5th ed.). Springer-Verlag, Graduate Texts in Mathematics, Vol. 173.',
    detail:
      'Rigorous treatment of graph connectivity, components, cycles, bipartiteness, and complete graphs.',
    tag: 'Springer GTM 173',
  },
  {
    citation:
      'Hamilton, W. L. (2020). Graph Representation Learning. Synthesis Lectures on Artificial Intelligence and Machine Learning, Morgan & Claypool.',
    detail:
      'Comprehensive survey unifying discrete graph matrices, message-passing neural networks, and node classification tasks.',
    tag: 'Monograph · 2020',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#F2DCDB] px-3.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#6C0820] uppercase">
          <GraduationCap className="h-3.5 w-3.5" />
          Academic Documentation
        </div>
        <h1 className="mt-3 text-3xl font-extrabold text-[#1F1720] sm:text-4xl">
          About the Project
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#4C3E48]">
          The <strong>Graph Neural Network — Interactive Learning Platform</strong> was developed by{' '}
          <strong className="text-[#6C0820]">Group 2 — Discrete Mathematics</strong> to transform abstract graph-theoretic definitions into tangible, interactive visual experiments suitable for classroom learning and live university presentations.
        </p>
      </section>

      {/* Learning Objectives & Discrete Math -> GNN Bridge */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="glass-panel rounded-2xl p-6">
          <div className="flex items-center gap-2.5">
            <Target className="h-5 w-5 text-[#6C0820]" />
            <h2 className="text-lg font-extrabold text-[#1F1720]">
              Learning Objectives
            </h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#4C3E48]">
            <li>
              <strong className="text-[#6C0820]">1. Graph Modeling:</strong> Construct directed, undirected, weighted, and unweighted graphs directly on an interactive canvas.
            </li>
            <li>
              <strong className="text-[#6C0820]">2. Matrix Algebra Literacy:</strong> Observe how every vertex or edge change immediately alters Adjacency Matrices (A), Incidence Matrices (B), and Degree Matrices (D).
            </li>
            <li>
              <strong className="text-[#6C0820]">3. Algorithmic Intuition:</strong> Trace FIFO queues (BFS), LIFO stacks (DFS), and greedy distance relaxation (Dijkstra) step-by-step.
            </li>
            <li>
              <strong className="text-[#6C0820]">4. Neural Message Passing:</strong> Demystify how Graph Neural Networks aggregate neighborhood features into embeddings for node classification.
            </li>
          </ul>
        </section>

        <section className="glass-misty rounded-2xl p-6">
          <div className="flex items-center gap-2.5">
            <BrainCircuit className="h-5 w-5 text-[#3D5D91]" />
            <h2 className="text-lg font-extrabold text-[#1F1720]">
              Discrete Mathematics → Graph Neural Networks
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#4C3E48]">
            Graph Neural Networks are built directly on top of classical Discrete Mathematics structures:
          </p>
          <div className="mt-3.5 space-y-2 text-xs">
            {[
              ['Vertex & Edge Sets (V, E)', 'Define the relational domain and receptive field of every node.'],
              ['Adjacency Matrix A', 'Becomes the message-passing operator Ã = A + I that routes neighbor features.'],
              ['Vertex Degree deg(v)', 'Forms D̃⁻¹/² to symmetrically normalize neighbor signals and prevent hub dominance.'],
              ['k-Hop Paths', 'Stacking L GNN layers aggregates information across all paths of length up to L.'],
            ].map(([concept, role]) => (
              <div
                key={concept}
                className="rounded-xl border border-[#6C0820]/10 bg-white/90 px-3.5 py-2.5"
              >
                <p className="font-bold text-[#6C0820]">{concept}</p>
                <p className="mt-0.5 text-[#4C3E48]">{role}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Mathematical Foundations */}
      <section className="glass-panel rounded-2xl p-6">
        <div className="flex items-center gap-2.5">
          <Sigma className="h-5 w-5 text-[#6C0820]" />
          <h2 className="text-lg font-extrabold text-[#1F1720]">
            Mathematical Foundations Implemented
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#6C0820]/10 bg-[#FAF2F2]/70 p-4">
            <p className="text-xs font-bold text-[#6C0820] uppercase">
              Handshaking Lemma
            </p>
            <p className="math-formula mt-2 rounded-lg px-2.5 py-2 text-center text-xs font-bold text-[#6C0820]">
              ∑<sub>v ∈ V</sub> deg(v) = 2|E|
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#4C3E48]">
              Verified dynamically in Graph Theory Explorer for every undirected graph (and ∑deg⁻(v) = ∑deg⁺(v) = |E| for directed graphs).
            </p>
          </div>

          <div className="rounded-2xl border border-[#3D5D91]/15 bg-white p-4">
            <p className="text-xs font-bold text-[#3D5D91] uppercase">
              Dijkstra Relaxation
            </p>
            <p className="math-formula mt-2 rounded-lg px-2.5 py-2 text-center text-xs font-bold text-[#3D5D91]">
              d(v) ← min(d(v), d(u) + w(u,v))
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#4C3E48]">
              Valid for non-negative edge weights w(u,v) ≥ 0. Our engine checks this precondition before running and alerts the user if violated.
            </p>
          </div>

          <div className="rounded-2xl border border-[#6C0820]/15 bg-[#FAF2F2]/70 p-4">
            <p className="text-xs font-bold text-[#6C0820] uppercase">
              GCN Layer Propagation
            </p>
            <p className="math-formula mt-2 rounded-lg px-2.5 py-2 text-center text-xs font-bold text-[#6C0820]">
              H<sup>(l+1)</sup> = ReLU(D̃<sup>−½</sup>ÃD̃<sup>−½</sup>H<sup>(l)</sup>W<sup>(l)</sup>)
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#4C3E48]">
              Executed across 2 layers alongside Mean, Sum, and Max aggregators, ending in a Softmax classification head.
            </p>
          </div>
        </div>
      </section>

      {/* System Architecture & Technology Stack */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="glass-panel rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-[#3D5D91]" />
            <h2 className="text-lg font-extrabold text-[#1F1720]">
              System Architecture
            </h2>
          </div>

          <div className="mt-4 space-y-2.5 text-xs">
            {[
              {
                layer: 'Presentation & Visualization Layer',
                items: '7 Modular React Pages · Cytoscape.js Interactive Canvas · Recharts Analytics · Tailwind CSS Design System',
                accent: '#6C0820',
              },
              {
                layer: 'Centralized State Layer (GraphContext)',
                items: 'Single Source of Truth for Vertices, Edges, Coordinates, Features, Directed/Weighted Flags & LocalStorage Persistence',
                accent: '#5A86CB',
              },
              {
                layer: 'Pure Mathematical Engine (src/math/)',
                items: 'graphTheory.ts (Degrees, Matrices, Components, Cycles) · algorithms.ts (BFS, DFS, Dijkstra) · gnn.ts (2-Layer GCN + Softmax)',
                accent: '#3D5D91',
              },
              {
                layer: 'Verification & QA Layer',
                items: 'Vitest Mathematical Unit Tests · TypeScript Strict Typechecking · Headless Chromium E2E Checks',
                accent: '#C62845',
              },
            ].map((tier) => (
              <div
                key={tier.layer}
                className="rounded-xl border border-[#6C0820]/10 bg-white p-3.5"
                style={{ borderLeftWidth: '4px', borderLeftColor: tier.accent }}
              >
                <p className="font-bold text-[#1F1720]">{tier.layer}</p>
                <p className="mt-1 text-[#544650]">{tier.items}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-panel rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-[#6C0820]" />
            <h2 className="text-lg font-extrabold text-[#1F1720]">
              Technologies Used
            </h2>
          </div>

          <div className="mt-4 space-y-2.5 text-xs">
            {[
              ['React 19 + TypeScript', 'Type-safe component architecture & reactive state management'],
              ['Vite', 'Fast module bundling and static production deployment'],
              ['Tailwind CSS v4', 'Custom Group 2 academic color palette & responsive layouts'],
              ['Cytoscape.js', 'Interactive direct-manipulation graph visualization engine'],
              ['Recharts', 'Degree distribution, embedding scatter, and probability charts'],
              ['Vitest', 'Automated unit testing of all discrete math & GNN formulas'],
            ].map(([tech, desc]) => (
              <div
                key={tech}
                className="flex items-start justify-between gap-3 rounded-xl bg-[#FAF2F2]/80 px-3.5 py-2.5"
              >
                <span className="font-bold text-[#6C0820]">{tech}</span>
                <span className="text-right text-[#4C3E48]">{desc}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={() => onNavigate('playground')}
              className="flex-1 rounded-xl bg-[#6C0820] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#4E0517]"
            >
              Try Playground
            </button>
            <button
              type="button"
              onClick={() => onNavigate('gnn')}
              className="flex-1 rounded-xl border border-[#3D5D91]/25 bg-white px-3.5 py-2 text-xs font-bold text-[#3D5D91] hover:bg-[#FAF2F2]"
            >
              Try GNN Simulator
            </button>
          </div>
        </section>
      </div>

      {/* Credible Academic References */}
      <section className="glass-panel rounded-2xl p-6">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-[#6C0820]" />
          <h2 className="text-lg font-extrabold text-[#1F1720]">
            Academic References &amp; Learning Resources
          </h2>
        </div>

        <ol className="mt-4 space-y-3">
          {REFERENCES.map((ref, idx) => (
            <li
              key={ref.citation}
              className="rounded-xl border border-[#6C0820]/10 bg-white p-4 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="font-bold text-[#1F1720]">
                  [{idx + 1}] {ref.citation}
                </p>
                <span className="rounded-full bg-[#F2DCDB] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#6C0820]">
                  {ref.tag}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-[#544650]">
                {ref.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
