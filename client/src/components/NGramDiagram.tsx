import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import {
  getPatternConnections,
  getVertexPosition,
  type NGramData,
  type RepeatingPattern,
} from '@/lib/ngram-math';

interface NGramDiagramProps {
  data: NGramData;
  size?: number;
  showLabels?: boolean;
  animateLines?: boolean;
  highlightedPattern?: number | null;
  onPatternHover?: (index: number | null) => void;
}

export function NGramDiagram({
  data,
  size = 400,
  showLabels = true,
  animateLines = true,
  highlightedPattern = null,
  onPatternHover,
}: NGramDiagramProps) {
  const [hoveredVertex, setHoveredVertex] = useState<number | null>(null);
  
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size * 0.4;
  const vertexRadius = Math.max(4, size * 0.015);
  
  const vertices = useMemo(() => {
    const verts = [];
    for (let i = 0; i < data.vertices; i++) {
      const pos = getVertexPosition(i, data.vertices, centerX, centerY, radius);
      verts.push({ index: i, ...pos });
    }
    return verts;
  }, [data.vertices, centerX, centerY, radius]);
  
  const patternLines = useMemo(() => {
    return data.patterns.map((pattern) => ({
      pattern,
      connections: getPatternConnections(pattern, data.vertices, centerX, centerY, radius),
    }));
  }, [data.patterns, data.vertices, centerX, centerY, radius]);
  
  // Add the top vertex (0/base-1 point)
  const topVertex = getVertexPosition(0, data.vertices, centerX, centerY, radius);
  
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="overflow-visible"
    >
      {/* Definitions for gradients and filters */}
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        
        <filter id="vertex-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        
        <radialGradient id="vertex-gradient" cx="30%" cy="30%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#d4af37" stopOpacity="1" />
        </radialGradient>
      </defs>
      
      {/* Main circle */}
      <motion.circle
        cx={centerX}
        cy={centerY}
        r={radius}
        fill="none"
        stroke="rgba(212, 175, 55, 0.3)"
        strokeWidth={1.5}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1, ease: 'easeOut' }}
      />
      
      {/* Pattern lines */}
      {patternLines.map(({ pattern, connections }, patternIndex) => (
        <g key={patternIndex}>
          {connections.map((conn, lineIndex) => {
            const isHighlighted = highlightedPattern === null || highlightedPattern === patternIndex;
            const opacity = isHighlighted ? 1 : 0.15;
            
            return (
              <motion.line
                key={`${patternIndex}-${lineIndex}`}
                x1={conn.x1}
                y1={conn.y1}
                x2={conn.x2}
                y2={conn.y2}
                stroke={pattern.color}
                strokeWidth={2.5}
                strokeLinecap="round"
                opacity={opacity}
                filter={isHighlighted ? 'url(#glow)' : undefined}
                initial={animateLines ? { pathLength: 0, opacity: 0 } : undefined}
                animate={animateLines ? { pathLength: 1, opacity } : { opacity }}
                transition={{
                  pathLength: { duration: 0.5, delay: patternIndex * 0.1 + lineIndex * 0.05 },
                  opacity: { duration: 0.3 },
                }}
                onMouseEnter={() => onPatternHover?.(patternIndex)}
                onMouseLeave={() => onPatternHover?.(null)}
                style={{ cursor: 'pointer' }}
              />
            );
          })}
        </g>
      ))}
      
      {/* Vertices */}
      {vertices.map((vertex) => {
        const isHovered = hoveredVertex === vertex.index;
        const isInPattern = data.patterns.some(p => p.digits.includes(vertex.index));
        
        return (
          <g key={vertex.index}>
            {/* Vertex circle */}
            <motion.circle
              cx={vertex.x}
              cy={vertex.y}
              r={isHovered ? vertexRadius * 1.5 : vertexRadius}
              fill={isInPattern ? '#d4af37' : '#666'}
              filter="url(#vertex-glow)"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: 1, 
                opacity: 1,
              }}
              transition={{ 
                duration: 0.3, 
                delay: vertex.index * 0.02,
              }}
              onMouseEnter={() => setHoveredVertex(vertex.index)}
              onMouseLeave={() => setHoveredVertex(null)}
              style={{ cursor: 'pointer' }}
            />
            
            {/* Vertex label */}
            {showLabels && (
              <motion.text
                x={vertex.x + (vertex.x - centerX) * 0.15}
                y={vertex.y + (vertex.y - centerY) * 0.15}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="rgba(212, 175, 55, 0.8)"
                fontSize={Math.max(10, size * 0.025)}
                fontFamily="'Fira Code', monospace"
                initial={{ opacity: 0 }}
                animate={{ opacity: isHovered ? 1 : 0.6 }}
                transition={{ duration: 0.2 }}
              >
                {vertex.index}
              </motion.text>
            )}
          </g>
        );
      })}
      
      {/* Top vertex indicator (0 point) */}
      <motion.circle
        cx={topVertex.x}
        cy={topVertex.y}
        r={vertexRadius * 1.2}
        fill="none"
        stroke="#d4af37"
        strokeWidth={1}
        initial={{ scale: 0 }}
        animate={{ scale: [1, 1.3, 1] }}
        transition={{ 
          duration: 2, 
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      
      {/* Grayed out overlay for patterns with shared prime factors */}
      {data.grayedOut && (
        <motion.circle
          cx={centerX}
          cy={centerY}
          r={radius}
          fill="rgba(100, 100, 100, 0.3)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        />
      )}
    </svg>
  );
}

interface PatternLegendProps {
  patterns: RepeatingPattern[];
  highlightedPattern: number | null;
  onPatternHover: (index: number | null) => void;
  base: number;
}

export function PatternLegend({
  patterns,
  highlightedPattern,
  onPatternHover,
  base,
}: PatternLegendProps) {
  if (patterns.length === 0) {
    return (
      <div className="text-muted-foreground text-sm italic">
        No repeating patterns (shares prime factors with base)
      </div>
    );
  }
  
  return (
    <div className="space-y-2">
      {patterns.map((pattern, index) => {
        const isHighlighted = highlightedPattern === null || highlightedPattern === index;
        const fraction = `${pattern.numerator}/${pattern.denominator}`;
        const decimal = `0.${pattern.digits.join('')}...`;
        
        return (
          <motion.div
            key={index}
            className="flex items-center gap-3 p-2 rounded-lg transition-colors"
            style={{
              backgroundColor: isHighlighted ? 'rgba(212, 175, 55, 0.1)' : 'transparent',
              opacity: isHighlighted ? 1 : 0.4,
            }}
            onMouseEnter={() => onPatternHover(index)}
            onMouseLeave={() => onPatternHover(null)}
          >
            <div
              className="w-4 h-4 rounded-full"
              style={{ 
                backgroundColor: pattern.color,
                boxShadow: `0 0 8px ${pattern.color}`,
              }}
            />
            <div className="flex-1">
              <div className="font-mono text-sm text-foreground">
                {fraction} = {decimal}
              </div>
              <div className="text-xs text-muted-foreground">
                Length: {pattern.length} digits
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
