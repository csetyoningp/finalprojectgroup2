import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BrainCircuit,
  Compass,
  GitBranch,
  Map as MapIcon,
  Network,
  Sigma,
  Sparkles,
  Users,
} from 'lucide-react';
import { PageId } from '../types/graph';
import { useGraph } from '../context/GraphContext';
import { GraphCanvas } from '../components/GraphCanvas';
import { TEAM_MEMBERS } from '../data/team';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { graph } = useGraph();
  const [heroSelectedId, setHeroSelectedId] = useState<string | null>(
    graph.nodes[2]?.id ?? graph.nodes[0]?.id ?? null,
  );

  const activeNodeId = useMemo(() => {
    if (heroSelectedId && graph.nodes.some((n) => n.id === heroSelectedId)) {
      return heroSelectedId;
    }
    return graph.nodes[0]?.id ?? null;
  }, [graph.nodes, heroSelectedId]);

  const { neighborIds, activeEdgeIds, neighborLabels, activeLabel } =
    useMemo(() => {
      if (!activeNodeId) {
        return {
          neighborIds: [] as string[],
          activeEdgeIds: [] as string[],
          neighborLabels: [] as string[],
          activeLabel: '',
        };
      }
      const labelMap = new Map(graph.nodes.map((n) => [n.id, n.label]));
      const nSet = new Set<string>();
      const eIds: string[] = [];

      for (const e of graph.edges) {
        if (graph.directed) {
          if (e.target === activeNodeId && e.source !== activeNodeId) {
            nSet.add(e.source);
            eIds.push(e.id);
          }
        } else {
          if (e.source === activeNodeId && e.target !== activeNodeId) {
            nSet.add(e.target);
            eIds.push(e.id);
          } else if (e.target === activeNodeId && e.source !== activeNodeId) {
            nSet.add(e.source);
            eIds.push(e.id);
          }
        }
      }

      const ids = Array.from(nSet);
      return {
        neighborIds: ids,
        activeEdgeIds: eIds,
        neighborLabels: ids.map((id) => labelMap.get(id) ?? id),
        activeLabel: labelMap.get(activeNodeId) ?? activeNodeId,
      };
    }, [activeNodeId, graph]);

  const features: {
    page: PageId;
    title: string;
    badge: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      page: 'playground',
      title: 'Graph Playground',
      badge: 'Interactive Editor',
      desc: 'Create, drag, label, and wire vertices with directed/undirected and weighted/unweighted controls backed by Cytoscape.js.',
      icon: Network,
    },
    {
      page: 'explorer',
      title: 'Graph Theory Explorer',
      badge: 'Exact Mathematics',
      desc: 'Live vertex degrees, Handshaking Lemma verification, Adjacency & Incidence matrices, connectedness, cycles, and Kₙ tests.',
      icon: Sigma,
    },
    {
      page: 'gnn',
      title: 'GNN Simulator',
      badge: 'Core Feature',
      desc: 'Step-by-step message passing, Mean/Sum/Max & Normalized GCN aggregation, layer embeddings, and Softmax classification.',
      icon: BrainCircuit,
    },
    {
      page: 'algorithms',
      title: 'Graph Algorithms',
      badge: 'Animated Trace',
      desc: 'Play, pause, and step through BFS, DFS, and Dijkstra’s shortest path with live queue/stack/distance inspection.',
      icon: GitBranch,
    },
    {
      page: 'map',
      title: 'Java Route Map',
      badge: 'Interactive Map',
      desc: 'Plan shortest and alternative driving routes across 68 Java Island cities on OpenStreetMap with OSRM and Dijkstra highway graphs.',
      icon: MapIcon,
    },
  ];

  return (
    <div className="space-y-10 pb-8">
      {/* Hero Section */}
      <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#F2AEBC]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#5A86CB]/18 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-8 xl:grid-cols-12">
          {/* Left Copy */}
          <div className="space-y-5 xl:col-span-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#6C0820]/15 bg-[#F2DCDB]/70 px-3.5 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#6C0820]" />
              <span className="text-xs font-bold tracking-[0.14em] text-[#6C0820] uppercase">
                Group 2 · Discrete Mathematics
              </span>
            </div>

            <h1 className="text-3xl leading-[1.12] font-extrabold tracking-tight text-[#1F1720] sm:text-4xl lg:text-[2.75rem]">
              Graph Neural Network{' '}
              <span className="font-serif font-normal italic text-[#6C0820]">
                Interactive Learning Platform
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#4C3E48] sm:text-base">
              Bridge classical <strong className="text-[#3D5D91]">Discrete Mathematics</strong>{' '}
              with modern <strong className="text-[#6C0820]">Graph Neural Networks</strong>.
              Construct custom graphs, inspect live adjacency and incidence matrices, trace
              BFS/DFS/Dijkstra step-by-step, and watch neighborhood message passing evolve
              node embeddings in real time.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('playground')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6C0820] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#6C0820]/20 transition hover:-translate-y-0.5 hover:bg-[#4E0517]"
              >
                Open Graph Playground
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('gnn')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#3D5D91]/25 bg-white px-5 py-3 text-sm font-bold text-[#3D5D91] transition hover:-translate-y-0.5 hover:border-[#3D5D91] hover:bg-[#F2DCDB]/35"
              >
                <BrainCircuit className="h-4 w-4" />
                Launch GNN Simulator
              </button>
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#6C0820]/20 bg-[#FAF2F2] px-5 py-3 text-sm font-bold text-[#6C0820] transition hover:-translate-y-0.5 hover:border-[#6C0820] hover:bg-[#F2DCDB]/70"
              >
                <MapIcon className="h-4 w-4" />
                Java Route Map
              </button>
            </div>

            {/* Key Stats Strip */}
            <div className="grid grid-cols-3 gap-3 pt-3">
              <div className="rounded-2xl border border-[#6C0820]/10 bg-[#FAF2F2]/80 px-3.5 py-3">
                <p className="font-mono text-lg font-extrabold text-[#6C0820]">6</p>
                <p className="text-[11px] font-medium text-[#5B4B56]">
                  Sample Graphs
                </p>
              </div>
              <div className="rounded-2xl border border-[#3D5D91]/15 bg-white/90 px-3.5 py-3">
                <p className="font-mono text-lg font-extrabold text-[#3D5D91]">4</p>
                <p className="text-[11px] font-medium text-[#5B4B56]">
                  GNN Aggregators
                </p>
              </div>
              <div className="rounded-2xl border border-[#5A86CB]/20 bg-white/90 px-3.5 py-3">
                <p className="font-mono text-lg font-extrabold text-[#5A86CB]">3</p>
                <p className="text-[11px] font-medium text-[#5B4B56]">
                  Live Algorithms
                </p>
              </div>
            </div>
          </div>

          {/* Right Live Interactive Graph Illustration */}
          <div className="space-y-3 xl:col-span-6">
            <GraphCanvas
              graph={graph}
              heightClass="h-[340px] sm:h-[380px]"
              interactiveMode="select"
              draggable={true}
              activeNodeId={activeNodeId}
              neighborNodeIds={neighborIds}
              activeEdgeIds={activeEdgeIds}
              onNodeClick={(id) => setHeroSelectedId(id)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#6C0820]/12 bg-[#FAF2F2]/90 px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-[#4C3E48]">
                <Compass className="h-4 w-4 text-[#6C0820]" />
                <span>
                  Click any vertex above to preview its{' '}
                  <strong className="text-[#6C0820]">1-hop message neighborhood</strong>
                </span>
              </div>
              {activeNodeId && (
                <span className="font-mono font-semibold text-[#3D5D91]">
                  N({activeLabel}) ={' '}
                  {neighborLabels.length > 0
                    ? `{${neighborLabels.join(', ')}}`
                    : '∅'}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Graph Theory & GNN Conceptual Bridge */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3D5D91]/12 text-[#3D5D91]">
              <Sigma className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#3D5D91] uppercase">
                Mathematical Foundation
              </p>
              <h2 className="text-lg font-bold text-[#1F1720]">
                What is Graph Theory?
              </h2>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#4C3E48]">
            In Discrete Mathematics, a graph <code className="rounded bg-[#F2DCDB]/70 px-1.5 py-0.5 font-mono text-xs text-[#6C0820]">G = (V, E)</code>{' '}
            models discrete objects as <strong>vertices</strong> <code className="font-mono text-xs">V</code> and pairwise
            relationships as <strong>edges</strong> <code className="font-mono text-xs">E</code>. Matrices such as the
            Adjacency Matrix <code className="font-mono text-xs">A</code> and Incidence Matrix <code className="font-mono text-xs">B</code>{' '}
            translate topology into linear algebra so algorithms can measure degrees,
            connectivity, cycles, and optimal shortest paths.
          </p>
        </div>

        <div className="glass-misty rounded-2xl p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6C0820]/12 text-[#6C0820]">
              <BrainCircuit className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#6C0820] uppercase">
                Deep Learning on Graphs
              </p>
              <h2 className="text-lg font-bold text-[#1F1720]">
                What is a Graph Neural Network?
              </h2>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#4C3E48]">
            A <strong>Graph Neural Network (GNN)</strong> extends neural networks directly
            onto graph structures through <em>iterative message passing</em>. Each vertex
            aggregates feature vectors from its neighbors and updates its own embedding:
          </p>
          <div className="math-formula mt-3 overflow-x-auto rounded-xl px-3.5 py-2.5 text-center text-xs font-semibold text-[#6C0820] sm:text-sm">
            H<sup>(l+1)</sup> = σ( D̃<sup>−1/2</sup> Ã D̃<sup>−1/2</sup> H<sup>(l)</sup> W<sup>(l)</sup> )
          </div>
        </div>
      </section>

      {/* Feature Overview Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-[#6C0820] uppercase">
              Interactive Modules
            </p>
            <h2 className="text-2xl font-extrabold text-[#1F1720]">
              Explore Every Stage of Graph Computation
            </h2>
          </div>
          <p className="text-xs font-medium text-[#5B4B56]">
            Edits made in Graph Playground automatically synchronize across all modules.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <button
                key={f.page}
                type="button"
                onClick={() => onNavigate(f.page)}
                className="glass-panel group flex flex-col justify-between rounded-2xl p-5 text-left transition-all hover:-translate-y-1 hover:border-[#6C0820]/30 hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2DCDB]/70 text-[#6C0820] transition-colors group-hover:bg-[#6C0820] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-[#5A86CB]/12 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#3D5D91] uppercase">
                      {f.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#1F1720] group-hover:text-[#6C0820]">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#544650]">
                    {f.desc}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#3D5D91] group-hover:text-[#6C0820]">
                  Open module
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Group 2 Team Introduction */}
      <section className="glass-panel rounded-3xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-[#6C0820]" />
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#6C0820] uppercase">
                Project Authors
              </p>
              <h2 className="text-xl font-extrabold text-[#1F1720]">
                Group 2 — Discrete Mathematics
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('team')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#6C0820]/20 bg-[#FAF2F2] px-4 py-2 text-xs font-bold text-[#6C0820] transition hover:bg-[#6C0820] hover:text-white"
          >
            View Full Team Profiles
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.id}
              className="relative overflow-hidden rounded-2xl border border-[#6C0820]/10 bg-white p-4 shadow-xs transition hover:shadow-md"
            >
              <div
                className="absolute top-0 right-0 left-0 h-1.5"
                style={{ backgroundColor: member.colorHex }}
              />
              <div className="flex items-center gap-3.5 pt-1">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold shadow-xs"
                  style={{
                    backgroundColor: member.colorHex,
                    color: member.textOnAccent,
                  }}
                >
                  {member.initials}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-[#1F1720]">
                    {member.name}
                  </h3>
                  <p className="font-mono text-xs font-medium text-[#3D5D91]">
                    ID: {member.studentId}
                  </p>
                  <span
                    className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold"
                    style={{
                      backgroundColor: `${member.colorHex}33`,
                      color:
                        member.colorHex === '#C62845'
                          ? '#C62845'
                          : member.textOnAccent,
                    }}
                  >
                    {member.colorName} Accent
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
