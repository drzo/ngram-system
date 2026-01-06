import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import {
  calculateSGram,
  getPatternConnections,
  getVertexPosition,
  SGRAM_SEQUENCE,
  type SGramData,
} from '@/lib/ngram-math';

interface SGramDiagramProps {
  sgramIndex: number;
  size?: number;
  showLabels?: boolean;
  compact?: boolean;
}

export function SGramDiagram({
  sgramIndex,
  size = 300,
  showLabels = false,
  compact = false,
}: SGramDiagramProps) {
  const [hoveredPattern, setHoveredPattern] = useState<number | null>(null);
  
  const data = useMemo(() => calculateSGram(sgramIndex), [sgramIndex]);
  
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size * 0.4;
  const vertexRadius = Math.max(2, size * 0.012);
  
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
  
  // Separate patterns by divisor
  const divisor1Patterns = patternLines.filter((_, i) => 
    i < data.patterns.filter(p => p.denominator === data.divisorPair[0]).length
  );
  const divisor2Patterns = patternLines.filter((_, i) => 
    i >= data.patterns.filter(p => p.denominator === data.divisorPair[0]).length
  );
  
  return (
    <div className="relative">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        <defs>
          <filter id={`sgram-glow-${sgramIndex}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        
        {/* Main circle */}
        <circle
          cx={centerX}
          cy={centerY}
          r={radius}
          fill="none"
          stroke="rgba(212, 175, 55, 0.25)"
          strokeWidth={1}
        />
        
        {/* Divisor 2 patterns (gold/primary) */}
        {divisor2Patterns.map(({ pattern, connections }, patternIndex) => (
          <g key={`d2-${patternIndex}`}>
            {connections.map((conn, lineIndex) => (
              <motion.line
                key={`d2-${patternIndex}-${lineIndex}`}
                x1={conn.x1}
                y1={conn.y1}
                x2={conn.x2}
                y2={conn.y2}
                stroke="#d4af37"
                strokeWidth={compact ? 1.5 : 2}
                strokeLinecap="round"
                opacity={0.9}
                filter={`url(#sgram-glow-${sgramIndex})`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: 0.4,
                  delay: patternIndex * 0.05 + lineIndex * 0.02,
                }}
              />
            ))}
          </g>
        ))}
        
        {/* Divisor 1 patterns (ruby/secondary) */}
        {divisor1Patterns.map(({ pattern, connections }, patternIndex) => (
          <g key={`d1-${patternIndex}`}>
            {connections.map((conn, lineIndex) => (
              <motion.line
                key={`d1-${patternIndex}-${lineIndex}`}
                x1={conn.x1}
                y1={conn.y1}
                x2={conn.x2}
                y2={conn.y2}
                stroke="#c41e3a"
                strokeWidth={compact ? 1.5 : 2}
                strokeLinecap="round"
                opacity={0.85}
                filter={`url(#sgram-glow-${sgramIndex})`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: 0.4,
                  delay: 0.3 + patternIndex * 0.05 + lineIndex * 0.02,
                }}
              />
            ))}
          </g>
        ))}
        
        {/* Vertices */}
        {vertices.map((vertex) => (
          <motion.circle
            key={vertex.index}
            cx={vertex.x}
            cy={vertex.y}
            r={vertexRadius}
            fill="#d4af37"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2, delay: vertex.index * 0.01 }}
          />
        ))}
        
        {/* Top vertex highlight */}
        {vertices.length > 0 && (
          <circle
            cx={vertices[0].x}
            cy={vertices[0].y}
            r={vertexRadius * 1.5}
            fill="none"
            stroke="#d4af37"
            strokeWidth={0.5}
            opacity={0.6}
          />
        )}
      </svg>
      
      {/* Label */}
      {!compact && (
        <div className="text-center mt-2">
          <div className="font-mono text-sm text-primary">S{sgramIndex}</div>
          <div className="text-xs text-muted-foreground">
            Base {data.base} • {data.divisorPair[0]}&{data.divisorPair[1]}
          </div>
        </div>
      )}
    </div>
  );
}

interface SGramSequenceViewProps {
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
}

export function SGramSequenceView({
  selectedIndex,
  onSelectIndex,
}: SGramSequenceViewProps) {
  return (
    <div className="space-y-6">
      {/* Sequence header */}
      <div className="text-center">
        <h3 className="text-lg font-semibold text-primary mb-1">
          Second Power N-Grams (S-Grams)
        </h3>
        <p className="text-sm text-muted-foreground">
          S<sub>n</sub> uses base n² + 1 with divisors n and n² - n + 1
        </p>
      </div>
      
      {/* Sequence thumbnails */}
      <div className="flex flex-wrap justify-center gap-4">
        {SGRAM_SEQUENCE.slice(0, 7).map((sgram) => (
          <motion.button
            key={sgram.index}
            onClick={() => onSelectIndex(sgram.index)}
            className={`
              relative p-2 rounded-lg transition-all
              ${selectedIndex === sgram.index 
                ? 'bg-primary/20 ring-2 ring-primary' 
                : 'bg-card hover:bg-accent'}
            `}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <SGramDiagram
              sgramIndex={sgram.index}
              size={80}
              compact
            />
            <div className="text-xs text-center mt-1 font-mono text-muted-foreground">
              S{sgram.index}
            </div>
          </motion.button>
        ))}
      </div>
      
      {/* Selected S-Gram details */}
      <div className="glass-panel rounded-xl p-6">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          <div className="flex-shrink-0">
            <SGramDiagram
              sgramIndex={selectedIndex}
              size={280}
              showLabels
            />
          </div>
          
          <div className="flex-1 space-y-4">
            <div>
              <h4 className="text-xl font-semibold text-primary mb-2">
                S{selectedIndex} — {SGRAM_SEQUENCE[selectedIndex - 1]?.vertices || selectedIndex * selectedIndex} Points
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Base:</span>
                  <span className="ml-2 font-mono text-foreground">
                    {selectedIndex * selectedIndex + 1}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Vertices:</span>
                  <span className="ml-2 font-mono text-foreground">
                    {selectedIndex * selectedIndex}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Divisor 1:</span>
                  <span className="ml-2 font-mono text-foreground">
                    {selectedIndex}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Divisor 2:</span>
                  <span className="ml-2 font-mono text-foreground">
                    {selectedIndex * selectedIndex - selectedIndex + 1}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="pt-4 border-t border-border">
              <h5 className="text-sm font-medium text-muted-foreground mb-2">
                Pattern Colors
              </h5>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#c41e3a]" 
                       style={{ boxShadow: '0 0 6px #c41e3a' }} />
                  <span className="text-sm">Division by {selectedIndex}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#d4af37]" 
                       style={{ boxShadow: '0 0 6px #d4af37' }} />
                  <span className="text-sm">
                    Division by {selectedIndex * selectedIndex - selectedIndex + 1}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                {selectedIndex === 3 ? (
                  <>
                    The <strong className="text-primary">Enneagram</strong> (S3) is the most well-known 
                    S-Gram, using base 10 with divisions by 3 and 7. The pattern 142857 from 1/7 
                    creates the characteristic six-pointed internal figure.
                  </>
                ) : selectedIndex === 1 ? (
                  <>
                    S1 is the simplest S-Gram with only 1 vertex. It represents the 
                    primordial unity before differentiation.
                  </>
                ) : selectedIndex === 2 ? (
                  <>
                    S2 uses base 5 with divisions by 2 and 3. The 4 vertices form 
                    simple patterns that introduce the paired structure.
                  </>
                ) : (
                  <>
                    S{selectedIndex} demonstrates the growth of pattern complexity as the 
                    number of vertices increases to {selectedIndex * selectedIndex}.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
