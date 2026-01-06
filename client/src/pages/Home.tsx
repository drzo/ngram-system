import { useState } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Starfield } from '@/components/Starfield';
import { NGramExplorer } from '@/components/NGramExplorer';
import { SGramSequenceView } from '@/components/SGramSequence';
import { NGramGrid, NGramTable } from '@/components/NGramGrid';
import { 
  Circle, 
  Grid3X3, 
  Layers, 
  BookOpen,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export default function Home() {
  const [selectedSGram, setSelectedSGram] = useState(3);
  
  return (
    <div className="min-h-screen relative">
      <Starfield />
      
      {/* Header */}
      <header className="relative z-10 py-8 px-4">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary mb-4 tracking-wide">
              N-Gram System
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Explore the geometric patterns formed by repeating decimal sequences 
              in various number bases
            </p>
          </motion.div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="relative z-10 pb-16">
        <div className="container">
          <Tabs defaultValue="explorer" className="space-y-8">
            <TabsList className="glass-panel w-full justify-start overflow-x-auto flex-wrap h-auto p-2 gap-2">
              <TabsTrigger value="explorer" className="flex items-center gap-2">
                <Circle className="w-4 h-4" />
                <span className="hidden sm:inline">Explorer</span>
              </TabsTrigger>
              <TabsTrigger value="sgrams" className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">S-Grams</span>
              </TabsTrigger>
              <TabsTrigger value="grid" className="flex items-center gap-2">
                <Grid3X3 className="w-4 h-4" />
                <span className="hidden sm:inline">Grid View</span>
              </TabsTrigger>
              <TabsTrigger value="table" className="flex items-center gap-2">
                <Layers className="w-4 h-4" />
                <span className="hidden sm:inline">Table</span>
              </TabsTrigger>
              <TabsTrigger value="about" className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">About</span>
              </TabsTrigger>
            </TabsList>
            
            {/* Explorer Tab */}
            <TabsContent value="explorer">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold text-primary mb-2">
                    Interactive N-Gram Explorer
                  </h2>
                  <p className="text-muted-foreground">
                    Adjust the base and divisor to see how repeating decimal patterns 
                    form geometric figures. Each colored line represents a unique 
                    repeating sequence.
                  </p>
                </div>
                <NGramExplorer initialBase={10} initialDivisor={7} />
              </motion.div>
            </TabsContent>
            
            {/* S-Grams Tab */}
            <TabsContent value="sgrams">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <SGramSequenceView
                  selectedIndex={selectedSGram}
                  onSelectIndex={setSelectedSGram}
                />
              </motion.div>
            </TabsContent>
            
            {/* Grid View Tab */}
            <TabsContent value="grid">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <Tabs defaultValue="by-base" className="space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <h2 className="text-2xl font-semibold text-primary mb-2">
                        N-Gram Grid
                      </h2>
                      <p className="text-muted-foreground">
                        View multiple N-Grams organized by base or divisor
                      </p>
                    </div>
                    <TabsList className="glass-panel">
                      <TabsTrigger value="by-base">By Base</TabsTrigger>
                      <TabsTrigger value="by-divisor">By Divisor</TabsTrigger>
                      <TabsTrigger value="paired">Paired</TabsTrigger>
                    </TabsList>
                  </div>
                  
                  <TabsContent value="by-base">
                    <NGramGrid mode="by-base" />
                  </TabsContent>
                  <TabsContent value="by-divisor">
                    <NGramGrid mode="by-divisor" />
                  </TabsContent>
                  <TabsContent value="paired">
                    <NGramGrid mode="paired" />
                  </TabsContent>
                </Tabs>
              </motion.div>
            </TabsContent>
            
            {/* Table Tab */}
            <TabsContent value="table">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold text-primary mb-2">
                    N-Gram Table
                  </h2>
                  <p className="text-muted-foreground">
                    A comprehensive view showing all N-Grams organized by base (rows) 
                    and divisor (columns)
                  </p>
                </div>
                <NGramTable />
              </motion.div>
            </TabsContent>
            
            {/* About Tab */}
            <TabsContent value="about">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="max-w-4xl mx-auto"
              >
                <div className="glass-panel rounded-xl p-8 space-y-8">
                  <div>
                    <h2 className="text-3xl font-semibold text-primary mb-4">
                      About N-Grams
                    </h2>
                    <p className="text-foreground leading-relaxed mb-4">
                      N-Grams are geometric visualizations of the repeating decimal patterns 
                      that form when dividing integers in various number bases. The most 
                      famous example is the <strong className="text-primary">Enneagram</strong>, 
                      which shows the patterns formed by division in base 10 (decimal).
                    </p>
                    <p className="text-foreground leading-relaxed">
                      Each N-Gram consists of a circle with vertices representing the digits 
                      0 through (base-1). Lines connect vertices according to the sequence 
                      of digits in repeating decimal fractions.
                    </p>
                  </div>
                  
                  <Accordion type="single" collapsible className="space-y-2">
                    <AccordionItem value="how-it-works" className="border-border">
                      <AccordionTrigger className="text-lg font-medium">
                        How It Works
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground space-y-3">
                        <p>
                          When you divide 1 by 7 in base 10, you get 0.142857142857... 
                          The sequence 142857 repeats infinitely. In an N-Gram, we draw 
                          lines connecting these digits in order: 1→4→2→8→5→7→1.
                        </p>
                        <p>
                          Different fractions (1/7, 2/7, 3/7, etc.) produce the same 
                          pattern but start at different points. This is why each divisor 
                          produces a limited number of unique patterns.
                        </p>
                        <p>
                          When the divisor shares prime factors with the base, the 
                          division terminates (doesn't repeat), so those N-Grams appear 
                          "grayed out" with no internal patterns.
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                    
                    <AccordionItem value="sgrams" className="border-border">
                      <AccordionTrigger className="text-lg font-medium">
                        S-Grams (Second Power N-Grams)
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground space-y-3">
                        <p>
                          S-Grams are a special sequence of paired N-Grams discovered by 
                          exploring the relationship between number bases and their divisors.
                        </p>
                        <p>
                          The sequence follows: S1 (base 2), S2 (base 5), S3 (base 10), 
                          S4 (base 17), S5 (base 26)... where S<sub>n</sub> uses base n²+1.
                        </p>
                        <p>
                          Each S-Gram has a pair of complementary divisors: n and n²-n+1. 
                          Together, these divisors' patterns touch every vertex exactly once 
                          (except the top point which appears in all patterns).
                        </p>
                        <p>
                          S3 is the famous <strong>Enneagram</strong> (9-pointed figure) 
                          using base 10 with divisors 3 and 7.
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                    
                    <AccordionItem value="mathematical-basis" className="border-border">
                      <AccordionTrigger className="text-lg font-medium">
                        Mathematical Basis
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground space-y-3">
                        <p>
                          The patterns in N-Grams arise from modular arithmetic. When 
                          computing 1/d in base b, each digit is determined by the 
                          remainder when multiplying by b and dividing by d.
                        </p>
                        <p>
                          The length of repeating patterns is related to the 
                          <em> multiplicative order</em> of the base modulo the divisor. 
                          This is why patterns of length 6 are so common in base 10 
                          (since 10 has order 6 modulo 7).
                        </p>
                        <p>
                          When gcd(base, divisor) &gt; 1, the shared prime factors cause 
                          the division to eventually terminate, producing no repeating pattern.
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                    
                    <AccordionItem value="applications" className="border-border">
                      <AccordionTrigger className="text-lg font-medium">
                        Applications & Connections
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground space-y-3">
                        <p>
                          N-Grams connect to various fields including:
                        </p>
                        <ul className="list-disc list-inside space-y-1 ml-2">
                          <li>Number theory and modular arithmetic</li>
                          <li>Cyclic groups and group theory</li>
                          <li>Cryptography (primitive roots)</li>
                          <li>Systems theory and organizational structures</li>
                          <li>Sacred geometry and symbolic systems</li>
                        </ul>
                        <p>
                          The Enneagram in particular has been used in personality 
                          typology and organizational development, though its mathematical 
                          origins in repeating decimals are often overlooked.
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                  
                  <div className="pt-4 border-t border-border">
                    <h3 className="text-lg font-medium text-primary mb-3">
                      References
                    </h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>
                        • Sigurd Andersen's N-Grams exploration at solbakkn.com
                      </li>
                      <li>
                        • Anthony Blake's work on the 16-gram and S-Grams
                      </li>
                      <li>
                        • Shane Roberts' Rotagram Systems
                      </li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="relative z-10 py-6 border-t border-border">
        <div className="container">
          <div className="text-center text-sm text-muted-foreground">
            <p>
              N-Gram System Visualizer — Exploring the geometry of repeating decimals
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
