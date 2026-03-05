import React, { useEffect, useRef } from 'react';

interface FireworksProps {
  interactive?: boolean;
}

const Fireworks: React.FC<FireworksProps> = ({ interactive = true }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Premium Color Palette: Gold, Champagne, Rose, Blush, Amber, Warm White
    const colors = ['#d4af37', '#e8607c', '#f472b6', '#c0392b', '#8b5cf6', '#f97316', '#191970'];

    // Shuffle bag for equal probability, no consecutive repeats
    let colorBag: string[] = [];
    let lastColor = '';

    const getNextColor = (): string => {
      if (colorBag.length === 0) {
        // Refill and shuffle
        colorBag = [...colors];
        for (let i = colorBag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [colorBag[i], colorBag[j]] = [colorBag[j], colorBag[i]];
        }
        // Ensure first of new bag differs from last of previous bag
        if (colorBag[0] === lastColor && colorBag.length > 1) {
          const swapIdx = 1 + Math.floor(Math.random() * (colorBag.length - 1));
          [colorBag[0], colorBag[swapIdx]] = [colorBag[swapIdx], colorBag[0]];
        }
      }
      const picked = colorBag.shift()!;
      lastColor = picked;
      return picked;
    };

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
      decay: number;

      constructor(x: number, y: number, color: string, isBigExplosion: boolean = false) {
        this.x = x;
        this.y = y;
        
        // Physics for explosion
        const angle = Math.random() * Math.PI * 2;
        // Vary speed based on explosion type
        const velocity = isBigExplosion 
            ? Math.random() * 7 + 1   // Slower, bigger explosion for user interaction
            : Math.random() * 3 + 0.5; // Slower for background

        // Add some friction/spread variation
        this.vx = Math.cos(angle) * velocity;
        this.vy = Math.sin(angle) * velocity;
        
        this.alpha = 1;
        this.color = color;
        // Faster decay so fireworks don't linger and overlap
        this.decay = Math.random() * 0.008 + 0.004; 
      }

      draw() {
        if (!ctx) return;
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      update() {
        this.vx *= 0.98; // Friction (less drag = slower deceleration)
        this.vy *= 0.98; // Friction
        this.vy += 0.06; // Gravity effect (gentler)
        
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
      }
    }

    let particles: Particle[] = [];
    // Cooldown timer: frames to wait before next background firework
    let cooldownFrames = 0;
    const MIN_COOLDOWN = 90;   // ~1.5s at 60fps
    const MAX_COOLDOWN = 180;  // ~3s at 60fps

    const createFirework = (x: number, y: number, isBig: boolean = false) => {
        const particleCount = isBig ? 120 : 40;
        const baseColor = isBig ? getNextColor() : colors[Math.floor(Math.random() * colors.length)];
        
        for (let i = 0; i < particleCount; i++) {
            // Mix base color with occasional gold sparkle
            const color = Math.random() > 0.9 ? '#fde68a' : baseColor;
            particles.push(new Particle(x, y, color, isBig));
        }
    };

    // Animation Loop
    let frameId = 0;
    
    const animate = () => {
      // Create trails by not clearing completely
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)'; // Adjust fade speed
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Lighter composite for glowing overlap effect
      ctx.globalCompositeOperation = 'lighter';

      // Background fireworks with cooldown — one at a time, spaced out
      if (cooldownFrames > 0) {
        cooldownFrames--;
      } else if (particles.length < 60) {
          createFirework(
              Math.random() * canvas.width, 
              Math.random() * canvas.height * 0.5
          );
          cooldownFrames = MIN_COOLDOWN + Math.floor(Math.random() * (MAX_COOLDOWN - MIN_COOLDOWN));
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (p.alpha > 0) {
          p.update();
          p.draw();
        } else {
          particles.splice(i, 1);
        }
      }

      frameId = requestAnimationFrame(animate);
    };

    animate();

    // Interaction Handlers — on document level so scrolling still works
    const handleMouseDown = (e: MouseEvent) => {
        if (!interactive) return;
        createFirework(e.clientX, e.clientY, true);
    };

    const handleTouchStart = (e: TouchEvent) => {
        if (!interactive) return;
        if (e.touches.length > 0) {
          createFirework(e.touches[0].clientX, e.touches[0].clientY, true);
        }
    };

    if (interactive) {
      document.addEventListener('mousedown', handleMouseDown);
      document.addEventListener('touchstart', handleTouchStart, { passive: true });
    }

    const handleResize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
        cancelAnimationFrame(frameId);
        if (interactive) {
          document.removeEventListener('mousedown', handleMouseDown);
          document.removeEventListener('touchstart', handleTouchStart);
        }
        window.removeEventListener('resize', handleResize);
    };
  }, [interactive]);

  return (
    <canvas 
      ref={canvasRef} 
      className={`fixed inset-0 z-50 mix-blend-screen pointer-events-none`}
    />
  );
};

export default Fireworks;