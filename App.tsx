import React, { useState, useCallback, useEffect, useRef } from 'react';
import { AVAILABLE_BLOCKS, REQUIRED_EQUATION } from './constants';
import { BlockData, SimulationParams, SimulationDataPoint } from './types';
import { Block } from './components/Block';
import { SimulationCanvas } from './components/SimulationCanvas';
import { Charts } from './components/Charts';
import { RefreshCw, Play, Trophy, HelpCircle, CheckCircle2, AlertCircle, Sparkles, Trash2 } from 'lucide-react';

const App: React.FC = () => {
  const [equation, setEquation] = useState<BlockData[]>([]);
  const [params, setParams] = useState<SimulationParams>({ velocity: 20, angle: 45, duration: 10 });
  const [isRunning, setIsRunning] = useState(false);
  const [simData, setSimData] = useState<SimulationDataPoint[]>([]);
  const [targetMode, setTargetMode] = useState(false);
  const [targetDistance, setTargetDistance] = useState<number>(0);
  const [score, setScore] = useState(0);
  const [showWinToast, setShowWinToast] = useState(false);
  
  // Ref for the builder container to calculate drop position
  const builderRef = useRef<HTMLDivElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDropInBuilder = (e: React.DragEvent) => {
    e.preventDefault();
    const dataStr = e.dataTransfer.getData('application/json');
    if (!dataStr) return;

    const { block, sourceIndex } = JSON.parse(dataStr);
    
    // Calculate insertion index based on horizontal position
    let targetIndex = equation.length;
    if (builderRef.current) {
      // Fix: Cast children to Element[] to avoid unknown type errors on getBoundingClientRect
      const children = Array.from(builderRef.current.children[0]?.children || []) as Element[];
      const mouseX = e.clientX;
      
      for (let i = 0; i < children.length; i++) {
        const rect = children[i].getBoundingClientRect();
        const childMidX = rect.left + rect.width / 2;
        if (mouseX < childMidX) {
          targetIndex = i;
          break;
        }
      }
    }

    setEquation((prev) => {
      const newEq = [...prev];
      
      // If it's an internal move
      if (sourceIndex !== -1) {
        const [movedItem] = newEq.splice(sourceIndex, 1);
        // If we removed an item before the target index, the target index shifts
        const finalTargetIndex = sourceIndex < targetIndex ? targetIndex - 1 : targetIndex;
        newEq.splice(finalTargetIndex, 0, movedItem);
      } else {
        // If it's a new piece from the sidebar
        newEq.splice(targetIndex, 0, block);
      }
      
      return newEq;
    });
  };

  const handleDropInSidebar = (e: React.DragEvent) => {
    e.preventDefault();
    const dataStr = e.dataTransfer.getData('application/json');
    if (!dataStr) return;

    const { sourceIndex } = JSON.parse(dataStr);
    
    // If the piece was dragged from the equation, remove it
    if (sourceIndex !== -1) {
      setEquation((prev) => {
        const newEq = [...prev];
        newEq.splice(sourceIndex, 1);
        return newEq;
      });
    }
  };

  const resetEquation = () => {
    setEquation([]);
    setIsRunning(false);
    setSimData([]);
  };

  const isValidEquation = useCallback(() => {
    if (equation.length !== REQUIRED_EQUATION.length) return false;
    return equation.every((block, index) => block.value === REQUIRED_EQUATION[index]);
  }, [equation]);

  const handleRun = () => {
    if (!isValidEquation()) return;
    setIsRunning(true);
    setShowWinToast(false);
  };

  const handleTargetHit = () => {
    if(!showWinToast) {
        setScore(prev => prev + 100);
        setShowWinToast(true);
        setTimeout(() => {
            generateNewTarget();
            setShowWinToast(false);
        }, 3000);
    }
  };

  const generateNewTarget = () => {
      setTargetDistance(Math.floor(Math.random() * 30) + 10);
  };

  useEffect(() => {
    if (targetMode && targetDistance === 0) generateNewTarget();
    if (!targetMode) setTargetDistance(0);
  }, [targetMode]);

  return (
    <div className="flex flex-col h-screen bg-[#F0F4F8] overflow-hidden">
      <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-slate-200 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#E0A8F1] rounded-2xl flex items-center justify-center text-black font-bold font-math shadow-lg border-2 border-[#C577DE] -rotate-3">
            Px
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">PhysiBlocks</h1>
            <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-purple-600 font-black uppercase tracking-widest">Physics Reimagined</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
            <button 
                onClick={() => setTargetMode(!targetMode)}
                className={`flex items-center gap-3 px-6 py-2.5 rounded-2xl text-sm font-bold transition-all shadow-md active:scale-95 ${targetMode ? 'bg-amber-400 text-amber-950' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
            >
                <Trophy size={18} className={targetMode ? "fill-amber-900" : ""} />
                {targetMode ? `SCORE: ${score}` : 'CHALLENGE MODE'}
            </button>
            <button className="p-2 text-slate-400 hover:text-purple-600 transition-all">
                <HelpCircle size={24} />
            </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR AS RETURN/TRASH ZONE */}
        <aside 
          onDragOver={handleDragOver}
          onDrop={handleDropInSidebar}
          className="w-80 bg-white border-r border-slate-200 flex flex-col shadow-xl z-10 transition-colors hover:bg-slate-50 group"
        >
          <div className="p-8 flex-1 overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Building Blocks</h2>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase">
                <Trash2 size={12} /> Drop to Remove
              </div>
            </div>
            
            <div className="space-y-12">
              <section>
                <h3 className="text-[10px] font-black text-purple-600 uppercase mb-6 tracking-widest border-b pb-2">Variables</h3>
                <div className="flex flex-col gap-6 items-center">
                  {AVAILABLE_BLOCKS.filter(b => b.category === 'variable').map(b => (
                    <Block key={b.id} block={b} />
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-[10px] font-black text-orange-600 uppercase mb-6 tracking-widest border-b pb-2">Components</h3>
                <div className="flex flex-col gap-6 items-center">
                  {AVAILABLE_BLOCKS.filter(b => b.category !== 'variable').map(b => (
                    <Block key={b.id} block={b} />
                  ))}
                </div>
              </section>
            </div>
          </div>
          
          <div className="p-6 bg-slate-900 text-white">
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
              <div className="flex items-center gap-2 mb-2 text-purple-400 font-black text-[10px] uppercase tracking-widest">
                <Sparkles size={14} /> Mission
              </div>
              <p className="text-xs text-slate-300 font-medium">Assemble your equation:</p>
              <div className="mt-2 font-math text-xl text-purple-400 font-bold text-center">x(t) = v cos(θ) t</div>
            </div>
          </div>
        </aside>

        <main className="flex-1 flex flex-col p-8 gap-8 overflow-y-auto">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-2xl font-black text-slate-800 flex items-center gap-4">
                Equation Builder
                {isValidEquation() ? (
                    <span className="text-xs font-black text-green-700 bg-green-100 px-4 py-1.5 rounded-full border-2 border-green-300 uppercase tracking-widest animate-bounce-short">
                        <CheckCircle2 size={14} className="inline mr-1" /> Perfect Snaps!
                    </span>
                ) : equation.length > 0 ? (
                    <span className="text-xs font-black text-red-500 bg-red-50 px-4 py-1.5 rounded-full border-2 border-red-200 uppercase tracking-widest">
                        <AlertCircle size={14} className="inline mr-1" /> Reorder Needed
                    </span>
                ) : null}
              </h3>
              <div className="flex gap-4">
                <button onClick={resetEquation} className="px-6 py-3 text-xs font-black text-slate-500 bg-slate-50 rounded-2xl hover:bg-slate-100 border-2 border-slate-200 uppercase tracking-widest transition-all active:scale-95 shadow-sm">
                  <RefreshCw size={20} />
                </button>
                <button 
                  onClick={handleRun}
                  disabled={!isValidEquation() || isRunning}
                  className={`px-12 py-3 text-xs font-black text-white rounded-2xl shadow-xl transition-all uppercase tracking-widest active:translate-y-1
                    ${isValidEquation() ? 'bg-purple-600 hover:bg-purple-700 hover:-translate-y-1' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
                >
                  Run Simulation
                </button>
              </div>
            </div>

            {/* MAGNETIC DROP ZONE WITH INSERTION LOGIC */}
            <div 
              ref={builderRef}
              onDragOver={handleDragOver}
              onDrop={handleDropInBuilder}
              className={`
                min-h-[200px] border-4 border-dashed rounded-[3.5rem] flex items-center p-12 transition-all duration-500 overflow-x-auto
                ${equation.length === 0 ? 'justify-center bg-slate-50 border-slate-200' : 'justify-start bg-slate-50/50 border-slate-200 shadow-inner'}
              `}
              style={{ gap: 0 }}
            >
              {equation.length === 0 ? (
                <div className="text-center opacity-30 select-none">
                  <Sparkles size={48} className="mx-auto mb-4 text-slate-400" />
                  <p className="font-black uppercase text-sm tracking-[0.4em] text-slate-500">Magnetic Snap Zone</p>
                </div>
              ) : (
                <div className="flex items-center h-full">
                    {equation.map((block, idx) => (
                      <div 
                        key={`${block.id}-${idx}`} 
                        className="animate-in fade-in zoom-in slide-in-from-left-4 duration-300 flex-shrink-0"
                        style={{
                            marginLeft: idx === 0 ? '0' : '-19px', 
                            zIndex: equation.length - idx
                        }}
                      >
                         <Block block={block} index={idx} />
                      </div>
                    ))}
                </div>
              )}
            </div>

            {isValidEquation() && (
              <div className="mt-12 pt-12 border-t-2 border-slate-100 flex flex-wrap gap-12 items-end animate-in slide-in-from-bottom-10 duration-700">
                <div className="flex flex-col gap-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] ml-2">Initial Velocity (v)</label>
                    <div className="flex items-center bg-white rounded-3xl border-4 border-slate-100 px-8 py-5 focus-within:border-purple-400 transition-all shadow-sm">
                        <input type="number" value={params.velocity} onChange={(e) => { setParams({...params, velocity: Number(e.target.value)}); setIsRunning(false); }} className="bg-transparent w-28 outline-none font-math text-4xl font-black text-slate-800" />
                        <span className="text-slate-400 font-black text-xs uppercase ml-6 border-l-2 pl-6 border-slate-100">M/S</span>
                    </div>
                </div>
                <div className="flex flex-col gap-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] ml-2">Launch Angle (θ)</label>
                    <div className="flex items-center bg-white rounded-3xl border-4 border-slate-100 px-8 py-5 focus-within:border-purple-400 transition-all shadow-sm">
                        <input type="number" value={params.angle} onChange={(e) => { setParams({...params, angle: Number(e.target.value)}); setIsRunning(false); }} className="bg-transparent w-28 outline-none font-math text-4xl font-black text-slate-800" />
                        <span className="text-slate-400 font-black text-xs uppercase ml-6 border-l-2 pl-6 border-slate-100">DEG</span>
                    </div>
                </div>
                <div className="ml-auto bg-slate-900 px-10 py-8 rounded-[3rem] shadow-2xl text-white border-b-8 border-slate-950 flex flex-col items-center min-w-[240px]">
                    <span className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em] mb-3">Predicted Impact</span>
                    <span className="font-math text-5xl font-black text-purple-400">
                        {((Math.pow(params.velocity, 2) * Math.sin(2 * params.angle * Math.PI / 180)) / 9.81).toFixed(2)} 
                        <span className="text-sm text-slate-500 font-black uppercase ml-4 tracking-widest">m</span>
                    </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-10 pb-24">
            <div className="h-[550px] relative rounded-[4rem] overflow-hidden shadow-2xl border-[12px] border-white bg-white">
                {showWinToast && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 bg-white p-12 rounded-[4rem] shadow-2xl flex flex-col items-center gap-6 animate-in zoom-in border-8 border-amber-400 scale-110">
                        <div className="bg-amber-100 p-6 rounded-full animate-bounce">
                          <Trophy size={80} className="text-amber-500" />
                        </div>
                        <div className="text-center font-black text-4xl text-slate-900 uppercase tracking-tighter">Perfect Impact!</div>
                    </div>
                )}
                <SimulationCanvas 
                    params={params} 
                    isRunning={isRunning} 
                    onSimulationUpdate={(data) => setSimData(data)}
                    targetDistance={targetMode ? targetDistance : undefined}
                    onHitTarget={handleTargetHit}
                />
            </div>

            {simData.length > 0 && (
                <div className="animate-in slide-in-from-bottom-12 duration-1000">
                    <Charts data={simData} />
                </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
