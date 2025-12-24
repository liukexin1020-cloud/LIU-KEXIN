
import React, { useState, useEffect, useMemo } from 'react';
import { X, Heart, GripHorizontal, Sparkles } from 'lucide-react';
import { WarmTip } from '../types';

interface TipCardProps {
  tip: WarmTip;
  onClose: () => void;
  onFocus: () => void;
}

const TipCard: React.FC<TipCardProps> = ({ tip, onClose, onFocus }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [position, setPosition] = useState({ x: tip.x, y: tip.y });
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 600,
      y: (Math.random() - 0.5) * 600,
      size: 15 + Math.random() * 25,
      delay: Math.random() * 0.1
    }));
  }, []);

  const guiltMessages = ["Don't you love me?!", "You're leaving me?!", "Whatever! Be that way!", "Hmph, fine!", "Baka! Don't go!"];
  const randomGuilt = useMemo(() => guiltMessages[Math.floor(Math.random() * guiltMessages.length)], []);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isClosing) return;
    onFocus();
    setIsDragging(true);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    const newX = ((e.clientX - offset.x) / window.innerWidth) * 100;
    const newY = ((e.clientY - offset.y) / window.innerHeight) * 100;
    setPosition({ x: newX, y: newY });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(onClose, 800);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div 
      className={`absolute select-none group ${isDragging ? 'z-[10000] scale-105' : 'animate-appear'}`}
      style={{ 
        left: `${position.x}%`, top: `${position.y}%`, zIndex: tip.zIndex,
        '--rot': `${tip.rotation}deg`
      } as React.CSSProperties}
      onMouseDown={onFocus}
    >
      {isClosing && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="guilt-msg absolute -top-12 whitespace-nowrap text-rose-600 font-black text-xl italic drop-shadow-sm">
            {randomGuilt}
          </div>
          {particles.map((p) => (
            <div key={p.id} className="particle" style={{
              '--tw-translate-x': `${p.x}px`, '--tw-translate-y': `${p.y}px`, animationDelay: `${p.delay}s`
            } as React.CSSProperties}>
              <Heart className="text-pink-400 fill-pink-300 shadow-sm" size={p.size} />
            </div>
          ))}
        </div>
      )}

      <div 
        className={`relative w-64 min-h-[120px] border-2 shadow-xl rounded-[2.5rem] overflow-hidden backdrop-blur-xl animate-wobble
          ${tip.color} 
          ${isDragging ? 'shadow-2xl scale-110' : 'cursor-grab hover:border-rose-400 transition-all duration-300'}
          ${isClosing ? 'animate-implode' : ''}`}
        style={{ 
          animationDelay: `${(tip.id.charCodeAt(0) % 5) * 0.5}s`,
          animationDuration: `${4 + (tip.id.charCodeAt(1) % 3)}s`
        }}
      >
        <div className="h-10 flex items-center justify-between px-5 border-b border-black/5 bg-white/60" onMouseDown={handleMouseDown}>
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Pout</span>
          </div>
          <button onClick={handleClose} className="p-1.5 hover:bg-rose-500 hover:text-white rounded-full transition-all text-gray-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-7 flex flex-col items-center justify-center text-center">
          <p className="text-[19px] text-gray-800 leading-tight font-black italic tracking-tighter">
            "{tip.content}"
          </p>
          <GripHorizontal className="w-5 h-5 text-rose-400/10 mt-5 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-white/30 rounded-full blur-xl" />
        <div className="absolute top-2 right-4 opacity-10 pointer-events-none">
           <Sparkles className="w-6 h-6 text-rose-600" />
        </div>
      </div>
    </div>
  );
};

export default TipCard;
