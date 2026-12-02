import React, { useEffect, useRef } from 'react';
import cytoscape, { Core, ElementDefinition } from 'cytoscape';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { GraphData } from '../types/graph';

export interface GraphCanvasProps {
  graph: GraphData;
  heightClass?: string;
  interactiveMode?: 'select' | 'add-node' | 'connect' | 'readonly';
  draggable?: boolean;
  selectedNodeId?: string | null;
  selectedEdgeId?: string | null;
  connectSourceId?: string | null;
  activeNodeId?: string | null;
  neighborNodeIds?: string[];
  visitedNodeIds?: string[];
  frontierNodeIds?: string[];
  pathNodeIds?: string[];
  activeEdgeIds?: string[];
  traversedEdgeIds?: string[];
  pathEdgeIds?: string[];
  nodeClassMap?: Record<string, number>;
  nodeSubLabelMap?: Record<string, string>;
  emptyTitle?: string;
  emptyDescription?: string;
  onNodeClick?: (nodeId: string) => void;
  onEdgeClick?: (edgeId: string) => void;
  onCanvasClick?: (pos: { x: number; y: number }) => void;
  onNodeMove?: (nodeId: string, x: number, y: number) => void;
}

export const GraphCanvas: React.FC<GraphCanvasProps> = ({
  graph,
  heightClass = 'h-[430px] sm:h-[500px]',
  interactiveMode = 'readonly',
  draggable = true,
  selectedNodeId = null,
  selectedEdgeId = null,
  connectSourceId = null,
  activeNodeId = null,
  neighborNodeIds = [],
  visitedNodeIds = [],
  frontierNodeIds = [],
  pathNodeIds = [],
  activeEdgeIds = [],
  traversedEdgeIds = [],
  pathEdgeIds = [],
  nodeClassMap,
  nodeSubLabelMap,
  emptyTitle = 'Empty Graph Canvas',
  emptyDescription = 'Add vertices or load a sample preset to visualize the graph.',
  onNodeClick,
  onEdgeClick,
  onCanvasClick,
  onNodeMove,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cyRef = useRef<Core | null>(null);
  const prevGraphNameRef = useRef<string>('');
  const prevNodeCountRef = useRef<number>(0);

  const callbacksRef = useRef({
    onNodeClick,
    onEdgeClick,
    onCanvasClick,
    onNodeMove,
    interactiveMode,
  });

  useEffect(() => {
    callbacksRef.current = {
      onNodeClick,
      onEdgeClick,
      onCanvasClick,
      onNodeMove,
      interactiveMode,
    };
  }, [onNodeClick, onEdgeClick, onCanvasClick, onNodeMove, interactiveMode]);

  // Initialize Cytoscape once
  useEffect(() => {
    if (!containerRef.current) return;

    const cy = cytoscape({
      container: containerRef.current,
      elements: [],
      layout: { name: 'preset' },
      minZoom: 0.4,
      maxZoom: 2.4,
      wheelSensitivity: 0.22,
      boxSelectionEnabled: false,
      autoungrabify: !draggable,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': '#FFFFFF',
            'border-color': '#3D5D91',
            'border-width': 2.5,
            width: 44,
            height: 44,
            label: 'data(displayLabel)',
            color: '#1F1720',
            'font-family': 'Plus Jakarta Sans, sans-serif',
            'font-size': 13,
            'font-weight': 700,
            'text-valign': 'center',
            'text-halign': 'center',
            'text-wrap': 'wrap',
            'text-max-width': '64px',
            'transition-property':
              'background-color, border-color, border-width, width, height, color',
            'transition-duration': 180,
          },
        },
        {
          selector: 'edge',
          style: {
            width: 2.5,
            'line-color': '#9FB5D9',
            'target-arrow-color': '#5A86CB',
            'target-arrow-shape': 'none',
            'curve-style': 'bezier',
            label: 'data(weightLabel)',
            color: '#3D5D91',
            'font-family': 'JetBrains Mono, monospace',
            'font-size': 11,
            'font-weight': 600,
            'text-background-color': '#FFFFFF',
            'text-background-opacity': 0.92,
            'text-background-padding': '3px',
            'text-background-shape': 'roundrectangle',
            'text-border-color': '#F2DCDB',
            'text-border-width': 1,
            'text-border-opacity': 1,
            'transition-property': 'line-color, width, target-arrow-color',
            'transition-duration': 180,
          },
        },
        {
          selector: 'edge.is-directed',
          style: {
            'target-arrow-shape': 'triangle',
            'arrow-scale': 1.15,
            'line-color': '#5A86CB',
            'target-arrow-color': '#3D5D91',
          },
        },
        {
          selector: 'node.gnn-class-0',
          style: {
            'background-color': '#6C0820',
            'border-color': '#F2AEBC',
            'border-width': 3,
            color: '#FFFFFF',
          },
        },
        {
          selector: 'node.gnn-class-1',
          style: {
            'background-color': '#5A86CB',
            'border-color': '#3D5D91',
            'border-width': 3,
            color: '#FFFFFF',
          },
        },
        {
          selector: 'node.gnn-class-2',
          style: {
            'background-color': '#3D5D91',
            'border-color': '#A9C9F0',
            'border-width': 3,
            color: '#FFFFFF',
          },
        },
        {
          selector: 'node.is-visited',
          style: {
            'background-color': '#3D5D91',
            'border-color': '#2B446D',
            color: '#FFFFFF',
          },
        },
        {
          selector: 'node.is-frontier',
          style: {
            'background-color': '#5A86CB',
            'border-color': '#3D5D91',
            'border-width': 3,
            color: '#FFFFFF',
          },
        },
        {
          selector: 'node.is-neighbor',
          style: {
            'background-color': '#5A86CB',
            'border-color': '#3D5D91',
            'border-width': 3.5,
            width: 48,
            height: 48,
            color: '#FFFFFF',
          },
        },
        {
          selector: 'node.is-path',
          style: {
            'background-color': '#6C0820',
            'border-color': '#F2AEBC',
            'border-width': 4,
            width: 48,
            height: 48,
            color: '#FFFFFF',
          },
        },
        {
          selector: 'node.is-connect-src',
          style: {
            'background-color': '#F2DCDB',
            'border-color': '#6C0820',
            'border-width': 4,
            'border-style': 'dashed',
            color: '#6C0820',
          },
        },
        {
          selector: 'node.is-selected',
          style: {
            'background-color': '#6C0820',
            'border-color': '#F2AEBC',
            'border-width': 5,
            width: 50,
            height: 50,
            color: '#FFFFFF',
          },
        },
        {
          selector: 'node.is-active',
          style: {
            'background-color': '#6C0820',
            'border-color': '#F2AEBC',
            'border-width': 6,
            width: 54,
            height: 54,
            color: '#FFFFFF',
          },
        },
        {
          selector: 'edge.is-traversed',
          style: {
            'line-color': '#3D5D91',
            'target-arrow-color': '#3D5D91',
            width: 3.2,
          },
        },
        {
          selector: 'edge.is-active-edge',
          style: {
            'line-color': '#5A86CB',
            'target-arrow-color': '#5A86CB',
            'line-style': 'dashed',
            width: 4,
          },
        },
        {
          selector: 'edge.is-selected',
          style: {
            'line-color': '#6C0820',
            'target-arrow-color': '#6C0820',
            width: 4.5,
          },
        },
        {
          selector: 'edge.is-path',
          style: {
            'line-color': '#6C0820',
            'target-arrow-color': '#6C0820',
            width: 4.8,
          },
        },
      ],
    });

    cy.on('tap', 'node', (evt) => {
      const nodeId = evt.target.id();
      callbacksRef.current.onNodeClick?.(nodeId);
    });

    cy.on('tap', 'edge', (evt) => {
      const edgeId = evt.target.id();
      callbacksRef.current.onEdgeClick?.(edgeId);
    });

    cy.on('tap', (evt) => {
      if (evt.target === cy) {
        callbacksRef.current.onCanvasClick?.({
          x: evt.position.x,
          y: evt.position.y,
        });
      }
    });

    cy.on('dragfree', 'node', (evt) => {
      const pos = evt.target.position();
      callbacksRef.current.onNodeMove?.(evt.target.id(), pos.x, pos.y);
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  }, [draggable]);

  // Synchronize graph data and visual classes cleanly
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    const neighborSet = new Set(neighborNodeIds);
    const visitedSet = new Set(visitedNodeIds);
    const frontierSet = new Set(frontierNodeIds);
    const pathNodeSet = new Set(pathNodeIds);
    const activeEdgeSet = new Set(activeEdgeIds);
    const traversedEdgeSet = new Set(traversedEdgeIds);
    const pathEdgeSet = new Set(pathEdgeIds);

    const elements: ElementDefinition[] = [
      ...graph.nodes.map((node) => {
        const sub = nodeSubLabelMap?.[node.id];
        const displayLabel = sub ? `${node.label}\n${sub}` : node.label;
        const classes: string[] = [];

        if (nodeClassMap && nodeClassMap[node.id] !== undefined) {
          classes.push(`gnn-class-${nodeClassMap[node.id]}`);
        }
        if (visitedSet.has(node.id)) classes.push('is-visited');
        if (frontierSet.has(node.id)) classes.push('is-frontier');
        if (neighborSet.has(node.id)) classes.push('is-neighbor');
        if (pathNodeSet.has(node.id)) classes.push('is-path');
        if (connectSourceId === node.id) classes.push('is-connect-src');
        if (selectedNodeId === node.id) classes.push('is-selected');
        if (activeNodeId === node.id) classes.push('is-active');

        return {
          group: 'nodes' as const,
          data: {
            id: node.id,
            label: node.label,
            displayLabel,
          },
          position: { x: node.x, y: node.y },
          classes: classes.join(' '),
        };
      }),
      ...graph.edges.map((edge) => {
        const classes: string[] = [];
        if (graph.directed) classes.push('is-directed');
        if (traversedEdgeSet.has(edge.id)) classes.push('is-traversed');
        if (activeEdgeSet.has(edge.id)) classes.push('is-active-edge');
        if (pathEdgeSet.has(edge.id)) classes.push('is-path');
        if (selectedEdgeId === edge.id) classes.push('is-selected');

        return {
          group: 'edges' as const,
          data: {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            weightLabel: graph.weighted ? String(edge.weight) : '',
          },
          classes: classes.join(' '),
        };
      }),
    ];

    cy.batch(() => {
      cy.elements().remove();
      cy.add(elements);
    });

    // Fit nicely when switching preset or loading initial elements
    const shouldFit =
      prevGraphNameRef.current !== graph.name ||
      (prevNodeCountRef.current === 0 && graph.nodes.length > 0);

    if (shouldFit && graph.nodes.length > 0) {
      cy.fit(undefined, 48);
      if (cy.zoom() > 1.25) {
        cy.zoom(1.15);
        cy.center();
      }
    }

    prevGraphNameRef.current = graph.name;
    prevNodeCountRef.current = graph.nodes.length;
  }, [
    graph,
    selectedNodeId,
    selectedEdgeId,
    connectSourceId,
    activeNodeId,
    neighborNodeIds,
    visitedNodeIds,
    frontierNodeIds,
    pathNodeIds,
    activeEdgeIds,
    traversedEdgeIds,
    pathEdgeIds,
    nodeClassMap,
    nodeSubLabelMap,
  ]);

  const handleZoom = (delta: number) => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.zoom({
      level: Math.max(0.4, Math.min(2.4, cy.zoom() * delta)),
      renderedPosition: {
        x: cy.width() / 2,
        y: cy.height() / 2,
      },
    });
  };

  const handleFit = () => {
    const cy = cyRef.current;
    if (!cy || graph.nodes.length === 0) return;
    cy.fit(undefined, 48);
    if (cy.zoom() > 1.25) {
      cy.zoom(1.15);
      cy.center();
    }
  };

  return (
    <div
      className={`graph-grid-bg relative w-full overflow-hidden rounded-2xl border border-[#6C0820]/14 shadow-inner ${heightClass} ${
        interactiveMode === 'add-node' ? 'cursor-crosshair' : ''
      }`}
    >
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Interactive Cytoscape graph canvas"
      />

      {/* Empty state overlay */}
      {graph.nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <div className="glass-panel max-w-sm rounded-2xl px-6 py-5">
            <p className="text-base font-bold text-[#6C0820]">{emptyTitle}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4E3E49]">
              {emptyDescription}
            </p>
          </div>
        </div>
      )}

      {/* Canvas status & zoom controls */}
      <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2">
        <span className="glass-panel pointer-events-auto rounded-full px-3 py-1 text-[11px] font-semibold text-[#3D5D91]">
          {graph.directed ? 'Directed' : 'Undirected'} ·{' '}
          {graph.weighted ? 'Weighted' : 'Unweighted'}
        </span>
        <span className="glass-panel pointer-events-auto rounded-full px-3 py-1 font-mono text-[11px] font-semibold text-[#6C0820]">
          |V| = {graph.nodes.length} · |E| = {graph.edges.length}
        </span>
      </div>

      <div className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-xl border border-[#6C0820]/12 bg-white/90 p-1 shadow-sm backdrop-blur-md">
        <button
          type="button"
          onClick={() => handleZoom(1.2)}
          className="rounded-lg p-1.5 text-[#3D5D91] transition hover:bg-[#F2DCDB]/70 hover:text-[#6C0820]"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(0.82)}
          className="rounded-lg p-1.5 text-[#3D5D91] transition hover:bg-[#F2DCDB]/70 hover:text-[#6C0820]"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleFit}
          className="rounded-lg p-1.5 text-[#3D5D91] transition hover:bg-[#F2DCDB]/70 hover:text-[#6C0820]"
          title="Fit Graph to Canvas"
          aria-label="Fit Graph to Canvas"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
