import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import {
  MythEntity,
  MythCategory,
  CATEGORIES_META,
  MYTH_ENTITIES
} from '../data/mythologyData';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Sliders,
  Info,
  Search,
  X,
  Play,
  Pause,
  Pin,
  Layers,
  ArrowRight,
  GitBranch
} from 'lucide-react';

interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  epithet: string;
  category: MythCategory;
  generationLevel: number;
  data: MythEntity;
  radius: number;
  color: string;
  isPinned?: boolean;
}

interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
  type: 'parent-child' | 'consort';
}

interface GenealogyGraphViewProps {
  selectedEntityId: string | null;
  onSelectEntity: (id: string) => void;
  onNavigateToTree?: (id: string) => void;
}

// Category visual configuration
const CATEGORY_COLORS: Record<MythCategory, { bg: string; border: string; glow: string; text: string }> = {
  PRIMORDIAL: { bg: '#4338ca', border: '#818cf8', glow: 'rgba(99, 102, 241, 0.4)', text: '#e0e7ff' },
  TITANS: { bg: '#b45309', border: '#fcd34d', glow: 'rgba(245, 158, 11, 0.4)', text: '#fef3c7' },
  OLYMPIANS: { bg: '#0369a1', border: '#38bdf8', glow: 'rgba(14, 165, 233, 0.4)', text: '#e0f2fe' },
  PROMETHEAN: { bg: '#b91c1c', border: '#f87171', glow: 'rgba(239, 68, 68, 0.4)', text: '#fee2e2' },
  HELLEN_GRAECUS: { bg: '#1d4ed8', border: '#60a5fa', glow: 'rgba(59, 130, 246, 0.4)', text: '#dbeafe' },
  TRIBES: { bg: '#047857', border: '#34d399', glow: 'rgba(16, 185, 129, 0.4)', text: '#d1fae5' },
  HEROES: { bg: '#7e22ce', border: '#c084fc', glow: 'rgba(168, 85, 247, 0.4)', text: '#f3e8ff' },
  SACRED_WISDOM: { bg: '#ca8a04', border: '#fde047', glow: 'rgba(234, 179, 8, 0.4)', text: '#fef9c3' }
};

export const GenealogyGraphView: React.FC<GenealogyGraphViewProps> = ({
  selectedEntityId,
  onSelectEntity,
  onNavigateToTree
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const simulationRef = useRef<d3.Simulation<GraphNode, GraphLink> | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Record<MythCategory, boolean>>({
    PRIMORDIAL: true,
    TITANS: true,
    OLYMPIANS: true,
    PROMETHEAN: true,
    HELLEN_GRAECUS: true,
    TRIBES: true,
    HEROES: true,
    SACRED_WISDOM: true
  });
  const [layoutMode, setLayoutMode] = useState<'force' | 'hierarchical' | 'radial'>('hierarchical');
  const [showControls, setShowControls] = useState(false);
  const [showLegend, setShowLegend] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  // Physics parameter states
  const [chargeStrength, setChargeStrength] = useState(-320);
  const [linkDistance, setLinkDistance] = useState(85);
  const [collisionRadius, setCollisionRadius] = useState(38);

  // Transform data for D3
  const { nodes, links } = useMemo(() => {
    const rawNodes: GraphNode[] = [];
    const rawLinks: GraphLink[] = [];
    const nMap = new Map<string, GraphNode>();

    // Filter entities based on selected categories and search
    const filteredEntities = MYTH_ENTITIES.filter(e => selectedCategories[e.category]);

    filteredEntities.forEach(entity => {
      // Calculate radius based on generation level and importance
      let baseRadius = 22;
      if (entity.id === 'chaos') baseRadius = 32;
      else if (['gaia', 'uranus', 'cronus', 'zeus', 'hellen', 'deucalion', 'theotokos_maria', 'jesus_logos'].includes(entity.id)) {
        baseRadius = 28;
      } else if (entity.generationLevel <= 2) {
        baseRadius = 25;
      } else if (entity.category === 'TRIBES') {
        baseRadius = 24;
      }

      const node: GraphNode = {
        id: entity.id,
        name: entity.name,
        epithet: entity.epithet,
        category: entity.category,
        generationLevel: entity.generationLevel,
        data: entity,
        radius: baseRadius,
        color: CATEGORY_COLORS[entity.category]?.bg || '#475569'
      };

      rawNodes.push(node);
      nMap.set(entity.id, node);
    });

    // Create links between filtered nodes
    filteredEntities.forEach(entity => {
      if (entity.parentIds && entity.parentIds.length > 0) {
        entity.parentIds.forEach(pId => {
          if (nMap.has(pId) && nMap.has(entity.id)) {
            rawLinks.push({
              source: pId,
              target: entity.id,
              type: 'parent-child'
            });
          }
        });
      }
    });

    return { nodes: rawNodes, links: rawLinks, nodeMap: nMap };
  }, [selectedCategories]);

  // Set of searched / matched node IDs
  const searchMatchedIds = useMemo(() => {
    if (!searchQuery.trim()) return new Set<string>();
    const q = searchQuery.toLowerCase().trim();
    const set = new Set<string>();
    nodes.forEach(n => {
      if (
        n.name.toLowerCase().includes(q) ||
        n.epithet.toLowerCase().includes(q) ||
        n.data.subtitle.toLowerCase().includes(q) ||
        n.data.description.toLowerCase().includes(q) ||
        n.data.keyAttributes.some(k => k.toLowerCase().includes(q))
      ) {
        set.add(n.id);
      }
    });
    return set;
  }, [searchQuery, nodes]);

  // Set of connected nodes & links to the currently hovered or selected node
  const { connectedNodeIds, connectedLinkIds } = useMemo(() => {
    const targetId = hoveredNode ? hoveredNode.id : selectedEntityId;
    const nIds = new Set<string>();
    const lIds = new Set<string>();

    if (!targetId) return { connectedNodeIds: nIds, connectedLinkIds: lIds };

    nIds.add(targetId);

    links.forEach(l => {
      const sourceId = typeof l.source === 'object' ? (l.source as GraphNode).id : l.source;
      const targetLink = typeof l.target === 'object' ? (l.target as GraphNode).id : l.target;

      if (sourceId === targetId) {
        nIds.add(targetLink);
        lIds.add(`${sourceId}->${targetLink}`);
      } else if (targetLink === targetId) {
        nIds.add(sourceId);
        lIds.add(`${sourceId}->${targetLink}`);
      }
    });

    return { connectedNodeIds: nIds, connectedLinkIds: lIds };
  }, [hoveredNode, selectedEntityId, links]);

  // Main D3 force simulation setup
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    const width = container.clientWidth || 900;
    const height = container.clientHeight || 650;

    svg.selectAll('*').remove();

    // Definitions for markers, filters & gradients
    const defs = svg.append('defs');

    // Arrow markers for links
    defs.append('marker')
      .attr('id', 'arrow-default')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 26)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-4L9,0L0,4')
      .attr('fill', '#94a3b8');

    defs.append('marker')
      .attr('id', 'arrow-highlight')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 26)
      .attr('refY', 0)
      .attr('markerWidth', 7)
      .attr('markerHeight', 7)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-4L9,0L0,4')
      .attr('fill', '#f59e0b');

    // Drop shadow filter
    const filter = defs.append('filter')
      .attr('id', 'node-shadow')
      .attr('x', '-30%')
      .attr('y', '-30%')
      .attr('width', '160%')
      .attr('height', '160%');

    filter.append('feDropShadow')
      .attr('dx', '0')
      .attr('dy', '2')
      .attr('stdDeviation', '3')
      .attr('flood-color', '#0f172a')
      .attr('flood-opacity', '0.35');

    // Glow filter for selected node
    const glowFilter = defs.append('filter')
      .attr('id', 'gold-glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    glowFilter.append('feGaussianBlur')
      .attr('stdDeviation', '4')
      .attr('result', 'coloredBlur');

    const feMerge = glowFilter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Create main zoomable group
    const g = svg.append('g').attr('class', 'main-graph-group');

    // Setup D3 Zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.15, 3.5])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // Simulation forces based on layout mode
    const simulation = d3.forceSimulation<GraphNode>(nodes)
      .force('link', d3.forceLink<GraphNode, GraphLink>(links)
        .id(d => d.id)
        .distance(d => {
          const sLevel = typeof d.source === 'object' ? d.source.generationLevel : 0;
          const tLevel = typeof d.target === 'object' ? d.target.generationLevel : 0;
          return linkDistance + Math.abs(tLevel - sLevel) * 15;
        })
      )
      .force('charge', d3.forceManyBody().strength(chargeStrength))
      .force('collision', d3.forceCollide<GraphNode>().radius(d => d.radius + collisionRadius))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // Layout mode forces
    if (layoutMode === 'hierarchical') {
      simulation.force('y', d3.forceY<GraphNode>()
        .y(d => {
          // Generational vertical layering (Generation 0 at top, Generation 7 at bottom)
          const genY = 80 + d.generationLevel * 140;
          return genY;
        })
        .strength(0.85)
      );
      simulation.force('x', d3.forceX<GraphNode>()
        .x(width / 2)
        .strength(0.1)
      );
    } else if (layoutMode === 'radial') {
      simulation.force('r', d3.forceRadial<GraphNode>(
        d => 50 + d.generationLevel * 95,
        width / 2,
        height / 2
      ).strength(0.8));
    }

    simulationRef.current = simulation;

    // Draw Links Container
    const linkGroup = g.append('g').attr('class', 'links');
    const linkElements = linkGroup.selectAll<SVGLineElement, GraphLink>('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', '#cbd5e1')
      .attr('stroke-width', 1.8)
      .attr('stroke-opacity', 0.6)
      .attr('marker-end', 'url(#arrow-default)');

    // Draw Nodes Container
    const nodeGroup = g.append('g').attr('class', 'nodes');
    const nodeElements = nodeGroup.selectAll<SVGGElement, GraphNode>('g')
      .data(nodes, d => d.id)
      .enter()
      .append('g')
      .attr('class', 'node-item')
      .attr('cursor', 'pointer');

    // Drag behavior
    const drag = d3.drag<SVGGElement, GraphNode>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        // Keep pinned if user pinned, otherwise release
        if (!d.isPinned) {
          d.fx = null;
          d.fy = null;
        }
      });

    nodeElements.call(drag);

    // Double-click to pin/unpin
    nodeElements.on('dblclick', (event, d) => {
      event.stopPropagation();
      d.isPinned = !d.isPinned;
      if (d.isPinned) {
        d.fx = d.x;
        d.fy = d.y;
      } else {
        d.fx = null;
        d.fy = null;
      }
      updateVisuals();
    });

    // Outer Aura Ring for Selected or Highlighted nodes
    nodeElements.append('circle')
      .attr('class', 'aura-ring')
      .attr('r', d => d.radius + 6)
      .attr('fill', 'none')
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '3 3')
      .attr('opacity', 0);

    // Main Node Circle
    nodeElements.append('circle')
      .attr('class', 'main-circle')
      .attr('r', d => d.radius)
      .attr('fill', d => d.color)
      .attr('stroke', d => CATEGORY_COLORS[d.category]?.border || '#ffffff')
      .attr('stroke-width', 2.5)
      .attr('filter', 'url(#node-shadow)');

    // Inner Generation Badge
    nodeElements.append('circle')
      .attr('class', 'gen-badge')
      .attr('r', 8)
      .attr('cx', d => d.radius * 0.7)
      .attr('cy', d => -d.radius * 0.7)
      .attr('fill', '#0f172a')
      .attr('stroke', '#fcd34d')
      .attr('stroke-width', 1.2);

    nodeElements.append('text')
      .attr('class', 'gen-text')
      .attr('x', d => d.radius * 0.7)
      .attr('y', d => -d.radius * 0.7 + 3)
      .attr('text-anchor', 'middle')
      .attr('fill', '#fef08a')
      .attr('font-size', '8px')
      .attr('font-weight', 'bold')
      .text(d => `G${d.generationLevel}`);

    // Center Initial / Icon letter
    nodeElements.append('text')
      .attr('class', 'center-initial')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', '#ffffff')
      .attr('font-family', 'Cinzel, GFS Didot, serif')
      .attr('font-weight', 'bold')
      .attr('font-size', d => d.radius > 26 ? '13px' : '11px')
      .text(d => d.name.charAt(0));

    // Label Text Halo (for crystal-clear readability)
    nodeElements.append('text')
      .attr('class', 'node-label-halo')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.radius + 14)
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 4)
      .attr('stroke-linejoin', 'round')
      .attr('font-family', 'Cinzel, GFS Didot, serif')
      .attr('font-weight', 'bold')
      .attr('font-size', '10.5px')
      .text(d => d.name);

    // Main Label Text
    nodeElements.append('text')
      .attr('class', 'node-label')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.radius + 14)
      .attr('fill', '#0f172a')
      .attr('font-family', 'Cinzel, GFS Didot, serif')
      .attr('font-weight', 'bold')
      .attr('font-size', '10.5px')
      .text(d => d.name);

    // Subtitle / Epithet (for top nodes)
    nodeElements.append('text')
      .attr('class', 'node-epithet')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.radius + 25)
      .attr('fill', '#64748b')
      .attr('font-size', '8.5px')
      .text(d => {
        const ep = d.epithet.replace(/^Ο\s+|^Η\s+|^Το\s+/i, '');
        return ep.length > 20 ? ep.substring(0, 18) + '…' : ep;
      });

    // Hover & Click Events
    nodeElements
      .on('mouseenter', (event, d) => {
        setHoveredNode(d);
        const [x, y] = d3.pointer(event, container);
        setTooltipPos({ x, y });
      })
      .on('mousemove', (event) => {
        const [x, y] = d3.pointer(event, container);
        setTooltipPos({ x, y });
      })
      .on('mouseleave', () => {
        setHoveredNode(null);
        setTooltipPos(null);
      })
      .on('click', (event, d) => {
        event.stopPropagation();
        onSelectEntity(d.id);
      });

    // Background Click to deselect
    svg.on('click', () => {
      setHoveredNode(null);
    });

    // Simulation Tick Update
    simulation.on('tick', () => {
      linkElements
        .attr('x1', d => (d.source as GraphNode).x || 0)
        .attr('y1', d => (d.source as GraphNode).y || 0)
        .attr('x2', d => (d.target as GraphNode).x || 0)
        .attr('y2', d => (d.target as GraphNode).y || 0);

      nodeElements.attr('transform', d => `translate(${d.x || 0},${d.y || 0})`);
    });

    // Function to dynamically update node visuals without recreating simulation
    const updateVisuals = () => {
      const activeTargetId = hoveredNode ? hoveredNode.id : selectedEntityId;
      const isFilterActive = searchQuery.trim().length > 0;

      // Update Links
      linkElements
        .attr('stroke', d => {
          const sId = (d.source as GraphNode).id;
          const tId = (d.target as GraphNode).id;
          const linkKey = `${sId}->${tId}`;
          if (connectedLinkIds.has(linkKey)) return '#f59e0b';
          return '#cbd5e1';
        })
        .attr('stroke-width', d => {
          const sId = (d.source as GraphNode).id;
          const tId = (d.target as GraphNode).id;
          const linkKey = `${sId}->${tId}`;
          if (connectedLinkIds.has(linkKey)) return 3;
          return 1.6;
        })
        .attr('stroke-opacity', d => {
          const sId = (d.source as GraphNode).id;
          const tId = (d.target as GraphNode).id;
          const linkKey = `${sId}->${tId}`;
          if (activeTargetId) {
            return connectedLinkIds.has(linkKey) ? 1 : 0.15;
          }
          return 0.55;
        })
        .attr('marker-end', d => {
          const sId = (d.source as GraphNode).id;
          const tId = (d.target as GraphNode).id;
          const linkKey = `${sId}->${tId}`;
          return connectedLinkIds.has(linkKey) ? 'url(#arrow-highlight)' : 'url(#arrow-default)';
        });

      // Update Node Circles & Auras
      nodeElements.each(function (d) {
        const gNode = d3.select(this);
        const isSelected = d.id === selectedEntityId;
        const isHovered = hoveredNode && d.id === hoveredNode.id;
        const isConnected = connectedNodeIds.has(d.id);
        const isSearchMatch = isFilterActive && searchMatchedIds.has(d.id);

        let opacity = 1;
        if (activeTargetId) {
          opacity = isConnected ? 1 : 0.25;
        } else if (isFilterActive) {
          opacity = isSearchMatch ? 1 : 0.2;
        }

        gNode.attr('opacity', opacity);

        // Aura ring
        const aura = gNode.select('.aura-ring');
        if (isSelected || isHovered || isSearchMatch) {
          aura
            .attr('opacity', 1)
            .attr('stroke', isSelected ? '#f59e0b' : '#38bdf8')
            .attr('stroke-width', isSelected ? 3.5 : 2.5)
            .attr('filter', isSelected ? 'url(#gold-glow)' : null);
        } else {
          aura.attr('opacity', 0);
        }

        // Main circle stroke
        const mainCircle = gNode.select('.main-circle');
        if (isSelected) {
          mainCircle
            .attr('stroke', '#fbbf24')
            .attr('stroke-width', 4);
        } else if (d.isPinned) {
          mainCircle
            .attr('stroke', '#ef4444')
            .attr('stroke-width', 3);
        } else {
          mainCircle
            .attr('stroke', CATEGORY_COLORS[d.category]?.border || '#ffffff')
            .attr('stroke-width', 2.5);
        }
      });
    };

    updateVisuals();

    // Center view smoothly on initial load
    if (layoutMode === 'hierarchical') {
      const initialTransform = d3.zoomIdentity
        .translate(width * 0.05, 30)
        .scale(0.82);
      svg.call(zoom.transform, initialTransform);
    } else {
      const initialTransform = d3.zoomIdentity
        .translate(width * 0.08, height * 0.08)
        .scale(0.85);
      svg.call(zoom.transform, initialTransform);
    }

    return () => {
      simulation.stop();
    };
  }, [nodes, links, layoutMode, chargeStrength, linkDistance, collisionRadius, selectedCategories]);

  // Update visuals when selection, hover, or search changes without re-running physics
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    const activeTargetId = hoveredNode ? hoveredNode.id : selectedEntityId;
    const isFilterActive = searchQuery.trim().length > 0;

    // Update Links
    svg.selectAll<SVGLineElement, GraphLink>('.links line')
      .attr('stroke', d => {
        const sId = (d.source as GraphNode).id;
        const tId = (d.target as GraphNode).id;
        const linkKey = `${sId}->${tId}`;
        if (connectedLinkIds.has(linkKey)) return '#f59e0b';
        return '#cbd5e1';
      })
      .attr('stroke-width', d => {
        const sId = (d.source as GraphNode).id;
        const tId = (d.target as GraphNode).id;
        const linkKey = `${sId}->${tId}`;
        if (connectedLinkIds.has(linkKey)) return 3;
        return 1.6;
      })
      .attr('stroke-opacity', d => {
        const sId = (d.source as GraphNode).id;
        const tId = (d.target as GraphNode).id;
        const linkKey = `${sId}->${tId}`;
        if (activeTargetId) {
          return connectedLinkIds.has(linkKey) ? 1 : 0.15;
        }
        return 0.55;
      })
      .attr('marker-end', d => {
        const sId = (d.source as GraphNode).id;
        const tId = (d.target as GraphNode).id;
        const linkKey = `${sId}->${tId}`;
        return connectedLinkIds.has(linkKey) ? 'url(#arrow-highlight)' : 'url(#arrow-default)';
      });

    // Update Nodes
    svg.selectAll<SVGGElement, GraphNode>('.nodes .node-item').each(function (d) {
      const gNode = d3.select(this);
      const isSelected = d.id === selectedEntityId;
      const isHovered = hoveredNode && d.id === hoveredNode.id;
      const isConnected = connectedNodeIds.has(d.id);
      const isSearchMatch = isFilterActive && searchMatchedIds.has(d.id);

      let opacity = 1;
      if (activeTargetId) {
        opacity = isConnected ? 1 : 0.22;
      } else if (isFilterActive) {
        opacity = isSearchMatch ? 1 : 0.18;
      }

      gNode.attr('opacity', opacity);

      // Aura
      const aura = gNode.select('.aura-ring');
      if (isSelected || isHovered || isSearchMatch) {
        aura
          .attr('opacity', 1)
          .attr('stroke', isSelected ? '#f59e0b' : '#38bdf8')
          .attr('stroke-width', isSelected ? 3.5 : 2.5)
          .attr('filter', isSelected ? 'url(#gold-glow)' : null);
      } else {
        aura.attr('opacity', 0);
      }

      // Main Circle
      const mainCircle = gNode.select('.main-circle');
      if (isSelected) {
        mainCircle
          .attr('stroke', '#fbbf24')
          .attr('stroke-width', 4);
      } else if (d.isPinned) {
        mainCircle
          .attr('stroke', '#ef4444')
          .attr('stroke-width', 3);
      } else {
        mainCircle
          .attr('stroke', CATEGORY_COLORS[d.category]?.border || '#ffffff')
          .attr('stroke-width', 2.5);
      }
    });
  }, [hoveredNode, selectedEntityId, searchQuery, connectedNodeIds, connectedLinkIds, searchMatchedIds]);

  // Zoom control handlers
  const handleZoomIn = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy, 1.3);
  };

  const handleZoomOut = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.scaleBy, 0.75);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current || !containerRef.current) return;
    const width = containerRef.current.clientWidth;
    const initialTransform = d3.zoomIdentity.translate(width * 0.05, 30).scale(0.82);
    d3.select(svgRef.current).transition().duration(400).call(zoomBehaviorRef.current.transform, initialTransform);
  };

  const handleCenterOnSelected = () => {
    if (!selectedEntityId || !svgRef.current || !zoomBehaviorRef.current || !containerRef.current) return;
    const targetNode = nodes.find(n => n.id === selectedEntityId);
    if (!targetNode || targetNode.x === undefined || targetNode.y === undefined) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const scale = 1.2;
    const transform = d3.zoomIdentity
      .translate(width / 2 - targetNode.x * scale, height / 2 - targetNode.y * scale)
      .scale(scale);

    d3.select(svgRef.current).transition().duration(600).call(zoomBehaviorRef.current.transform, transform);
  };

  const togglePause = () => {
    if (!simulationRef.current) return;
    if (isPaused) {
      simulationRef.current.alpha(0.3).restart();
      setIsPaused(false);
    } else {
      simulationRef.current.stop();
      setIsPaused(true);
    }
  };

  const handleUnpinAll = () => {
    nodes.forEach(n => {
      n.isPinned = false;
      n.fx = null;
      n.fy = null;
    });
    if (simulationRef.current) {
      simulationRef.current.alpha(0.3).restart();
    }
  };

  const toggleCategory = (cat: MythCategory) => {
    setSelectedCategories(prev => ({
      ...prev,
      [cat]: !prev[cat]
    }));
  };

  const selectAllCategories = (select: boolean) => {
    const next: Record<MythCategory, boolean> = {
      PRIMORDIAL: select,
      TITANS: select,
      OLYMPIANS: select,
      PROMETHEAN: select,
      HELLEN_GRAECUS: select,
      TRIBES: select,
      HEROES: select,
      SACRED_WISDOM: select
    };
    setSelectedCategories(next);
  };

  const selectedEntityData = useMemo(() => {
    if (!selectedEntityId) return null;
    return MYTH_ENTITIES.find(e => e.id === selectedEntityId) || null;
  }, [selectedEntityId]);

  return (
    <div className="flex flex-col gap-3 bg-white border-2 border-slate-200/90 rounded-2xl p-3 sm:p-4 shadow-md">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-900 text-amber-300 shadow-sm">
              <GitBranch className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold font-serif-greek text-blue-950 flex items-center gap-2">
                Διαδραστικό Δικτυακό Γράφημα (D3.js Force-Directed)
              </h2>
              <p className="text-xs text-slate-600">
                Σύρετε και αφήστε (Drag & Drop) κόμβους, εξερευνήστε τις διασυνδέσεις γονέων & απογόνων.
              </p>
            </div>
          </div>
        </div>

        {/* Layout Presets & Control Toggles */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Layout Mode Selector */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setLayoutMode('hierarchical')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                layoutMode === 'hierarchical'
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-900'
              }`}
            >
              Ιεραρχικό (Γενεές)
            </button>
            <button
              onClick={() => setLayoutMode('force')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                layoutMode === 'force'
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-900'
              }`}
            >
              Οργανικό
            </button>
            <button
              onClick={() => setLayoutMode('radial')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                layoutMode === 'radial'
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-900'
              }`}
            >
              Ακτινωτό
            </button>
          </div>

          {/* Physics Options Button */}
          <button
            onClick={() => setShowControls(prev => !prev)}
            className={`p-2 rounded-xl border transition-all text-xs flex items-center gap-1 font-medium ${
              showControls
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
            }`}
            title="Παράμετροι Φυσικής"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ρυθμίσεις</span>
          </button>

          {/* Legend Toggle */}
          <button
            onClick={() => setShowLegend(prev => !prev)}
            className={`p-2 rounded-xl border transition-all text-xs flex items-center gap-1 font-medium ${
              showLegend
                ? 'bg-sky-100 text-blue-900 border-blue-300'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
            }`}
            title="Επεξήγηση Κατηγοριών"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Υπόμνημα</span>
          </button>
        </div>
      </div>

      {/* Search and Category Filter Bar */}
      <div className="flex flex-col gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
        <div className="flex flex-col sm:flex-row items-center gap-2">
          {/* Search Input inside graph */}
          <div className="relative flex-1 w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Εντοπισμός προσώπου στο γράφημα (π.χ. Ζευς, Ίων, Αφροδίτη, Παναγία)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-8 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-blue-700 shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category selection quick toggles */}
          <div className="flex items-center gap-1 self-end sm:self-auto text-[11px]">
            <button
              onClick={() => selectAllCategories(true)}
              className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium"
            >
              Όλα
            </button>
            <button
              onClick={() => selectAllCategories(false)}
              className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium"
            >
              Καθαρισμός
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1">
          {(Object.keys(CATEGORIES_META) as MythCategory[]).map(cat => {
            const isSelected = selectedCategories[cat];
            const color = CATEGORY_COLORS[cat];
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`px-2 py-1 rounded-md text-[10.5px] font-medium transition-all flex items-center gap-1 border ${
                  isSelected
                    ? 'shadow-sm text-white'
                    : 'bg-white text-slate-400 border-slate-200 opacity-60'
                }`}
                style={{
                  backgroundColor: isSelected ? color.bg : undefined,
                  borderColor: isSelected ? color.border : undefined
                }}
              >
                <span
                  className="w-2 h-2 rounded-full inline-block"
                  style={{ backgroundColor: color.border }}
                />
                <span>{CATEGORIES_META[cat].title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Physics Sliders Drawer */}
      {showControls && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <div className="flex justify-between text-slate-700 font-medium mb-1">
              <span>Άπωση Κόμβων (Charge):</span>
              <span className="font-bold">{chargeStrength}</span>
            </div>
            <input
              type="range"
              min="-800"
              max="-100"
              step="20"
              value={chargeStrength}
              onChange={e => setChargeStrength(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-700 font-medium mb-1">
              <span>Μήκος Συνδέσμων (Distance):</span>
              <span className="font-bold">{linkDistance}px</span>
            </div>
            <input
              type="range"
              min="40"
              max="200"
              step="5"
              value={linkDistance}
              onChange={e => setLinkDistance(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-700 font-medium mb-1">
              <span>Ακτίνα Σύγκρουσης (Collision):</span>
              <span className="font-bold">{collisionRadius}px</span>
            </div>
            <input
              type="range"
              min="15"
              max="80"
              step="2"
              value={collisionRadius}
              onChange={e => setCollisionRadius(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
          </div>
        </div>
      )}

      {/* Main SVG Graph Container */}
      <div
        ref={containerRef}
        className="relative w-full h-[620px] bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-inner select-none greek-pattern"
      >
        <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Floating Zoom & Tool Controls on Canvas */}
        <div className="absolute bottom-3 right-3 flex flex-col gap-1 bg-white/90 backdrop-blur-sm p-1 rounded-xl border border-slate-200 shadow-md">
          <button
            onClick={handleZoomIn}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors"
            title="Μεγέθυνση (+)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors"
            title="Σμίκρυνση (-)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetZoom}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors"
            title="Επαναφορά Προβολής"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          {selectedEntityId && (
            <button
              onClick={handleCenterOnSelected}
              className="p-2 hover:bg-amber-100 rounded-lg text-amber-800 transition-colors font-bold"
              title="Εστίαση στον Επιλεγμένο Κόμβο"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          )}
          <div className="w-full h-px bg-slate-200 my-0.5" />
          <button
            onClick={togglePause}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors"
            title={isPaused ? 'Συνέχιση Φυσικής' : 'Πάγωμα Φυσικής'}
          >
            {isPaused ? <Play className="w-4 h-4 text-emerald-600" /> : <Pause className="w-4 h-4" />}
          </button>
          <button
            onClick={handleUnpinAll}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors"
            title="Ξεκλείδωμα όλων των καρφιτσωμένων κόμβων"
          >
            <Pin className="w-4 h-4" />
          </button>
        </div>

        {/* Legend Overlay */}
        {showLegend && (
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md p-2.5 rounded-xl border border-slate-200 shadow-md max-w-xs text-xs pointer-events-auto">
            <div className="flex items-center justify-between font-bold font-serif-greek text-blue-950 border-b border-slate-200 pb-1.5 mb-2">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-600" />
                Οδηγός Γραφήματος
              </span>
              <button
                onClick={() => setShowLegend(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="flex flex-col gap-1 text-[10.5px] text-slate-600">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-amber-500 rounded" />
                <span>Κίτρινο βέλος = Άμεση Γενεαλογική Σχέση</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border border-amber-500 bg-amber-200" />
                <span>Διπλό κλικ = Κάρφωμα (Pin) / Ξεκάρφωμα</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-800 text-yellow-300 text-[8px] flex items-center justify-center font-bold">
                  G#
                </span>
                <span>Αριθμός Γενεάς (G0: Χάος ... G7: Λόγος)</span>
              </div>
            </div>
          </div>
        )}

        {/* Stats Pill */}
        <div className="absolute bottom-3 left-3 bg-blue-950/80 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-blue-800 text-[10px] text-sky-200 flex items-center gap-2">
          <span>Ορατοί Κόμβοι: <strong>{nodes.length}</strong></span>
          <span>•</span>
          <span>Σύνδεσμοι: <strong>{links.length}</strong></span>
        </div>

        {/* Floating Tooltip */}
        {hoveredNode && tooltipPos && (
          <div
            className="absolute z-20 pointer-events-none bg-slate-900/95 text-white p-3 rounded-xl shadow-xl border border-slate-700 max-w-xs transition-all text-xs"
            style={{
              left: `${Math.min(tooltipPos.x + 15, (containerRef.current?.clientWidth || 800) - 260)}px`,
              top: `${Math.min(tooltipPos.y + 15, (containerRef.current?.clientHeight || 600) - 180)}px`
            }}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5 mb-1.5">
              <span className="font-bold text-amber-300 font-serif-greek text-sm">
                {hoveredNode.name}
              </span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-900 text-sky-200 border border-blue-700">
                Γενεά {hoveredNode.generationLevel}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 italic font-serif-greek mb-1">
              {hoveredNode.epithet}
            </p>
            <p className="text-[10px] text-slate-400 mb-1">
              <strong>Γονείς:</strong> {hoveredNode.data.parentsDisplay}
            </p>
            <p className="text-[10px] text-slate-400 mb-1.5">
              <strong>Τέκνα:</strong> {hoveredNode.data.childrenDisplay}
            </p>
            {hoveredNode.data.archetype && (
              <p className="text-[10px] text-amber-300 font-medium mb-1 line-clamp-2">
                <strong className="text-amber-400">Αρχέτυπο:</strong> {hoveredNode.data.archetype}
              </p>
            )}
            <p className="text-[10px] text-amber-200/90 line-clamp-2">
              {hoveredNode.data.subtitle}
            </p>
          </div>
        )}
      </div>

      {/* Selected Node Quick Info & Tree Navigation Footer */}
      {selectedEntityData && (
        <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-blue-800 shadow-md">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold font-serif-greek text-amber-300 text-sm sm:text-base">
                {selectedEntityData.name}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-800/80 text-sky-200 border border-blue-700">
                {CATEGORIES_META[selectedEntityData.category]?.title}
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-400 text-blue-950 font-bold">
                Γενεά {selectedEntityData.generationLevel}
              </span>
            </div>
            <p className="text-xs text-sky-100 font-serif-greek truncate">
              {selectedEntityData.epithet}
            </p>
            {selectedEntityData.archetype && (
              <p className="text-[10.5px] text-amber-200 truncate mt-0.5">
                ✨ <strong className="text-amber-300">Αρχέτυπο:</strong> {selectedEntityData.archetype}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCenterOnSelected}
              className="px-3 py-1.5 rounded-lg bg-blue-800 hover:bg-blue-700 text-xs font-semibold border border-blue-600 transition-all flex items-center gap-1"
            >
              <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
              <span>Εστίαση</span>
            </button>
            {onNavigateToTree && (
              <button
                onClick={() => onNavigateToTree(selectedEntityData.id)}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-blue-950 font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
              >
                <span>Προβολή στο Δέντρο</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
