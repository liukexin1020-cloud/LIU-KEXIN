
import React, { useState, useEffect, useRef } from 'react';
import { Heart, Trash2, AlertCircle, X, Dog, Cat, Mail, MessageCircle, Sparkles, Scale } from 'lucide-react';
import { generateEchoThoughts, ThoughtPair } from './services/geminiService';

interface Bubble {
  id: string;
  data: ThoughtPair;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  state: 'moving' | 'shy1' | 'shy2' | 'exploding';
  clickCount: number;
  borderRadius: string;
  interimText: string | null;
}

interface Truth {
  id: string;
  x: number;
  y: number;
  text: string;
  chinese: string;
  isLeaving: boolean;
}

type FinalSequence = 'none' | 'meeting' | 'kiss' | 'cat-walk' | 'heart-drop' | 'big-bang';

const App: React.FC = () => {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [truths, setTruths] = useState<Truth[]>([]);
  const [guiltMsg, setGuiltMsg] = useState<string | null>(null);
  const [puppyMode, setPuppyMode] = useState(false);
  const [sequence, setSequence] = useState<FinalSequence>('none');
  const [loading, setLoading] = useState(false);
  const [cachedThoughts, setCachedThoughts] = useState<ThoughtPair[]>([]);
  
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    generateEchoThoughts().then(setCachedThoughts);
  }, []);

  // Movement Physics
  useEffect(() => {
    const interval = setInterval(() => {
      setBubbles(prev => prev.map(b => {
        if (b.state !== 'moving') return b;
        
        let nx = b.x + b.vx;
        let ny = b.y + b.vy;
        let nvx = b.vx;
        let nvy = b.vy;

        if (nx <= 5 || nx >= 95) nvx *= -1;
        if (ny <= 5 || ny >= 60) nvy *= -1;

        return { ...b, x: nx, y: ny, vx: nvx, vy: nvy };
      }));
    }, 60);
    return () => clearInterval(interval);
  }, []);

  const spawnFlood = async () => {
    if (loading) return;
    setLoading(true);
    let thoughts = [...cachedThoughts];
    if (thoughts.length < 10) {
      const more = await generateEchoThoughts();
      thoughts = [...thoughts, ...more];
    }

    const newBubbles: Bubble[] = Array.from({ length: 10 }).map(() => {
      const r1 = 40 + Math.random() * 40;
      const r2 = 40 + Math.random() * 40;
      const r3 = 40 + Math.random() * 40;
      const r4 = 40 + Math.random() * 40;
      const r5 = 40 + Math.random() * 40;
      const r6 = 40 + Math.random() * 40;
      const r7 = 40 + Math.random() * 40;
      const r8 = 40 + Math.random() * 40;

      return {
        id: Math.random().toString(36).substring(7),
        data: thoughts.pop() || cachedThoughts[0],
        x: 15 + Math.random() * 70,
        y: 10 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        size: 165 + Math.random() * 65, 
        color: ['bg-rose-50/95', 'bg-pink-100/90', 'bg-white/95'][Math.floor(Math.random() * 3)],
        state: 'moving',
        clickCount: 0,
        borderRadius: `${r1}% ${r2}% ${r3}% ${r4}% / ${r5}% ${r6}% ${r7}% ${r8}%`,
        interimText: null
      };
    });

    setCachedThoughts(thoughts);
    setBubbles(prev => [...prev, ...newBubbles]);
    setLoading(false);
  };

  const handlePop = (bubble: Bubble) => {
    if (puppyMode) {
      startFinalChoreography();
      return;
    }

    const nextCount = bubble.clickCount + 1;

    if (nextCount === 1) {
      setBubbles(prev => prev.map(b => b.id === bubble.id ? { 
        ...b, 
        state: 'shy1', 
        clickCount: nextCount,
        interimText: "I want to be alone for a while..." 
      } : b));
    } else if (nextCount === 2) {
      setBubbles(prev => prev.map(b => b.id === bubble.id ? { 
        ...b, 
        state: 'shy2', 
        clickCount: nextCount,
        interimText: "Give me some time, please!" 
      } : b));
    } else {
      setBubbles(prev => prev.map(b => b.id === bubble.id ? { ...b, state: 'exploding', interimText: "..." } : b));
      
      setTimeout(() => {
        const newTruth: Truth = {
          id: Math.random().toString(),
          x: bubble.x,
          y: bubble.y,
          text: bubble.data.honest,
          chinese: bubble.data.chinese,
          isLeaving: false
        };
        setTruths(prev => [...prev, newTruth]);
        setBubbles(prev => prev.filter(b => b.id !== bubble.id));
        
        setTimeout(() => {
          setTruths(prev => prev.map(t => t.id === newTruth.id ? { ...t, isLeaving: true } : t));
          setTimeout(() => {
            setTruths(prev => prev.filter(t => t.id !== newTruth.id));
          }, 1000);
        }, 1500); 
      }, 700);
    }
  };

  const triggerGuilt = (id: string) => {
    const guilts = [
      "你不爱我了吗？",
      "没有心的男人",
      "冷漠的男人",
      "大笨蛋，你怎么可以这样",
      "Hmph! You heartless man!",
      "I'm really mad now!"
    ];
    setGuiltMsg(guilts[Math.floor(Math.random() * guilts.length)]);
    setBubbles(prev => prev.filter(b => b.id !== id));
    setTimeout(() => setGuiltMsg(null), 2500);
  };

  const startFinalChoreography = () => {
    setPuppyMode(false);
    setSequence('meeting');
    
    setTimeout(() => setSequence('kiss'), 1500);
    setTimeout(() => setSequence('cat-walk'), 2500);
    setTimeout(() => setSequence('heart-drop'), 4000);
    setTimeout(() => {
      setSequence('big-bang');
      setBubbles([]);
      setTimeout(() => setSequence('none'), 6000);
    }, 5000);
  };

  return (
    <div ref={containerRef} className="relative h-screen w-screen overflow-hidden">
      
      {/* Background Central Scale Visual */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.08] pointer-events-none flex flex-col items-center">
        <div className="relative">
          <Scale className="w-[45rem] h-[45rem] text-rose-300" strokeWidth={0.5} />
          {/* Heart on left plate */}
          <Heart className="absolute left-[8%] top-[45%] w-32 h-32 text-rose-400 fill-rose-200 animate-bounce" />
          {/* Heart on right plate */}
          <Heart className="absolute right-[8%] top-[45%] w-32 h-32 text-rose-400 fill-rose-200 animate-bounce" style={{ animationDelay: '0.6s' }} />
        </div>
      </div>

      {/* Main Logo with Rotating Hearts around a Cat */}
      <div className="absolute top-10 left-10 flex items-center gap-6 z-[1000]">
        <div className="relative w-20 h-20 flex items-center justify-center">
          <div className="logo-ring absolute inset-0">
            {[...Array(6)].map((_, i) => (
              <Heart key={i} className="absolute w-5 h-5 text-rose-300 fill-rose-200" style={{ top: '50%', left: '50%', transform: `translate(-50%, -50%) rotate(${i * 60}deg) translateY(-32px)` }} />
            ))}
          </div>
          <div className="relative z-10 w-10 h-10 bg-white rounded-2xl shadow-lg border-2 border-rose-100 flex items-center justify-center">
            <Cat className="w-6 h-6 text-rose-400 fill-rose-300" />
          </div>
        </div>
        <div>
          <h1 className="text-2xl font-black text-gray-800 italic tracking-tighter">Love Echo</h1>
          <p className="text-[9px] font-black text-rose-400 uppercase tracking-[0.4em]">Shy Heart Beats</p>
        </div>
      </div>

      {/* Interaction sequence display */}
      {sequence !== 'none' && (
        <div className="fixed inset-0 z-[6000] flex items-center justify-center pointer-events-none">
          <div className="relative w-[800px] h-[500px] flex items-center justify-center">
            {sequence !== 'big-bang' && (
              <div className={`absolute left-[30%] bottom-20 ${sequence === 'meeting' ? 'dog-appear' : ''}`}>
                <Dog className="w-32 h-32 text-orange-300" />
                <div className="absolute -top-10 left-0 bg-white px-3 py-1 rounded-full shadow-md border border-rose-100 flex items-center gap-2">
                   <Mail className="w-4 h-4 text-rose-400" />
                   <span className="text-[10px] font-bold text-rose-400 uppercase tracking-tighter">Heart Letter</span>
                </div>
              </div>
            )}
            {(sequence === 'meeting' || sequence === 'kiss' || sequence === 'cat-walk') && (
              <div className={`absolute right-[30%] bottom-20 transition-all ${sequence === 'cat-walk' ? 'cat-leave' : ''}`}>
                <Cat className={`w-32 h-32 text-rose-300 ${sequence === 'cat-walk' ? 'scale-x-[-1]' : ''}`} />
                {sequence === 'kiss' && (
                  <div className="absolute -top-12 -left-8 animate-bounce">
                    <Heart className="w-16 h-16 text-rose-500 fill-rose-400" />
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] text-white font-black">CHUU!</span>
                  </div>
                )}
              </div>
            )}
            {sequence === 'heart-drop' && (
              <div className="absolute left-[34%] bottom-24 heart-drop-anim">
                <Heart className="w-20 h-20 text-rose-600 fill-rose-500" />
              </div>
            )}
            {sequence === 'big-bang' && (
              <div className="fixed inset-0 flex flex-col items-center justify-center bg-rose-50/50 backdrop-blur-2xl">
                <div className="final-explosion-text text-center px-6 w-full max-w-5xl">
                   <h2 className="text-[4.5rem] md:text-[6.5rem] font-black text-rose-500 italic leading-none drop-shadow-2xl">
                     I LOVE YOU TOO<br/>AAAAAAAAHHHHH!
                   </h2>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bubbles */}
      <div className="absolute inset-0">
        {bubbles.map(b => (
          <div 
            key={b.id} 
            onClick={() => handlePop(b)} 
            className={`bubble-container chat-bubble-style group flex items-center justify-center text-center p-10 cursor-pointer
              ${b.color} 
              ${b.state === 'shy1' ? 'bubble-shy-1' : ''} 
              ${b.state === 'shy2' ? 'bubble-shy-2' : ''}
              ${b.state === 'exploding' ? 'bubble-exploding' : ''}`} 
            style={{ 
              left: `${b.x}%`, 
              top: `${b.y}%`, 
              width: `${b.size}px`, 
              height: `${b.size}px`,
              borderRadius: b.borderRadius
            }}
          >
            {b.state === 'exploding' && Array.from({length: 30}).map((_, i) => (
               <div key={i} className="fine-particle" style={{
                 '--tx': `${(Math.random() - 0.5) * 600}px`,
                 '--ty': `${(Math.random() - 0.5) * 600}px`,
                 left: '50%', top: '50%'
               } as any}>
                 <Heart className="text-rose-400 fill-rose-200" size={8 + Math.random() * 12} />
               </div>
            ))}

            {b.state === 'moving' && (
              <button 
                onClick={(e) => { e.stopPropagation(); triggerGuilt(b.id); }} 
                className="absolute -top-3 -right-3 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-rose-200 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all transform hover:scale-125 z-20"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            <div className={`transition-opacity duration-300 ${b.state === 'exploding' ? 'opacity-0' : 'opacity-100'}`}>
              <p className="text-[17px] font-black text-rose-900 italic leading-tight px-3 mb-1">
                {b.data.tsundere}
              </p>
              {b.interimText && (
                <p className="text-[12px] font-bold text-rose-400 italic tracking-tight opacity-80 animate-pulse">
                  {b.interimText}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Truth Cards with Improved Cat Stealing Animation */}
      {truths.map(t => (
        <div 
          key={t.id} 
          className={`fixed z-[5000] transform -translate-x-1/2 -translate-y-1/2 ${t.isLeaving ? 'truth-stolen' : 'animate-appear'}`} 
          style={{ left: `${t.x}%`, top: `${t.y}%` }}
        >
          <div className="relative bg-white/95 backdrop-blur-3xl px-14 py-10 rounded-[4rem] shadow-2xl border-2 border-rose-100 text-center min-w-[340px]">
            {t.isLeaving && (
              <div className="absolute -left-16 -top-16 animate-bounce">
                 <Cat className="w-24 h-24 text-rose-500 fill-rose-200" />
                 <div className="absolute -top-6 -right-4 bg-white px-3 py-1 rounded-full shadow-sm text-[10px] font-black text-rose-500 uppercase rotate-12">Mine!</div>
              </div>
            )}
            <Sparkles className="w-8 h-8 text-rose-300 mx-auto mb-4 animate-pulse" />
            <p className="text-4xl font-black text-rose-500 italic mb-2 tracking-tighter">{t.text}</p>
            <p className="text-xl font-bold text-gray-400 tracking-wider">{t.chinese}</p>
          </div>
        </div>
      ))}

      {/* Guilt Message Box */}
      {guiltMsg && (
        <div className="fixed inset-0 flex items-center justify-center z-[5500] pointer-events-none">
          <div className="guilt-box bg-white/90 backdrop-blur-xl border-4 border-rose-200 px-16 py-10 rounded-[5rem] shadow-2xl text-center">
             <Heart className="w-12 h-12 text-rose-500 fill-rose-300 mx-auto mb-4 animate-bounce" />
             <p className="text-4xl font-black text-rose-600 italic tracking-tighter">{guiltMsg}</p>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-12 flex justify-center z-[7000]">
        <div className="bg-white/95 backdrop-blur-3xl px-8 py-4 rounded-[4rem] shadow-2xl border border-white/50 flex items-center gap-8">
          
          <button 
            onClick={() => setPuppyMode(!puppyMode)} 
            className={`flex flex-col items-center gap-1 p-4 rounded-3xl transition-all ${puppyMode ? 'bg-rose-400 text-white shadow-lg' : 'text-rose-200 hover:bg-rose-50'}`}
          >
            <Dog className="w-8 h-8" />
            <span className="text-[8px] font-black uppercase tracking-widest">Messenger</span>
          </button>

          <div className="w-[1px] h-10 bg-rose-50" />

          <button 
            onClick={spawnFlood} 
            disabled={loading} 
            className="group relative flex items-center gap-3 px-8 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-full transition-all active:scale-95 shadow-xl shadow-rose-100"
          >
            <AlertCircle className="w-6 h-6 group-hover:rotate-12 transition-transform" />
            <span className="font-black italic text-lg tracking-tighter">Don't click this！！！</span>
            {loading && <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-3 py-1 rounded-full text-[10px] animate-bounce">Summoning...</div>}
          </button>

          <button 
            onClick={() => { setBubbles([]); setTruths([]); setPuppyMode(false); }} 
            className="p-4 hover:bg-rose-50 text-rose-200 hover:text-rose-500 rounded-full transition-all"
          >
            <Trash2 className="w-7 h-7" />
          </button>
        </div>
      </div>

      {/* Sub-label Footer */}
      <div className="absolute bottom-4 w-full text-center pointer-events-none opacity-40">
        <p className="text-[10px] font-black text-rose-300 uppercase tracking-[1em]">
          catch my hearts
        </p>
      </div>

    </div>
  );
};

export default App;
