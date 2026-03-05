import React from 'react';

// Bokeh candlelight spots — fewer, larger, organic shapes
const BOKEH_SPOTS = [
  { x: 8, y: 12, w: 45, h: 38, rot: 15, opacity: 0.5, duration: 8 },
  { x: 18, y: 55, w: 30, h: 26, rot: -20, opacity: 0.55, duration: 7.5 },
  { x: 30, y: 25, w: 50, h: 42, rot: 35, opacity: 0.45, duration: 9 },
  { x: 42, y: 70, w: 36, h: 30, rot: -10, opacity: 0.5, duration: 7 },
  { x: 55, y: 15, w: 42, h: 36, rot: 25, opacity: 0.55, duration: 8.5 },
  { x: 62, y: 50, w: 55, h: 48, rot: -30, opacity: 0.4, duration: 9.5 },
  { x: 75, y: 80, w: 44, h: 38, rot: 40, opacity: 0.45, duration: 8 },
  { x: 85, y: 30, w: 32, h: 28, rot: -15, opacity: 0.6, duration: 7 },
  { x: 92, y: 65, w: 50, h: 44, rot: 20, opacity: 0.4, duration: 9 },
  { x: 10, y: 85, w: 28, h: 24, rot: -35, opacity: 0.6, duration: 6.5 },
  { x: 48, y: 40, w: 20, h: 18, rot: 10, opacity: 0.65, duration: 6 },
  { x: 70, y: 10, w: 40, h: 34, rot: -25, opacity: 0.5, duration: 8 },
  { x: 35, y: 90, w: 36, h: 32, rot: 30, opacity: 0.45, duration: 7.5 },
  { x: 80, y: 50, w: 24, h: 20, rot: -40, opacity: 0.6, duration: 7 },
  { x: 5, y: 40, w: 18, h: 16, rot: 5, opacity: 0.65, duration: 6 },
];

const BokehLights: React.FC<{ fixed?: boolean }> = ({ fixed = false }) => (
  <div className={`${fixed ? 'fixed' : 'absolute'} inset-0 pointer-events-none overflow-hidden z-0`}>
    {BOKEH_SPOTS.map((spot, i) => (
      <div
        key={i}
        className="absolute"
        style={{
          left: `${spot.x}%`,
          top: `${spot.y}%`,
          width: `${spot.w}px`,
          height: `${spot.h}px`,
          opacity: spot.opacity,
          borderRadius: '45% 55% 50% 50% / 55% 45% 55% 45%',
          transform: `rotate(${spot.rot}deg)`,
          background: `radial-gradient(ellipse, rgba(255,220,120,0.75) 0%, rgba(255,195,80,0.5) 40%, rgba(255,175,50,0.18) 70%, rgba(255,165,40,0) 100%)`,
          filter: `blur(${spot.w * 0.03}px)`,
          animation: `bokehFloat${i % 4} ${spot.duration}s ease-in-out infinite alternate`,
        }}
      />
    ))}
    <style>{`
      @keyframes bokehFloat0 { 0% { transform: translate(0, 0) scale(1); } 100% { transform: translate(12px, -18px) scale(1.15); } }
      @keyframes bokehFloat1 { 0% { transform: translate(0, 0) scale(1); } 100% { transform: translate(-15px, 10px) scale(0.85); } }
      @keyframes bokehFloat2 { 0% { transform: translate(0, 0) scale(1); } 100% { transform: translate(8px, 20px) scale(1.2); } }
      @keyframes bokehFloat3 { 0% { transform: translate(0, 0) scale(1); } 100% { transform: translate(-10px, -12px) scale(0.9); } }
    `}</style>
  </div>
);

export default BokehLights;
