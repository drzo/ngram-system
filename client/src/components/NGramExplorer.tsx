import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { NGramDiagram, PatternLegend } from './NGramDiagram';
import { calculateNGram, getBaseInfo } from '@/lib/ngram-math';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface NGramExplorerProps {
  initialBase?: number;
  initialDivisor?: number;
}

export function NGramExplorer({
  initialBase = 10,
  initialDivisor = 7,
}: NGramExplorerProps) {
  const [base, setBase] = useState(initialBase);
  const [divisor, setDivisor] = useState(initialDivisor);
  const [highlightedPattern, setHighlightedPattern] = useState<number | null>(null);
  const [animateLines, setAnimateLines] = useState(true);
  
  const ngramData = useMemo(() => {
    const data = calculateNGram(base, divisor);
    setAnimateLines(true);
    return data;
  }, [base, divisor]);
  
  // Ensure divisor is valid when base changes
  const handleBaseChange = (newBase: number) => {
    setBase(newBase);
    if (divisor >= newBase) {
      setDivisor(newBase - 1);
    }
  };
  
  const handleDivisorChange = (newDivisor: number) => {
    setDivisor(newDivisor);
  };
  
  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="glass-panel rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Base control */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">
                Number Base
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="inline-block w-4 h-4 ml-2 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>The number base determines how many digits (0 to base-1) are available. 
                    Base 10 is our familiar decimal system.</p>
                  </TooltipContent>
                </Tooltip>
              </Label>
              <span className="font-mono text-primary text-lg">{base}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleBaseChange(Math.max(3, base - 1))}
                disabled={base <= 3}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Slider
                value={[base]}
                onValueChange={([v]) => handleBaseChange(v)}
                min={3}
                max={20}
                step={1}
                className="flex-1"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleBaseChange(Math.min(20, base + 1))}
                disabled={base >= 20}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{getBaseInfo(base)}</p>
          </div>
          
          {/* Divisor control */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">
                Divisor
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="inline-block w-4 h-4 ml-2 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>The divisor creates repeating patterns when dividing. 
                    For example, 1/7 in base 10 gives 0.142857...</p>
                  </TooltipContent>
                </Tooltip>
              </Label>
              <span className="font-mono text-primary text-lg">{divisor}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleDivisorChange(Math.max(2, divisor - 1))}
                disabled={divisor <= 2}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Slider
                value={[divisor]}
                onValueChange={([v]) => handleDivisorChange(v)}
                min={2}
                max={base - 1}
                step={1}
                className="flex-1"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleDivisorChange(Math.min(base - 1, divisor + 1))}
                disabled={divisor >= base - 1}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Division by {divisor} in base {base}
            </p>
          </div>
        </div>
        
        {/* Quick presets */}
        <div className="mt-6 pt-4 border-t border-border">
          <Label className="text-sm font-medium mb-3 block">Quick Presets</Label>
          <div className="flex flex-wrap gap-2">
            {[
              { base: 10, divisor: 7, label: 'Enneagram (10/7)' },
              { base: 10, divisor: 3, label: 'Base 10 ÷ 3' },
              { base: 5, divisor: 3, label: 'Base 5 ÷ 3' },
              { base: 17, divisor: 13, label: 'S4 (17/13)' },
              { base: 7, divisor: 5, label: 'Base 7 ÷ 5' },
              { base: 12, divisor: 7, label: 'Base 12 ÷ 7' },
            ].map((preset) => (
              <Button
                key={`${preset.base}-${preset.divisor}`}
                variant={base === preset.base && divisor === preset.divisor ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setBase(preset.base);
                  setDivisor(preset.divisor);
                }}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main diagram */}
        <div className="lg:col-span-2 glass-panel rounded-xl p-6 flex items-center justify-center">
          <motion.div
            key={`${base}-${divisor}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <NGramDiagram
              data={ngramData}
              size={Math.min(450, window.innerWidth - 100)}
              showLabels
              animateLines={animateLines}
              highlightedPattern={highlightedPattern}
              onPatternHover={setHighlightedPattern}
            />
          </motion.div>
        </div>
        
        {/* Pattern legend */}
        <div className="glass-panel rounded-xl p-6">
          <h3 className="text-lg font-semibold text-primary mb-4">
            Repeating Patterns
          </h3>
          <PatternLegend
            patterns={ngramData.patterns}
            highlightedPattern={highlightedPattern}
            onPatternHover={setHighlightedPattern}
            base={base}
          />
          
          {ngramData.patterns.length > 0 && (
            <div className="mt-6 pt-4 border-t border-border">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">
                Statistics
              </h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total patterns:</span>
                  <span className="font-mono">{ngramData.patterns.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Vertices used:</span>
                  <span className="font-mono">
                    {new Set(ngramData.patterns.flatMap(p => p.digits)).size}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Max pattern length:</span>
                  <span className="font-mono">
                    {Math.max(...ngramData.patterns.map(p => p.length), 0)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
