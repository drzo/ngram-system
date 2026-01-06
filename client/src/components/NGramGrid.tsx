import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { NGramDiagram } from './NGramDiagram';
import { calculateNGram } from '@/lib/ngram-math';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

interface NGramGridProps {
  mode: 'by-base' | 'by-divisor' | 'paired';
}

export function NGramGrid({ mode }: NGramGridProps) {
  const [selectedBase, setSelectedBase] = useState(10);
  const [selectedDivisor, setSelectedDivisor] = useState(7);
  
  const gridData = useMemo(() => {
    if (mode === 'by-base') {
      // Show all divisors for a given base
      const items = [];
      for (let d = 2; d < selectedBase; d++) {
        items.push(calculateNGram(selectedBase, d));
      }
      return items;
    } else if (mode === 'by-divisor') {
      // Show a divisor across multiple bases
      const items = [];
      for (let b = selectedDivisor + 1; b <= selectedDivisor + 8; b++) {
        items.push(calculateNGram(b, selectedDivisor));
      }
      return items;
    } else {
      // Paired N-Grams for odd bases
      const items = [];
      for (let b = 3; b <= 13; b += 2) {
        // For odd base b, paired divisors are d and (b-1-d)
        for (let d = 2; d <= Math.floor((b - 1) / 2); d++) {
          const pairedD = b - 1 - d;
          items.push({
            base: b,
            divisor1: d,
            divisor2: pairedD,
            data1: calculateNGram(b, d),
            data2: calculateNGram(b, pairedD),
          });
        }
      }
      return items;
    }
  }, [mode, selectedBase, selectedDivisor]);
  
  return (
    <div className="space-y-6">
      {/* Controls based on mode */}
      <div className="glass-panel rounded-xl p-4">
        {mode === 'by-base' && (
          <div className="flex items-center gap-4">
            <Label className="text-sm font-medium whitespace-nowrap">
              Base:
            </Label>
            <Slider
              value={[selectedBase]}
              onValueChange={([v]) => setSelectedBase(v)}
              min={3}
              max={15}
              step={1}
              className="flex-1 max-w-xs"
            />
            <span className="font-mono text-primary w-8">{selectedBase}</span>
          </div>
        )}
        
        {mode === 'by-divisor' && (
          <div className="flex items-center gap-4">
            <Label className="text-sm font-medium whitespace-nowrap">
              Divisor:
            </Label>
            <Slider
              value={[selectedDivisor]}
              onValueChange={([v]) => setSelectedDivisor(v)}
              min={2}
              max={9}
              step={1}
              className="flex-1 max-w-xs"
            />
            <span className="font-mono text-primary w-8">{selectedDivisor}</span>
          </div>
        )}
        
        {mode === 'paired' && (
          <p className="text-sm text-muted-foreground">
            Paired N-Grams show complementary divisors that together use all digits exactly once.
            For odd base b, divisors d and (b-1-d) form a pair.
          </p>
        )}
      </div>
      
      {/* Grid display */}
      {mode === 'paired' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(gridData as any[]).map((item, index) => (
            <motion.div
              key={`${item.base}-${item.divisor1}-${item.divisor2}`}
              className="glass-panel rounded-xl p-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="text-center mb-2">
                <span className="text-sm font-medium text-primary">
                  Base {item.base}
                </span>
                <span className="text-xs text-muted-foreground ml-2">
                  ({item.divisor1} & {item.divisor2})
                </span>
              </div>
              <div className="flex justify-center items-center gap-2">
                {/* Combined view - overlay both patterns */}
                <div className="relative">
                  <NGramDiagram
                    data={item.data1}
                    size={140}
                    showLabels={false}
                    animateLines={false}
                  />
                  <div className="absolute inset-0 opacity-70">
                    <NGramDiagram
                      data={item.data2}
                      size={140}
                      showLabels={false}
                      animateLines={false}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {(gridData as any[]).map((data, index) => (
            <motion.div
              key={`${data.base}-${data.divisor}`}
              className="glass-panel rounded-xl p-3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
            >
              <div className="text-center mb-2">
                <span className="text-xs font-mono text-muted-foreground">
                  {mode === 'by-base' ? `÷${data.divisor}` : `Base ${data.base}`}
                </span>
              </div>
              <div className="flex justify-center">
                <NGramDiagram
                  data={data}
                  size={100}
                  showLabels={false}
                  animateLines={false}
                />
              </div>
              {data.grayedOut && (
                <div className="text-center mt-1">
                  <span className="text-xs text-muted-foreground italic">
                    shared factors
                  </span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// Component for showing the classic base-by-divisor table
export function NGramTable() {
  const [maxBase, setMaxBase] = useState(12);
  
  const tableData = useMemo(() => {
    const rows = [];
    for (let base = 3; base <= maxBase; base++) {
      const row = [];
      for (let divisor = 2; divisor < base; divisor++) {
        row.push(calculateNGram(base, divisor));
      }
      rows.push({ base, items: row });
    }
    return rows;
  }, [maxBase]);
  
  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-xl p-4">
        <div className="flex items-center gap-4">
          <Label className="text-sm font-medium whitespace-nowrap">
            Max Base:
          </Label>
          <Slider
            value={[maxBase]}
            onValueChange={([v]) => setMaxBase(v)}
            min={5}
            max={15}
            step={1}
            className="flex-1 max-w-xs"
          />
          <span className="font-mono text-primary w-8">{maxBase}</span>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          {tableData.map((row, rowIndex) => (
            <motion.div
              key={row.base}
              className="flex items-center gap-2 mb-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: rowIndex * 0.05 }}
            >
              <div className="w-16 text-right pr-2 font-mono text-sm text-primary">
                Base {row.base}
              </div>
              <div className="flex gap-2">
                {row.items.map((data, colIndex) => (
                  <div
                    key={`${row.base}-${data.divisor}`}
                    className="glass-panel rounded-lg p-1"
                    title={`Base ${row.base} ÷ ${data.divisor}`}
                  >
                    <NGramDiagram
                      data={data}
                      size={60}
                      showLabels={false}
                      animateLines={false}
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      
      {/* Column headers */}
      <div className="flex items-center gap-2 mt-4 ml-16">
        {Array.from({ length: maxBase - 2 }, (_, i) => i + 2).map((d) => (
          <div
            key={d}
            className="w-[68px] text-center font-mono text-xs text-muted-foreground"
          >
            ÷{d}
          </div>
        ))}
      </div>
    </div>
  );
}
