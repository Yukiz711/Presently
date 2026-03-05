import React, { useEffect, useRef, useState } from 'react';
import { Mic, Wind } from './Icons';

interface CandleInteractionProps {
  onBlowout: () => void;
  onListeningChange?: (listening: boolean, isExtinguished: boolean, displayVolume: number, startListening: () => void) => void;
}

const CandleInteraction: React.FC<CandleInteractionProps> = ({ onBlowout, onListeningChange }) => {
  const [listening, setListening] = useState(false);
  const [isExtinguished, setIsExtinguished] = useState(false);
  const [displayVolume, setDisplayVolume] = useState(0);
  
  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const volumeRef = useRef(0);
  const isExtinguishedRef = useRef(false);
  const displayUpdateRef = useRef(0); // throttle UI updates

  // Canvas Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  // --- AUDIO HANDLING ---
  // Use ScriptProcessorNode for direct PCM processing
  // This bypasses AnalyserNode bugs in Safari/WebKit
  const startListening = async () => {
    try {
      // On iOS, getUserMedia must be called from a user gesture handler — we're in onClick, so OK
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: false, 
          noiseSuppression: false, 
          autoGainControl: false 
        }, 
        video: false 
      });
      streamRef.current = stream;
      
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = ctx;
      
      // Resume (required on iOS/mobile)
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      
      sourceRef.current = ctx.createMediaStreamSource(stream);
      
      // ScriptProcessorNode: reads raw PCM samples directly — works on ALL browsers
      const processor = ctx.createScriptProcessor(2048, 1, 1);
      processorRef.current = processor;
      
      processor.onaudioprocess = (e: AudioProcessingEvent) => {
        if (isExtinguishedRef.current) return;
        
        const input = e.inputBuffer.getChannelData(0);
        
        // Calculate RMS (Root Mean Square) volume from raw samples
        let sumOfSquares = 0;
        let peak = 0;
        for (let i = 0; i < input.length; i++) {
          const sample = input[i];
          sumOfSquares += sample * sample;
          const absVal = Math.abs(sample);
          if (absVal > peak) peak = absVal;
        }
        const rms = Math.sqrt(sumOfSquares / input.length);
        
        // Scale to 0-128 range for compatibility with existing threshold logic
        // RMS for blowing is typically 0.01-0.15, peak can be 0.1-0.5
        const scaledVolume = Math.max(rms * 500, peak * 200);
        volumeRef.current = scaledVolume;
        
        // Throttle UI updates to ~10fps to prevent re-render storms
        const now = Date.now();
        if (now - displayUpdateRef.current > 100) {
          displayUpdateRef.current = now;
          setDisplayVolume(scaledVolume);
        }
      };
      
      // Connect: source -> processor -> destination (processor needs destination to fire)
      sourceRef.current.connect(processor);
      processor.connect(ctx.destination);
      
      setListening(true);
      console.log('[Candle] Mic started, AudioContext state:', ctx.state, 'sampleRate:', ctx.sampleRate);
    } catch (err) {
      console.error("Microphone access denied:", err);
      alert("Microphone needed for the ritual. Please tap the cake if mic doesn't work.");
    }
  };

  const stopListening = () => {
    if (processorRef.current) {
        processorRef.current.onaudioprocess = null;
        processorRef.current.disconnect();
        processorRef.current = null;
    }
    if (sourceRef.current) {
        sourceRef.current.disconnect();
        sourceRef.current = null;
    }
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
    }
    setListening(false);
  };

  // --- 3D PARTICLE SYSTEM ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas resolution
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    // Config - 3-tier luxurious cake
    const TIER1_RADIUS = 100; // Bottom tier (largest)
    const TIER1_HEIGHT = 35;
    const TIER2_RADIUS = 75;  // Middle tier
    const TIER2_HEIGHT = 30;
    const TIER3_RADIUS = 52;  // Top tier (smallest)
    const TIER3_HEIGHT = 25;
    const TOTAL_HEIGHT = TIER1_HEIGHT + TIER2_HEIGHT + TIER3_HEIGHT;
    const CENTER_X = rect.width / 2;
    const CENTER_Y = rect.height * 0.62;
    const SCALE_FACTOR = 2.2; // Global visual scale multiplier
    let rotation = 0;
    let rotationSpeed = 0.003; // Base speed
    let rotationTime = 0;
    let blowoutTimer = 0;

    // Particle Types
    interface Point3D { x: number; y: number; z: number; color: string; size: number; alpha: number; }
    
    // --- Generate 3-Tier Cake Particles ---
    const cakeParticles: Point3D[] = [];
    
    // Helper: generate tier body (cylindrical shell with fuzzy edges)
    const generateTier = (
      radius: number, height: number, yOffset: number, 
      baseColor: string, accentColor: string, trimColor: string
    ) => {
      // Body layers
      const layers = 10;
      for (let y = 0; y < layers; y++) {
        const yPos = yOffset + (y * (height / layers));
        const numPoints = 80;
        for (let i = 0; i < numPoints; i++) {
          const angle = (i / numPoints) * Math.PI * 2;
          const variance = Math.random() * 3;
          cakeParticles.push({
            x: Math.cos(angle) * (radius + variance),
            y: yPos,
            z: Math.sin(angle) * (radius + variance),
            color: Math.random() > 0.7 ? accentColor : baseColor,
            size: Math.random() * 1.125 + 0.375,
            alpha: Math.random() * 0.5 + 0.35
          });
        }
      }

      // Top surface (frosting pool)
      for (let i = 0; i < 120; i++) {
        const r = Math.sqrt(Math.random()) * radius;
        const theta = Math.random() * 2 * Math.PI;
        cakeParticles.push({
          x: r * Math.cos(theta),
          y: yOffset,
          z: r * Math.sin(theta),
          color: Math.random() > 0.6 ? '#ffffff' : accentColor,
          size: Math.random() * 0.9 + 0.225,
          alpha: Math.random() * 0.55 + 0.25
        });
      }

      // Decorative trim at top & bottom edges
      const trimPoints = 50;
      for (let i = 0; i < trimPoints; i++) {
        const angle = (i / trimPoints) * Math.PI * 2;
        // Top edge trim
        cakeParticles.push({
          x: Math.cos(angle) * (radius + 2),
          y: yOffset + 1,
          z: Math.sin(angle) * (radius + 2),
          color: trimColor,
          size: Math.random() * 1.5 + 0.75,
          alpha: Math.random() * 0.6 + 0.4
        });
        // Bottom edge trim
        cakeParticles.push({
          x: Math.cos(angle) * (radius + 2),
          y: yOffset + height - 1,
          z: Math.sin(angle) * (radius + 2),
          color: trimColor,
          size: Math.random() * 1.5 + 0.75,
          alpha: Math.random() * 0.6 + 0.4
        });
      }

      // Swag / drape decorations on the body
      const swagCount = 12;
      for (let s = 0; s < swagCount; s++) {
        const baseAngle = (s / swagCount) * Math.PI * 2;
        for (let j = 0; j < 8; j++) {
          const t = j / 7;
          const swagAngle = baseAngle + Math.sin(t * Math.PI) * 0.15;
          const droop = Math.sin(t * Math.PI) * 6;
          cakeParticles.push({
            x: Math.cos(swagAngle) * (radius + 3),
            y: yOffset + height * 0.3 + droop,
            z: Math.sin(swagAngle) * (radius + 3),
            color: trimColor,
            size: Math.random() * 1.125 + 0.6,
            alpha: Math.random() * 0.5 + 0.4
          });
        }
      }
    };

    // Y positioning: bottom is positive, top is negative
    const tier1Top = TOTAL_HEIGHT / 2 - TIER1_HEIGHT;
    const tier2Top = tier1Top - TIER2_HEIGHT;
    const tier3Top = tier2Top - TIER3_HEIGHT;

    // Bottom tier: deep burgundy/velvet with gold trim
    generateTier(TIER1_RADIUS, TIER1_HEIGHT, tier1Top, '#8b1a3a', '#c4456a', '#ffd700');
    // Middle tier: warm rose with pearl accents
    generateTier(TIER2_RADIUS, TIER2_HEIGHT, tier2Top, '#b44060', '#e890a0', '#fff8dc');
    // Top tier: cream/white with gold sparkle
    generateTier(TIER3_RADIUS, TIER3_HEIGHT, tier3Top, '#ffeedd', '#ffffff', '#ffd700');

    // Cake plate / base
    for (let i = 0; i < 100; i++) {
      const r = Math.sqrt(Math.random()) * (TIER1_RADIUS + 15);
      const theta = Math.random() * 2 * Math.PI;
      cakeParticles.push({
        x: r * Math.cos(theta),
        y: TOTAL_HEIGHT / 2 + 2,
        z: r * Math.sin(theta),
        color: Math.random() > 0.5 ? '#d4af37' : '#c5a028',
        size: Math.random() * 1.35 + 0.375,
        alpha: Math.random() * 0.4 + 0.3
      });
    }

    // 2. Flame System - gentle, warm flames
    class FlameParticle {
        x: number;
        y: number;
        z: number;
        vx: number;
        vy: number;
        vz: number;
        life: number;
        color: string;
        candleIndex: number;
        phase: number; // unique phase for smooth oscillation

        constructor(candleIndex: number, candlePos: {x: number, z: number}) {
            this.candleIndex = candleIndex;
            this.x = candlePos.x; 
            this.z = candlePos.z;
            this.y = tier3Top - 38; // Above the candle stick on top tier
            
            // Gentle fire physics - much less spread
            const spread = 0.12;
            this.vx = (Math.random() - 0.5) * spread;
            this.vy = -(Math.random() * 0.6 + 0.4); // Slower upward drift
            this.vz = (Math.random() - 0.5) * spread;
            
            this.life = 1;
            this.phase = Math.random() * Math.PI * 2;
            
            // Warm Fire colors
            const rand = Math.random();
            if (rand > 0.6) this.color = '255, 255, 210'; // Soft warm white core
            else if (rand > 0.3) this.color = '255, 210, 80'; // Warm gold middle
            else this.color = '255, 140, 40'; // Soft orange tip
        }

        update(wind: number, time: number) {
            this.y += this.vy;
            this.life -= 0.018;

            // Wind effect (from mic volume)
            if (wind > 8) {
                const windForce = Math.min(wind, 100) / 20;
                this.vx += (Math.random() - 0.5) * windForce;
                this.vz += (Math.random() - 0.5) * windForce;
                this.vy += (Math.random() - 0.5) * (windForce * 0.5); 
                this.life -= 0.05 * windForce;
            } else {
                // Multi-layered organic sway for natural flame flicker
                const t = time * 0.001;
                const p = this.phase;
                // Primary slow dance
                const sway1X = Math.sin(t * 1.7 + p) * 0.08;
                const sway1Z = Math.cos(t * 1.3 + p * 1.4) * 0.04;
                // Secondary faster flutter
                const sway2X = Math.sin(t * 4.1 + p * 2.7) * 0.03;
                const sway2Z = Math.cos(t * 3.7 + p * 1.9) * 0.02;
                // Tertiary micro-jitter for realism
                const jitterX = (Math.random() - 0.5) * 0.015;
                const jitterZ = (Math.random() - 0.5) * 0.01;
                
                this.x += sway1X + sway2X + jitterX;
                this.z += sway1Z + sway2Z + jitterZ;
                // Subtle vertical pulse
                this.vy += Math.sin(t * 3.0 + p) * 0.003;
            }

            this.x += this.vx;
            this.z += this.vz;
        }
    }

    let flames: FlameParticle[] = [];
    // 5 candles on top tier
    const candlePositions = [
        { x: 0, z: 0 },
        { x: TIER3_RADIUS * 0.4, z: TIER3_RADIUS * 0.15 },
        { x: -TIER3_RADIUS * 0.4, z: TIER3_RADIUS * 0.15 },
        { x: TIER3_RADIUS * 0.2, z: -TIER3_RADIUS * 0.3 },
        { x: -TIER3_RADIUS * 0.2, z: -TIER3_RADIUS * 0.3 },
    ];

    let lastTime = performance.now();

    // --- RENDER LOOP ---
    const render = () => {
        if (!canvasRef.current) return;
        
        // Delta time for frame-rate independent animation
        const now = performance.now();
        const dt = (now - lastTime) / 16.667; // Normalize to 60fps baseline
        lastTime = now;
        
        // Clear
        ctx.clearRect(0, 0, rect.width, rect.height);

        // Rotation - time-based smooth constant speed
        rotation += 0.022 * dt;
        const cos = Math.cos(rotation);
        const sin = Math.sin(rotation);

        // Project 3D Point to 2D Screen
        const project = (x: number, y: number, z: number) => {
            // Apply rotation around Y
            const rx = x * cos - z * sin;
            const rz = x * sin + z * cos;
            
            const fov = 350;
            const scale = fov / (fov + rz + 100);
            
            return {
                x2d: rx * scale * SCALE_FACTOR + CENTER_X,
                y2d: y * scale * SCALE_FACTOR + CENTER_Y,
                scale: scale * SCALE_FACTOR,
                z: rz
            };
        };

        // 1. Draw Cake (Stardust)
        // Sort for simple depth
        const renderedCake = cakeParticles.map(p => {
            const proj = project(p.x, p.y, p.z);
            return { ...p, ...proj };
        });
        renderedCake.sort((a, b) => b.z - a.z);

        renderedCake.forEach(p => {
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            const size = p.size * p.scale;
            ctx.beginPath();
            ctx.arc(p.x2d, p.y2d, size, 0, Math.PI * 2);
            ctx.fill();
        });

        // 2. Draw Candle Sticks (Glowing Lines)
        candlePositions.forEach(pos => {
            const rx = pos.x * cos - pos.z * sin;
            const rz = pos.x * sin + pos.z * cos;
            const fov = 350;
            const scale = fov / (fov + rz + 100);
            
            const x2d = rx * scale * SCALE_FACTOR + CENTER_X;
            const yBase = (tier3Top) * scale * SCALE_FACTOR + CENTER_Y;
            const yTop = (tier3Top - 38) * scale * SCALE_FACTOR + CENTER_Y;

            // Glow
            ctx.shadowBlur = 10;
            ctx.shadowColor = "rgba(255, 215, 0, 0.5)";
            
            ctx.lineWidth = 3.5 * scale * SCALE_FACTOR;
            ctx.strokeStyle = 'rgba(255, 255, 240, 0.9)';
            ctx.beginPath();
            ctx.moveTo(x2d, yBase);
            ctx.lineTo(x2d, yTop);
            ctx.stroke();
            
            ctx.shadowBlur = 0;
        });


        // 3. Flame Logic
        const volume = volumeRef.current;
        const BLOW_THRESHOLD = 5; // Very sensitive threshold

        if (blowoutTimer < 30) { 
            if (volume <= BLOW_THRESHOLD) { 
                // RECOVERY: Very slow decay so progress accumulates easily
                blowoutTimer = Math.max(0, blowoutTimer - 0.1);

                // Spawn new flame particles (keep candle lit)
                candlePositions.forEach((pos, idx) => {
                    for(let k=0; k<3; k++) { 
                        const fp = new FlameParticle(idx, {x: pos.x, z: pos.z});
                        flames.push(fp);
                    }
                });
            } else {
                // BLOWING: Increase timer based on volume intensity
                const gain = (volume - BLOW_THRESHOLD) * 1.5;
                blowoutTimer += Math.max(2, gain);
            }
        } else {
             if (!isExtinguishedRef.current) {
                 isExtinguishedRef.current = true;
                 setIsExtinguished(true);
                 setTimeout(onBlowout, 1500); 
             }
        }

        // Draw Flames - soft and warm
        const flameTime = Date.now();
        ctx.globalCompositeOperation = 'screen';
        for (let i = flames.length - 1; i >= 0; i--) {
            const p = flames[i];
            p.update(volume, flameTime);
            
            if (p.life <= 0) {
                flames.splice(i, 1);
                continue;
            }

            const proj = project(p.x, p.y, p.z);

            // Soft glow around each flame particle
            const baseSize = (2 + p.life * 2.5) * proj.scale;
            ctx.shadowBlur = 6 * proj.scale;
            ctx.shadowColor = `rgba(${p.color}, ${p.life * 0.5})`;
            ctx.fillStyle = `rgba(${p.color}, ${p.life * 0.85})`;
            
            ctx.beginPath();
            ctx.arc(proj.x2d, proj.y2d, baseSize, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.shadowBlur = 0;
        ctx.globalCompositeOperation = 'source-over';

        animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
        cancelAnimationFrame(animationRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExtinguished]); 

  // Cleanup on unmount
  useEffect(() => {
      return () => stopListening();
  }, []);

  // Notify parent component of state changes
  useEffect(() => {
      if (onListeningChange) {
          onListeningChange(listening, isExtinguished, displayVolume, startListening);
      }
  }, [listening, isExtinguished, displayVolume, onListeningChange]);

  return (
    <div className="flex flex-col items-center justify-center space-y-4 animate-fade-in relative z-20">
       {/* 3D Canvas Layer */}
       <div
         className="relative w-full h-[55vh] cursor-pointer transition-transform duration-300 active:scale-95"
         onClick={() => {
             volumeRef.current = 200;
             setTimeout(() => volumeRef.current = 0, 800);
         }}
       >
          <canvas ref={canvasRef} className="w-full h-full" />
       </div>
    </div>
  );
};

export default CandleInteraction;