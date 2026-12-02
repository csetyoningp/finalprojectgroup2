import React, { useState } from 'react';
import {
  BookOpen,
  BrainCircuit,
  GitBranch,
  Home,
  Map as MapIcon,
  Menu,
  Network,
  Sigma,
  Users,
  X,
} from 'lucide-react';
import { PageId } from '../types/graph';
import { useGraph } from '../context/GraphContext';

interface LayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: PageId;
  label: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', shortDesc: 'Overview & Launch', icon: Home },
  {
    id: 'playground',
    label: 'Graph Playground',
    shortDesc: 'Interactive Editor',
    icon: Network,
  },
  {
    id: 'explorer',
    label: 'Graph Theory Explorer',
    shortDesc: 'Matrices & Properties',
    icon: Sigma,
  },
  {
    id: 'gnn',
    label: 'GNN Simulator',
    shortDesc: 'Message Passing & GCN',
    icon: BrainCircuit,
  },
  {
    id: 'algorithms',
    label: 'Graph Algorithms',
    shortDesc: 'BFS, DFS & Dijkstra',
    icon: GitBranch,
  },
  {
    id: 'map',
    label: 'Java Route Map',
    shortDesc: 'Interactive Pulau Jawa',
    icon: MapIcon,
  },
  { id: 'team', label: 'Team Profile', shortDesc: 'Group 2 Members', icon: Users },
  {
    id: 'about',
    label: 'About Project',
    shortDesc: 'Foundations & Sources',
    icon: BookOpen,
  },
];

export const Layout: React.FC<LayoutProps> = ({
  activePage,
  onNavigate,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { graph } = useGraph();

  const handleNav = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Desktop Academic Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-[#6C0820]/10 bg-white/85 backdrop-blur-xl lg:sticky lg:top-0 lg:flex lg:h-screen">
        {/* Brand Header */}
        <div className="border-b border-[#6C0820]/10 px-6 py-5">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="group flex w-full items-center gap-3 text-left"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6C0820] to-[#3D5D91] text-white shadow-md shadow-[#6C0820]/20 transition-transform group-hover:scale-105">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#6C0820] uppercase">
                Group 2
              </p>
              <h1 className="text-sm leading-tight font-extrabold text-[#1F1720]">
                Discrete Mathematics
              </h1>
              <p className="text-[11px] font-medium text-[#3D5D91]">
                GNN Learning Platform
              </p>
            </div>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3.5 py-4" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all ${
                  active
                    ? 'bg-[#6C0820] text-white shadow-md shadow-[#6C0820]/20'
                    : 'text-[#352A33] hover:bg-[#F2DCDB]/55 hover:text-[#6C0820]'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 transition-colors ${
                    active
                      ? 'text-[#F2AEBC]'
                      : 'text-[#3D5D91] group-hover:text-[#6C0820]'
                  }`}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{item.label}</p>
                  <p
                    className={`truncate text-[11px] ${
                      active ? 'text-[#F2DCDB]/90' : 'text-[#6A5A66]'
                    }`}
                  >
                    {item.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Active Graph Live Pill */}
        <div className="border-t border-[#6C0820]/10 p-4">
          <div className="rounded-xl border border-[#6C0820]/12 bg-[#FAF2F2] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-wider text-[#6C0820] uppercase">
                Active Shared Graph
              </span>
              <span className="h-2 w-2 rounded-full bg-[#5A86CB]" />
            </div>
            <p className="mt-1 truncate text-xs font-bold text-[#1F1720]">
              {graph.name}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
              <span className="rounded-md bg-white px-2 py-0.5 font-semibold text-[#6C0820] shadow-xs">
                |V| = {graph.nodes.length}
              </span>
              <span className="rounded-md bg-white px-2 py-0.5 font-semibold text-[#3D5D91] shadow-xs">
                |E| = {graph.edges.length}
              </span>
              <span className="rounded-md bg-white px-2 py-0.5 text-[#5A86CB] shadow-xs">
                {graph.directed ? 'Dir' : 'Undir'}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#6C0820]/12 bg-white/90 px-4 py-3 backdrop-blur-lg lg:hidden">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6C0820] to-[#3D5D91] text-white">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-widest text-[#6C0820] uppercase">
              Group 2 · Discrete Math
            </p>
            <p className="text-sm font-bold text-[#1F1720]">GNN Platform</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="rounded-xl border border-[#6C0820]/15 bg-[#FAF2F2] p-2 text-[#6C0820]"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-[#1F1720]/40 backdrop-blur-xs lg:hidden" onClick={() => setMobileOpen(false)}>
          <div
            className="mt-15 max-h-[82vh] overflow-y-auto border-b border-[#6C0820]/15 bg-white p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition ${
                      active
                        ? 'bg-[#6C0820] text-white'
                        : 'bg-[#FAF2F2]/60 text-[#1F1720] hover:bg-[#F2DCDB]'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-[#F2AEBC]' : 'text-[#3D5D91]'}`} />
                    <div>
                      <p className="text-sm font-semibold">{item.label}</p>
                      <p className={`text-[11px] ${active ? 'text-[#F2DCDB]' : 'text-[#6A5A66]'}`}>
                        {item.shortDesc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
};
