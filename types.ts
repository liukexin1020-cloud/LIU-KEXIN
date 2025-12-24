
export interface EchoThought {
  id: string;
  content: string;
  timestamp: number;
}

// Added WarmTip interface to fix the missing export error in TipCard.tsx
export interface WarmTip {
  id: string;
  content: string;
  x: number;
  y: number;
  zIndex: number;
  rotation: number;
  color: string;
}