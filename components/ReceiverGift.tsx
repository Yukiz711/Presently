import React, { useState, useRef, useEffect } from 'react';
import { GiftData, GiftStage } from '../types';
import { generateBlessing } from '../services/geminiService';
import { initAudio, playUnwrapSound, playBlowSound, playCelebrationSound } from '../services/audioService';
import CandleInteraction from './CandleInteraction';
import Fireworks from './Fireworks';
import { Share2, Sparkles, Volume2, VolumeX, Mic, Wind } from './Icons';
import BokehLights from './BokehLights';
import { getFullUrl } from '../constants';

interface ReceiverGiftProps {
  data: GiftData;
}

const ReceiverGift: React.FC<ReceiverGiftProps> = ({ data }) => {
  const [stage, setStage] = useState<GiftStage>(GiftStage.LOCKED);
  const [isOpening, setIsOpening] = useState(false);
  const [lightsOff, setLightsOff] = useState(false);
  const [wish, setWish] = useState('');
  const [blessing, setBlessing] = useState('');
  const [isGeneratingBlessing, setIsGeneratingBlessing] = useState(false);

  // Candle microphone state
  const [candleListening, setCandleListening] = useState(false);
  const [candleIsExtinguished, setCandleIsExtinguished] = useState(false);
  const [candleDisplayVolume, setCandleDisplayVolume] = useState(0);
  const [candleStartListening, setCandleStartListening] = useState<(() => void) | null>(null);

  // Audio State
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Share Image Generation
  const handleShareImage = async () => {
    try {
      // Dynamically import html2canvas
      const { default: html2canvas } = await import('html2canvas');
      
      // Hide UI elements that shouldn't be in screenshot
      const shareBtn = document.getElementById('share-btn')?.parentElement;
      const muteBtn = document.querySelector('[title="Mute Music"], [title="Unmute Music"]') as HTMLElement;
      const tapHint = document.getElementById('tap-hint');
      // Hide blur glow effects that html2canvas can't render properly
      const glowElements = document.querySelectorAll('.blur-3xl, .blur-\\[200px\\]') as NodeListOf<HTMLElement>;
      
      if (shareBtn) shareBtn.style.display = 'none';
      if (muteBtn) muteBtn.style.display = 'none';
      if (tapHint) tapHint.style.display = 'none';
      glowElements.forEach(el => el.style.display = 'none');

      // Capture the fireworks canvas content first
      const fireworksCanvas = document.querySelector('canvas') as HTMLCanvasElement;
      
      // Target the celebration container
      const element = document.querySelector('.min-h-screen.relative.overflow-y-auto') as HTMLElement;
      if (!element) return;
      
      const h2cCanvas = await html2canvas(element, {
        backgroundColor: '#0c0a23',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: window.innerWidth,
        height: window.innerHeight,
        scrollX: 0,
        scrollY: -window.scrollY,
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
      });

      // Create a fresh canvas to composite everything
      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = h2cCanvas.width;
      finalCanvas.height = h2cCanvas.height;
      const ctx = finalCanvas.getContext('2d')!;

      // 1. Draw the html2canvas screenshot
      ctx.drawImage(h2cCanvas, 0, 0);

      // 2. Overlay fireworks with screen blend
      if (fireworksCanvas) {
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(fireworksCanvas, 0, 0, finalCanvas.width, finalCanvas.height);
      }

      // 3. Draw watermark in normal mode
      ctx.globalCompositeOperation = 'source-over';
      const fontSize = Math.max(16, Math.round(finalCanvas.width / 35));
      const watermarkText = 'Made by Arriva with love \u00B7 A digital gift experience';
      ctx.font = `${fontSize}px -apple-system, "Helvetica Neue", Arial, sans-serif`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const textWidth = ctx.measureText(watermarkText).width;
      const iconSize = fontSize * 1.2;
      const gap = fontSize * 0.5;
      const totalWidth = iconSize + gap + textWidth;
      const startX = (finalCanvas.width - totalWidth) / 2;
      const centerY = finalCanvas.height - Math.round(fontSize * 2);

      // Draw lucide Gift icon using exact SVG paths
      ctx.save();
      const scale = iconSize / 24;
      ctx.translate(startX, centerY - iconSize / 2);
      ctx.scale(scale, scale);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.fillStyle = 'transparent';
      
      // rect x=3 y=8 w=18 h=4 rx=1 (lid)
      ctx.beginPath();
      ctx.moveTo(4, 8); ctx.lineTo(20, 8); ctx.arcTo(21, 8, 21, 9, 1); ctx.lineTo(21, 11); ctx.arcTo(21, 12, 20, 12, 1); ctx.lineTo(4, 12); ctx.arcTo(3, 12, 3, 11, 1); ctx.lineTo(3, 9); ctx.arcTo(3, 8, 4, 8, 1);
      ctx.closePath();
      ctx.stroke();
      
      // path d="M12 8v13" (vertical ribbon)
      ctx.beginPath();
      ctx.moveTo(12, 8); ctx.lineTo(12, 21);
      ctx.stroke();
      
      // path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" (box body)
      ctx.beginPath();
      ctx.moveTo(19, 12); ctx.lineTo(19, 19); ctx.arcTo(19, 21, 17, 21, 2); ctx.lineTo(7, 21); ctx.arcTo(5, 21, 5, 19, 2); ctx.lineTo(5, 12);
      ctx.stroke();
      
      // path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" (bow)
      ctx.beginPath();
      ctx.moveTo(7.5, 8);
      ctx.arc(7.5, 5.5, 2.5, Math.PI * 0.5, -Math.PI * 0.5, true);
      ctx.bezierCurveTo(7.5, 3, 10, 0, 12, 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, 8);
      ctx.bezierCurveTo(14, 0, 16.5, 3, 16.5, 3);
      ctx.arc(16.5, 5.5, 2.5, -Math.PI * 0.5, Math.PI * 0.5, false);
      ctx.stroke();
      
      ctx.restore();

      // Draw text after icon
      ctx.textAlign = 'left';
      ctx.fillText(watermarkText, startX + iconSize + gap, centerY);
      
      // Restore hidden elements
      if (shareBtn) shareBtn.style.display = '';
      if (muteBtn) muteBtn.style.display = '';
      if (tapHint) tapHint.style.display = '';
      glowElements.forEach(el => el.style.display = '');
      
      // Convert to blob
      const blob = await new Promise<Blob | null>((resolve) => finalCanvas.toBlob(resolve, 'image/png'));
      if (!blob) return;

      // Try Web Share API first (mobile - saves to photos)
      if (navigator.share && navigator.canShare) {
        const file = new File([blob], `birthday-${data.recipient}-memory.png`, { type: 'image/png' });
        const shareData = { files: [file] };
        if (navigator.canShare(shareData)) {
          await navigator.share(shareData);
          return;
        }
      }

      // Fallback: trigger download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `birthday-${data.recipient}-memory.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e: any) {
      // User cancelled share is not an error
      if (e?.name === 'AbortError') return;
      alert('Screenshot this screen to save your memory! 📸');
    }
  };

  // Handle Mute Toggling
  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const toggleMute = (e: React.MouseEvent) => {
      e.stopPropagation(); 
      setIsMuted(!isMuted);
  };

  const playBackgroundMusic = () => {
      const audio = audioRef.current;
      if (!audio) return;

      // Reset settings
      audio.currentTime = 0;
      audio.volume = 0;
      audio.muted = isMuted;

      // Attempt to play directly within the user interaction stack
      const playPromise = audio.play();

      if (playPromise !== undefined) {
          playPromise.then(() => {
              console.log("Audio started successfully");
              // Smooth fade in
              const fadeInterval = setInterval(() => {
                  if (audio.volume < 0.3) { // Max volume 0.3 to not overpower SFX
                      audio.volume = Math.min(0.3, audio.volume + 0.02);
                  } else {
                      clearInterval(fadeInterval);
                  }
              }, 200);
          }).catch(error => {
              console.warn("Audio playback failed (usually policy or format):", error);
          });
      }
  };

  const handleOpen = () => {
    if (isOpening) return; // prevent double-click

    // 1. Start Background Music (Must be first to capture user gesture)
    playBackgroundMusic();

    // 2. Initialize SFX Context
    initAudio();
    playUnwrapSound();
    
    // 3. Phase 1: Gift box fades out
    setIsOpening(true);

    // 4. Phase 2: After fade-out, transition to unboxing then cake
    setTimeout(() => {
        setStage(GiftStage.UNBOXING);
    }, 1200);

    setTimeout(() => {
        setStage(GiftStage.CAKE);
        // Start "lights off" dimming after cake appears
        setTimeout(() => setLightsOff(true), 800);
    }, 2800);
  };

  const handleBlowout = async () => {
      playBlowSound();
      
      // Delay celebration slightly to match the "candle extinguishing" feel
      setTimeout(() => {
          playCelebrationSound();
          setStage(GiftStage.CELEBRATION);
      }, 800);

      setIsGeneratingBlessing(true);
      const result = await generateBlessing(wish);
      setBlessing(result);
      setIsGeneratingBlessing(false);
  };

  // --- ROYAL VELVET BOX STYLES ---
  const boxStyles = `
    :root {
      --box-w: 220px;
      --box-d: 220px;
      --box-h: 150px;
      --lid-h: 40px;
      --half-w: 110px;
      --half-d: 110px;
      --box-color: #6a2040;
      --box-light: #8a2848;
      --box-mid: #5a1830;
      --box-dark: #3a1020;
      --box-deep: #2a0a15;
      --gold: #d4af37;
      --gold-light: #f5e6a3;
      --gold-bright: #fff8d6;
      --gold-mid: #c4985a;
      --gold-dark: #8b6914;
    }

    .scene {
      perspective: 800px;
      perspective-origin: 50% 40%;
      width: 100%;
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .box-wrapper {
      position: relative;
      width: var(--box-w);
      height: calc(var(--box-h) + var(--lid-h));
      transform-style: preserve-3d;
      transform: rotateX(-20deg) rotateY(35deg);
      cursor: pointer;
    }

    .box-wrapper:hover .box-lid {
      transform: translateY(-3px) rotateX(15deg);
      transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    /* === BASE === */
    .box-base {
      position: absolute;
      width: var(--box-w);
      height: var(--box-h);
      bottom: 0;
      transform-style: preserve-3d;
    }

    .face {
      position: absolute;
      backface-visibility: hidden;
      will-change: transform;
    }

    .base-front {
      width: var(--box-w);
      height: var(--box-h);
      transform: translateZ(var(--half-d));
      background: linear-gradient(175deg, var(--box-light) 0%, var(--box-mid) 50%, var(--box-dark) 100%);
      box-shadow: inset 0 1px 0 rgba(255,200,220,0.12), inset 0 -3px 8px rgba(0,0,0,0.3), inset 0 0 40px rgba(0,0,0,0.15);
    }

    .base-back {
      width: var(--box-w);
      height: var(--box-h);
      transform: rotateY(180deg) translateZ(var(--half-d));
      background: var(--box-deep);
    }

    .base-right {
      width: var(--box-d);
      height: var(--box-h);
      left: calc(50% - var(--half-d));
      transform: rotateY(90deg) translateZ(var(--half-w));
      background: linear-gradient(175deg, var(--box-mid) 0%, var(--box-dark) 60%, var(--box-deep) 100%);
      box-shadow: inset 0 0 30px rgba(0,0,0,0.3), inset -3px 0 8px rgba(0,0,0,0.2);
    }

    .base-left {
      width: var(--box-d);
      height: var(--box-h);
      left: calc(50% - var(--half-d));
      transform: rotateY(-90deg) translateZ(var(--half-w));
      background: linear-gradient(185deg, var(--box-dark) 0%, var(--box-deep) 100%);
      box-shadow: inset 0 0 40px rgba(0,0,0,0.5);
    }

    .base-bottom {
      width: var(--box-w);
      height: var(--box-d);
      top: calc(var(--box-h) / 2 - var(--half-d));
      transform: rotateX(-90deg) translateZ(calc(var(--box-h) / 2));
      background: var(--box-deep);
    }

    .base-top {
      width: var(--box-w);
      height: var(--box-d);
      top: calc(var(--box-h) / 2 - var(--half-d));
      transform: rotateX(90deg) translateZ(calc(var(--box-h) / 2));
      background: var(--box-deep);
      box-shadow: inset 0 0 60px rgba(0,0,0,0.5);
    }

    /* Velvet texture overlay on visible faces */
    .base-front::after, .base-right::after {
      content: '';
      position: absolute;
      inset: 0;
      background: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.07'/%3E%3C/svg%3E");
      pointer-events: none;
    }

    /* === LID — hinges from back edge === */
    .box-lid {
      position: absolute;
      width: calc(var(--box-w) + 6px);
      left: -3px;
      top: 0;
      height: var(--lid-h);
      transform-style: preserve-3d;
      transform-origin: center calc(var(--lid-h) / 2) calc(var(--half-d) * -1 - 3px);
      transform: translateY(0) rotateX(0deg);
      transition: transform 2.2s cubic-bezier(0.34, 1.56, 0.64, 1);
      will-change: transform;
    }

    .lid-top {
      width: calc(var(--box-w) + 6px);
      height: calc(var(--box-d) + 6px);
      top: calc(var(--lid-h) / 2 - var(--half-d) - 3px);
      transform: rotateX(90deg) translateZ(calc(var(--lid-h) / 2));
      background:
        radial-gradient(ellipse at 30% 30%, rgba(255,200,220,0.10) 0%, transparent 50%),
        linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 40%, rgba(0,0,0,0.20) 100%);
      background-color: var(--box-mid);
      box-shadow: inset 0 0 40px rgba(0,0,0,0.25);
    }

    .lid-top::after {
      content: '';
      position: absolute;
      inset: 0;
      background: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.06'/%3E%3C/svg%3E");
      pointer-events: none;
    }

    .lid-front {
      width: calc(var(--box-w) + 6px);
      height: var(--lid-h);
      transform: translateZ(calc(var(--half-d) + 3px));
      background: linear-gradient(to bottom, var(--box-light) 0%, var(--box-mid) 100%);
      box-shadow: inset 0 1px 0 rgba(255,200,220,0.12), inset 0 0 20px rgba(0,0,0,0.2);
    }

    .lid-back {
      width: calc(var(--box-w) + 6px);
      height: var(--lid-h);
      transform: rotateY(180deg) translateZ(calc(var(--half-d) + 3px));
      background: var(--box-deep);
    }

    .lid-right {
      width: calc(var(--box-d) + 6px);
      height: var(--lid-h);
      left: calc(50% - var(--half-d) - 3px);
      transform: rotateY(90deg) translateZ(calc(var(--half-w) + 3px));
      background: linear-gradient(to bottom, var(--box-mid) 0%, var(--box-dark) 100%);
      box-shadow: inset 0 0 20px rgba(0,0,0,0.3);
    }

    .lid-left {
      width: calc(var(--box-d) + 6px);
      height: var(--lid-h);
      left: calc(50% - var(--half-d) - 3px);
      transform: rotateY(-90deg) translateZ(calc(var(--half-w) + 3px));
      background: var(--box-deep);
      box-shadow: inset 0 0 30px rgba(0,0,0,0.4);
    }

    .lid-bottom {
      width: calc(var(--box-w) + 6px);
      height: calc(var(--box-d) + 6px);
      top: calc(var(--lid-h) / 2 - var(--half-d) - 3px);
      transform: rotateX(-90deg) translateZ(calc(var(--lid-h) / 2));
      background: var(--box-deep);
    }

    /* === RIBBONS — gold foil === */
    .ribbon {
      position: absolute;
      z-index: 2;
    }

    .ribbon-v {
      width: 24px;
      height: 100%;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(to right,
        var(--gold-dark) 0%, var(--gold-mid) 15%, var(--gold-light) 35%,
        var(--gold-bright) 50%, var(--gold-light) 65%, var(--gold-mid) 85%, var(--gold-dark) 100%);
      box-shadow: 2px 0 4px rgba(0,0,0,0.3), -2px 0 4px rgba(0,0,0,0.3), 0 0 6px rgba(212,175,55,0.3);
    }

    .ribbon-h {
      width: 100%;
      height: 24px;
      top: 50%;
      transform: translateY(-50%);
      background: linear-gradient(to bottom,
        var(--gold-dark) 0%, var(--gold-mid) 15%, var(--gold-light) 35%,
        var(--gold-bright) 50%, var(--gold-light) 65%, var(--gold-mid) 85%, var(--gold-dark) 100%);
      box-shadow: 0 2px 4px rgba(0,0,0,0.3), 0 -2px 4px rgba(0,0,0,0.3), 0 0 6px rgba(212,175,55,0.3);
      z-index: 3;
    }

    /* Ribbon shimmer */
    .ribbon-v::after, .ribbon-h::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.2) 45%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0.2) 55%, transparent 70%);
      animation: shimmer 3s ease-in-out infinite;
      pointer-events: none;
    }

    /* === BOW — classic gift ribbon bow === */
    .bow-svg {
      position: absolute;
      top: 50%; left: 50%;
      transform: translate(-50%, -25%);
      width: 210px;
      pointer-events: none;
      z-index: 5;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.35));
    }

    @keyframes bowShimmer {
      0%, 100% {
        filter: drop-shadow(0 3px 5px rgba(0,0,0,0.4)) brightness(1);
        transform: translate(-50%, -25%) scale(1);
      }
      50% {
        filter: drop-shadow(0 3px 12px rgba(212,175,55,0.4)) brightness(1.08);
        transform: translate(-50%, -25%) scale(1.02);
      }
    }

    .floating .bow-svg {
      animation: bowShimmer 3.5s ease-in-out infinite;
    }

    /* Ground shadow */
    .ground-shadow {
      position: absolute;
      width: 300px; height: 300px;
      bottom: -30px; left: 50%;
      transform: translateX(-50%) rotateX(90deg) translateZ(-75px);
      background: radial-gradient(ellipse, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.15) 40%, transparent 70%);
      pointer-events: none;
      filter: blur(8px);
    }

    /* Inner light — revealed on open */
    .inner-light {
      position: absolute;
      top: 50%; left: 50%;
      width: 160px; height: 160px;
      transform: translate(-50%, -50%) rotateX(90deg) translateZ(75px);
      background: radial-gradient(circle, #fffdda 0%, rgba(255,215,0,0) 70%);
      opacity: 0;
      transition: opacity 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94), box-shadow 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      box-shadow: 0 0 40px #fffdda;
      will-change: opacity, box-shadow;
    }

    /* === ANIMATIONS === */
    @keyframes boxFloat {
      0%, 100% {
        transform: rotateX(-20deg) rotateY(35deg) translateY(0);
      }
      25% {
        transform: rotateX(-19deg) rotateY(36deg) translateY(-8px);
      }
      50% {
        transform: rotateX(-20deg) rotateY(35deg) translateY(-12px);
      }
      75% {
        transform: rotateX(-21deg) rotateY(34deg) translateY(-8px);
      }
    }

    @keyframes shimmer {
      0%, 100% { opacity: 0.3; }
      50% { opacity: 1; }
    }

    .floating {
      animation: boxFloat 6s ease-in-out infinite;
    }

    /* === OPENING STATE — lid hinges open === */
    .opening .box-lid {
      transform: rotateX(-110deg) translateZ(10px);
      transition: transform 2.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .opening .inner-light {
      opacity: 1;
      box-shadow: 0 0 180px #fffdda, 0 0 90px #ffd700, 0 0 50px rgba(255, 253, 218, 0.8);
      animation: lightPulse 2s ease-in-out infinite;
    }

    @keyframes lightPulse {
      0%, 100% {
        box-shadow: 0 0 180px #fffdda, 0 0 90px #ffd700, 0 0 50px rgba(255, 253, 218, 0.8);
      }
      50% {
        box-shadow: 0 0 220px #fffdda, 0 0 110px #ffd700, 0 0 70px rgba(255, 253, 218, 1);
      }
    }

    .opening .ground-shadow {
      opacity: 0.2;
      transition: opacity 1.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    }

    .opening .box-wrapper {
      animation: boxOpenFloat 3s ease-in-out;
    }

    @keyframes boxOpenFloat {
      0% { transform: rotateX(-20deg) rotateY(35deg) translateY(0); }
      30% { transform: rotateX(-20deg) rotateY(35deg) translateY(-8px); }
      60% { transform: rotateX(-22deg) rotateY(38deg) translateY(-5px); }
      100% { transform: rotateX(-20deg) rotateY(35deg) translateY(0); }
    }

    /* === UNBOXING STATE — everything flies away === */
    .unboxing .box-lid {
      transform: rotateX(-110deg) translateY(-280px) translateZ(50px) rotateZ(5deg);
      opacity: 0;
      transition: transform 1.8s cubic-bezier(0.68, -0.55, 0.265, 1.55), opacity 1.2s 0.6s ease-out;
    }

    .unboxing .box-base {
      transform: translateY(100px) translateZ(-20px) scale(0.75) rotateX(15deg);
      opacity: 0;
      transition: transform 1.6s cubic-bezier(0.68, -0.55, 0.265, 1.55) 0.2s, opacity 1s 0.8s ease-out;
    }

    .unboxing .ground-shadow {
      opacity: 0;
      transform: translateX(-50%) rotateX(90deg) translateZ(-75px) scale(1.3);
      transition: opacity 0.8s ease-out, transform 1s ease-out;
    }

    .unboxing .inner-light {
      opacity: 1;
      box-shadow: 0 0 280px #fffdda, 0 0 140px #ffd700, 0 0 80px rgba(255, 253, 218, 1);
      animation: lightExplosion 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
    }

    @keyframes lightExplosion {
      0% {
        transform: translate(-50%, -50%) rotateX(90deg) translateZ(75px) scale(1);
        opacity: 1;
      }
      60% {
        transform: translate(-50%, -50%) rotateX(90deg) translateZ(75px) scale(2.5);
        opacity: 0.8;
      }
      100% {
        transform: translate(-50%, -50%) rotateX(90deg) translateZ(75px) scale(4);
        opacity: 0;
      }
    }
  `;

  // --- SUB-RENDERERS ---

    const renderLocked = () => (
      <div className="font-display min-h-screen min-h-[100dvh] flex flex-col virtual-desk overflow-hidden relative w-full cursor-pointer select-none" onClick={handleOpen}>
        <style>{`
          @keyframes lockedFloat {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-15px) rotate(1deg); }
          }
          @keyframes lockedShimmer {
            0% { background-position: -200% center; }
            100% { background-position: 200% center; }
          }
          @keyframes lockedPulseGlow {
            0%, 100% { opacity: 0.4; transform: scale(0.95); }
            50% { opacity: 0.8; transform: scale(1.05); }
          }
          @keyframes lockedTagSway {
            0%, 100% { transform: rotate(-5deg); }
            50% { transform: rotate(5deg); }
          }
          @keyframes lockedFloatParticle {
            0% { transform: translateY(100vh) scale(0); opacity: 0; }
            20% { opacity: 0.8; }
            80% { opacity: 0.8; }
            100% { transform: translateY(-20vh) scale(1); opacity: 0; }
          }
          .locked-gift-float {
            animation: lockedFloat 6s ease-in-out infinite;
          }
          .locked-gift-opening {
            animation: none;
            transform: scale(1.08);
            transition: transform 0.6s ease-out, opacity 0.8s ease-out;
            opacity: 0;
          }
          .locked-box-base {
            background: linear-gradient(155deg, #9A2135 0%, #7A1525 46%, #5A0D1B 100%);
            box-shadow: 0 22px 34px -16px rgba(74, 10, 22, 0.55), 0 10px 20px -12px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -10px 18px rgba(35, 5, 12, 0.3);
          }
          .locked-top-bevel {
            background: linear-gradient(to bottom, rgba(255,255,255,0.18), rgba(255,255,255,0));
          }
          .locked-left-highlight {
            background: linear-gradient(to right, rgba(255,255,255,0.14), rgba(255,255,255,0));
          }
          .locked-depth-right {
            background: linear-gradient(to bottom, rgba(40, 6, 13, 0.08), rgba(25, 3, 8, 0.45));
          }
          .locked-depth-bottom {
            background: linear-gradient(to right, rgba(38, 6, 12, 0.18), rgba(20, 2, 7, 0.48));
          }
          .locked-ribbon {
            background: linear-gradient(to bottom, #C4A265, #A6875A);
            background-image: linear-gradient(to bottom, rgba(255,255,255,0.12) 0%, transparent 40%, rgba(0,0,0,0.08) 100%), linear-gradient(to bottom, #C4A265, #A6875A);
          }
          .locked-ribbon-knot {
            background: radial-gradient(circle at 30% 30%, #D4BC8E, #B89B6A, #8C7249);
            box-shadow: inset 0 -2px 4px rgba(0,0,0,0.15), inset 0 2px 4px rgba(255,255,255,0.15);
          }
          .locked-ribbon-weave {
            background-image: repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.06) 3px, rgba(255,255,255,0.06) 4px);
          }
          .locked-ribbon-weave-h {
            background-image: repeating-linear-gradient(90deg, transparent, transparent 3px, rgba(255,255,255,0.06) 3px, rgba(255,255,255,0.06) 4px);
          }
          .locked-shimmer {
            background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%);
            background-size: 200% 100%;
            animation: lockedShimmer 3s infinite linear;
            mix-blend-mode: overlay;
          }
          .locked-box-texture {
            background-image: url('https://www.transparenttextures.com/patterns/cream-paper.png');
            opacity: 0.06;
          }
          .locked-box-sheen {
            background: linear-gradient(145deg, rgba(255,255,255,0.08) 0%, transparent 35%, transparent 65%, rgba(0,0,0,0.06) 100%);
          }
          .locked-glow {
            background: radial-gradient(circle, rgba(120, 20, 40, 0.15) 0%, rgba(160, 120, 70, 0.1) 40%, transparent 70%);
            animation: lockedPulseGlow 4s ease-in-out infinite;
          }
          .locked-glow-intensify {
            opacity: 1 !important;
            transform: translate(-50%, -50%) scale(1.5) !important;
            transition: all 1s ease-in !important;
          }
          .locked-tag {
            transform-origin: top center;
            animation: lockedTagSway 5s ease-in-out infinite alternate;
          }
          .locked-particles {
            position: absolute;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1;
          }
          .locked-particle {
            position: absolute;
            background: rgba(180, 150, 100, 0.4);
            border-radius: 50%;
            animation: lockedFloatParticle 10s infinite linear;
          }
        `}</style>

        {/* Floating Particles */}
        <div className="locked-particles">
          <div className="locked-particle" style={{left: '10%', width: '4px', height: '4px', animationDuration: '15s', animationDelay: '0s'}} />
          <div className="locked-particle" style={{left: '30%', width: '6px', height: '6px', animationDuration: '25s', animationDelay: '2s'}} />
          <div className="locked-particle" style={{left: '70%', width: '3px', height: '3px', animationDuration: '18s', animationDelay: '1s'}} />
          <div className="locked-particle" style={{left: '90%', width: '5px', height: '5px', animationDuration: '22s', animationDelay: '4s'}} />
          <div className="locked-particle" style={{left: '50%', width: '2px', height: '2px', animationDuration: '12s', animationDelay: '6s'}} />
        </div>

        {/* Header */}
        <header className="w-full h-14 sm:h-16 px-4 sm:px-6 lg:px-8 flex justify-between items-center bg-white/40 backdrop-blur-md sticky top-0 z-50 border-b border-soft-gold/20">
          <div className="flex items-center gap-2">
            <span className="material-icons-round text-accent-red text-2xl">redeem</span>
            <h1 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-deep-gold">Presently<span className="text-accent-red">.</span></h1>
            <span className="text-[11px] text-deep-gold/50 font-medium tracking-wide border-l border-soft-gold/30 pl-2 ml-0.5">此刻礼</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-gold/60">A gift for you</span>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow flex flex-col items-center justify-center relative px-4 w-full h-full min-h-[80vh]">
          {/* Glow Effect */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] locked-glow rounded-full pointer-events-none z-0 ${isOpening ? 'locked-glow-intensify' : ''}`} />

          {/* Gift Container */}
          <div className={`relative z-10 flex flex-col items-center cursor-pointer group w-full max-w-lg ${isOpening ? 'locked-gift-opening' : 'locked-gift-float'}`}>
            <div className="relative w-64 h-64 sm:w-80 sm:h-80">
              {/* Shadow */}
              <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-48 h-12 bg-black/20 blur-xl rounded-[100%] transition-transform duration-[6000ms] ease-in-out group-hover:scale-90 group-hover:opacity-10" />

              {/* Gift Box */}
              <div className="absolute inset-0 locked-box-base rounded-md border border-[#a02538]/25" style={{ boxShadow: '0 0 50px -15px rgba(100, 20, 35, 0.3), 0 0 80px -20px rgba(160, 120, 70, 0.1)' }}>
                {/* Bevels & Highlights */}
                <div className="absolute top-1.5 left-1.5 right-1.5 h-5 sm:h-6 locked-top-bevel rounded-t-md z-[1] pointer-events-none" />
                <div className="absolute top-2 bottom-2 left-1.5 w-4 sm:w-5 locked-left-highlight rounded-l-md z-[1] pointer-events-none" />
                <div className="absolute top-2 bottom-2 right-0 w-3 sm:w-4 locked-depth-right rounded-r-md z-[1] pointer-events-none" />
                <div className="absolute left-2 right-2 bottom-0 h-3 sm:h-4 locked-depth-bottom rounded-b-md z-[1] pointer-events-none" />
                <div className="absolute inset-0 locked-box-texture rounded-md" />
                <div className="absolute inset-0 locked-box-sheen rounded-md pointer-events-none" />
                <div className="absolute inset-0 rounded-md pointer-events-none" style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.07), inset 0 -24px 28px rgba(20,3,8,0.24)' }} />

                {/* Vertical Ribbon */}
                <div className="absolute left-1/2 -translate-x-1/2 h-full w-12 sm:w-16 locked-ribbon shadow-sm z-10 border-x border-[#d4bc8e]/20">
                  <div className="absolute inset-0 locked-ribbon-weave" />
                </div>
                {/* Horizontal Ribbon */}
                <div className="absolute top-1/2 -translate-y-1/2 w-full h-12 sm:h-16 locked-ribbon shadow-sm z-10 border-y border-[#d4bc8e]/20">
                  <div className="absolute inset-0 locked-ribbon-weave-h" />
                </div>

                {/* Border Frame */}
                <div className="absolute top-0 left-0 w-full h-full border-[12px] sm:border-[16px] border-white/[0.04] z-0 rounded-md" />
                {/* Shimmer */}
                <div className="absolute inset-0 locked-shimmer z-20 pointer-events-none" />
              </div>

              {/* Ribbon Bow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-32 h-32 pointer-events-none">
                <div className="absolute top-1/2 left-0 -translate-y-1/2 w-16 h-14 rounded-l-full origin-right rotate-[-15deg] locked-ribbon border border-[#d4bc8e]/20" style={{ boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)' }} />
                <div className="absolute top-1/2 right-0 -translate-y-1/2 w-16 h-14 rounded-r-full origin-left rotate-[15deg] locked-ribbon border border-[#d4bc8e]/20" style={{ boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)' }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full locked-ribbon-knot shadow-lg border border-[#d4bc8e]/20" />
              </div>

              {/* Gift Tag */}
              <div className="absolute top-[55%] left-[55%] z-40 locked-tag">
                <div className="absolute -top-12 left-6 w-[2px] h-14 origin-bottom -rotate-12 z-0" style={{ background: '#B89B6A' }} />
                <div className="relative bg-champagne-light border border-soft-gold/40 p-3 shadow-lg rounded-sm w-36 sm:w-44 rotate-6 hover:rotate-2 transition-transform duration-500">
                  <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#f0e6d6] rounded-full border border-soft-gold/40" />
                  <div className="text-center space-y-1 pt-1">
                    <p className="font-hand text-lg leading-none text-deep-gold/60">To: <span className="text-xl text-deep-gold font-bold">{data.recipient}</span></p>
                    <div className="h-px w-full bg-soft-gold/20" />
                    <p className="font-hand text-lg leading-none text-deep-gold/60">From: <span className="text-lg text-deep-gold">{data.sender}</span></p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Text */}
          <div className={`relative z-20 mt-16 sm:mt-24 text-center space-y-4 transition-opacity duration-700 ${isOpening ? 'opacity-0' : ''}`}>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-deep-gold font-medium tracking-tight mb-2">
              A special moment awaits
            </h2>
            <span className="text-xs sm:text-sm text-deep-gold/50 font-medium uppercase tracking-[0.2em] animate-pulse cursor-pointer">
              Tap anywhere to open
            </span>
          </div>

          {/* GitHub Open Source footer */}
          <a
            href="https://github.com/Yukiz711/Presently"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 mt-8 inline-flex items-center gap-1.5 text-deep-gold/30 hover:text-deep-gold/60 transition-colors duration-300 pointer-events-auto"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            <span className="text-[10px] font-medium tracking-wide">Open Source</span>
          </a>
        </main>
      </div>
  );

  const renderUnboxing = () => (
       <div className="min-h-screen min-h-[100dvh] overflow-hidden relative flex items-center justify-center w-full virtual-desk">
         {/* Warm champagne glow */}
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[150px] animate-pulse" style={{ background: 'radial-gradient(circle, rgba(196,30,58,0.15) 0%, rgba(212,175,55,0.1) 40%, transparent 70%)' }}></div>
         {/* Floating warm particles */}
         <div className="locked-particles">
           <div className="locked-particle" style={{left: '20%', width: '5px', height: '5px', animationDuration: '12s', animationDelay: '0s'}} />
           <div className="locked-particle" style={{left: '50%', width: '4px', height: '4px', animationDuration: '18s', animationDelay: '1s'}} />
           <div className="locked-particle" style={{left: '80%', width: '6px', height: '6px', animationDuration: '15s', animationDelay: '2s'}} />
         </div>
         {/* Golden light burst */}
         <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full animate-[ping_2.5s_ease-in]" style={{ backgroundColor: '#D4AF37', boxShadow: '0 0 120px 60px rgba(212,175,55,0.5), 0 0 200px 100px rgba(196,30,58,0.15)' }}></div>
         </div>
      </div>
  );

  const renderCake = () => (
        <div className="min-h-screen min-h-[100dvh] flex flex-col items-center justify-center p-4 sm:p-6 pt-16 sm:pt-32 relative overflow-hidden w-full virtual-desk">
          {/* "Lights off" dark overlay — dims the room with a romantic midnight-blue/purple tint */}
          <div 
            className="absolute inset-0 z-[1] pointer-events-none transition-opacity ease-in-out"
            style={{
              background: 'radial-gradient(ellipse at 50% 40%, rgba(30,20,55,0.78) 0%, rgba(18,14,42,0.90) 45%, rgba(12,10,35,0.95) 75%, rgba(8,6,25,0.98) 100%)',
              opacity: lightsOff ? 1 : 0,
              transitionDuration: '2.5s',
            }}
          />
          {/* Warm ambient glow — visible before lights off */}
          <div className={`absolute top-[40%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[150px] transition-opacity duration-[2500ms] ${lightsOff ? 'opacity-0' : 'opacity-100'}`} style={{ background: 'radial-gradient(circle, rgba(196,30,58,0.08) 0%, rgba(212,175,55,0.06) 40%, transparent 70%)' }}></div>
          {/* Floating warm particles — fade out when lights off */}
          <div className={`locked-particles transition-opacity duration-[2500ms] ${lightsOff ? 'opacity-0' : 'opacity-100'}`}>
            <div className="locked-particle" style={{left: '15%', width: '4px', height: '4px', animationDuration: '20s', animationDelay: '0s'}} />
            <div className="locked-particle" style={{left: '45%', width: '3px', height: '3px', animationDuration: '16s', animationDelay: '3s'}} />
            <div className="locked-particle" style={{left: '75%', width: '5px', height: '5px', animationDuration: '22s', animationDelay: '1s'}} />
            <div className="locked-particle" style={{left: '90%', width: '2px', height: '2px', animationDuration: '14s', animationDelay: '5s'}} />
          </div>
          <div className="z-10 w-full max-w-md flex flex-col items-center space-y-1 sm:space-y-2">
              {/* Heading — transitions to light text when lights off */}
              <h2 className={`font-serif text-3xl sm:text-4xl font-semibold tracking-tight animate-fade-in transition-colors duration-[2500ms] ${lightsOff ? 'text-champagne' : 'text-deep-gold'}`}>Make a Wish</h2>

              {/* Cake with glow */}
              <div className="relative mt-6 sm:mt-16">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full blur-3xl animate-breathe" style={{ background: 'rgba(212,175,55,0.06)' }}></div>
                  <CandleInteraction
                    onBlowout={handleBlowout}
                    onListeningChange={(listening, isExtinguished, displayVolume, startListening) => {
                      setCandleListening(listening);
                      setCandleIsExtinguished(isExtinguished);
                      setCandleDisplayVolume(displayVolume);
                      setCandleStartListening(() => startListening);
                    }}
                  />
              </div>

              {/* Input card — transitions from notepad to dark glass when lights off */}
              <div className="w-full animate-fade-in px-2 sm:px-4 mt-3 sm:mt-6">
                   <div className={`rounded-xl sm:rounded-2xl p-5 sm:p-8 transition-all duration-[2500ms] ${
                     lightsOff 
                       ? 'bg-white/[0.06] backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)]' 
                       : 'bg-[#fffdfa] notepad-shadow border border-soft-gold/30 border-l-4 border-l-accent-red'
                   }`}>
                       <input
                          type="text"
                          className={`w-full bg-transparent border-b-2 text-center font-serif text-xl sm:text-2xl py-2 sm:py-3 outline-none transition-all duration-[2500ms] ${
                            lightsOff
                              ? 'border-white/20 hover:border-white/30 text-white placeholder:text-white/35 focus:border-champagne-dark'
                              : 'border-soft-gold/40 hover:border-soft-gold/60 text-deep-gold placeholder:text-deep-gold/35 focus:border-accent-red'
                          }`}
                          placeholder="Type your wish..."
                          value={wish}
                          onChange={(e) => setWish(e.target.value)}
                          onKeyDown={(e) => {
                               if(e.key === 'Enter') {
                                   (e.target as HTMLInputElement).blur();
                               }
                          }}
                       />
                       {/* Wish suggestions */}
                       {!wish && (
                         <div className="mt-4 sm:mt-6 flex flex-wrap gap-2 justify-center">
                           {['Health & Happiness', 'Success & Prosperity', 'Love & Peace', 'Adventure & Joy'].map((suggestion) => (
                             <button
                               key={suggestion}
                               onClick={() => setWish(suggestion)}
                               className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-display font-medium transition-all duration-[2500ms] cursor-pointer ${
                                 lightsOff
                                   ? 'bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 hover:text-champagne'
                                   : 'bg-soft-gold/10 border border-soft-gold/30 text-deep-gold/60 hover:bg-soft-gold/20 hover:border-accent-red/30 hover:text-accent-red'
                               }`}
                             >
                               {suggestion}
                             </button>
                           ))}
                         </div>
                       )}
                   </div>
              </div>

              {/* Microphone button area */}
              <div className="text-center pb-safe pb-4 sm:pb-8 mt-3 sm:mt-6">
                  {!candleListening && !candleIsExtinguished ? (
                    <button
                      onClick={() => candleStartListening && candleStartListening()}
                      className="bg-accent-red hover:bg-accent-red/90 px-8 py-3 rounded-sm text-white font-display font-bold text-base flex items-center gap-3 mx-auto shadow-xl shadow-accent-red/20 hover:-translate-y-0.5 transition-all duration-200 group cursor-pointer"
                    >
                      <Wind size={18} className="transition-colors duration-200" />
                      <span>Enable Mic to Blow Candles</span>
                    </button>
                  ) : !candleIsExtinguished ? (
                    <div className={`flex flex-col items-center gap-3 font-serif text-sm transition-colors duration-[2500ms] ${lightsOff ? 'text-champagne' : 'text-deep-gold'}`}>
                       <div className="flex items-center gap-2 animate-pulse">
                         <Wind size={18} />
                         <span className={`tracking-widest uppercase text-xs transition-colors duration-[2500ms] ${lightsOff ? 'text-champagne/60' : 'text-deep-gold/60'}`}>Blow gently</span>
                       </div>
                       {/* Visual Volume Meter */}
                       <div className="flex items-center gap-1 h-4">
                          {[...Array(5)].map((_, i) => (
                              <div
                                key={i}
                                className={`w-1 rounded-full transition-all duration-75 ${lightsOff ? 'bg-champagne-dark' : 'bg-accent-red'}`}
                                style={{
                                    height: (candleDisplayVolume / 40) * 100 > (i * 20) ? '12px' : '4px',
                                    opacity: (candleDisplayVolume / 40) * 100 > (i * 20) ? 1 : 0.3
                                }}
                              />
                          ))}
                       </div>
                    </div>
                  ) : (
                     <span className={`font-serif italic text-sm tracking-widest transition-colors duration-[2500ms] ${lightsOff ? 'text-champagne/50' : 'text-deep-gold/50'}`}>Wish released into the universe</span>
                  )}
              </div>
          </div>
      </div>
  );

  const renderCelebration = () => (
    <div className="min-h-screen min-h-[100dvh] relative overflow-y-auto overflow-x-hidden w-full virtual-desk">
      {/* Dark overlay — matches cake page "lights off" mood */}
      <div 
        className="fixed inset-0 z-[0] pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(30,20,55,0.78) 0%, rgba(18,14,42,0.90) 45%, rgba(12,10,35,0.95) 75%, rgba(8,6,25,0.98) 100%)',
        }}
      />
      <style>{`
        @keyframes confettiDrift {
          0%   { transform: translateY(-20px) rotate(0deg) scale(0); opacity: 0; }
          10%  { opacity: 1; transform: translateY(0px) rotate(20deg) scale(1); }
          80%  { opacity: 0.8; }
          100% { transform: translateY(110vh) rotate(720deg) scale(0.8); opacity: 0; }
        }
        @keyframes goldRain {
          0%   { transform: translateY(-10px) rotate(var(--rot)) scaleX(1); opacity: 0; }
          8%   { opacity: 0.9; }
          85%  { opacity: 0.5; }
          100% { transform: translateY(105vh) rotate(calc(var(--rot) + 180deg)) scaleX(0.6); opacity: 0; }
        }
        @keyframes celebHeroIn {
          0%   { opacity: 0; transform: translateY(24px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes celebCardIn {
          0%   { opacity: 0; transform: translateY(32px) rotate(2deg); }
          100% { opacity: 1; transform: translateY(0) rotate(0.5deg); }
        }
        @keyframes celebBlessingIn {
          0%   { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes celebCtaIn {
          0%   { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes sealPop {
          0%   { transform: scale(0) rotate(-20deg); opacity: 0; }
          60%  { transform: scale(1.15) rotate(4deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes ribbonGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(196,30,58,0); }
          50%       { box-shadow: 0 0 22px 4px rgba(196,30,58,0.18); }
        }
        @keyframes sheenSlide {
          0%   { left: -60%; opacity: 0; }
          20%  { opacity: 0.5; }
          80%  { opacity: 0.35; }
          100% { left: 110%; opacity: 0; }
        }
        .celeb-hero        { animation: celebHeroIn 0.9s cubic-bezier(0.19,1,0.22,1) 0.15s both; }
        .celeb-card        { animation: celebCardIn 1.1s cubic-bezier(0.19,1,0.22,1) 0.5s both; }
        .celeb-blessing    { animation: celebBlessingIn 0.8s cubic-bezier(0.19,1,0.22,1) 1.0s both; }
        .celeb-cta         { animation: celebCtaIn 0.7s cubic-bezier(0.19,1,0.22,1) 1.4s both; }
        .celeb-seal        { animation: sealPop 0.7s cubic-bezier(0.34,1.56,0.64,1) 1.8s both; }
        .celeb-card-sheen  {
          position: absolute; inset: 0; pointer-events: none; overflow: hidden;
        }
        .celeb-card-sheen::after {
          content: ''; position: absolute; top: -30%; bottom: -30%; width: 38%;
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.55) 50%, transparent 100%);
          transform: rotate(14deg); filter: blur(1px); mix-blend-mode: screen;
          animation: sheenSlide 6.5s ease-in-out 2s infinite;
        }
      `}</style>

      {/* Gold confetti particles — warm desk palette */}
      <div className="fixed inset-0 pointer-events-none z-[5] overflow-hidden">
        {[
          { left: '8%',  delay: '0.2s',  dur: '5.5s', w: 7,  h: 14, color: '#D4AF37', rot: '-20deg' },
          { left: '15%', delay: '0.9s',  dur: '6.8s', w: 5,  h: 5,  color: '#C41E3A', rot: '30deg'  },
          { left: '24%', delay: '0.0s',  dur: '7.2s', w: 8,  h: 8,  color: '#E5D1B0', rot: '15deg'  },
          { left: '33%', delay: '1.5s',  dur: '5.9s', w: 6,  h: 12, color: '#D4AF37', rot: '-10deg' },
          { left: '41%', delay: '0.6s',  dur: '6.4s', w: 9,  h: 9,  color: '#C41E3A', rot: '45deg'  },
          { left: '50%', delay: '1.1s',  dur: '7.8s', w: 5,  h: 10, color: '#F7E7CE', rot: '-35deg' },
          { left: '58%', delay: '0.3s',  dur: '5.2s', w: 7,  h: 7,  color: '#D4AF37', rot: '22deg'  },
          { left: '67%', delay: '1.7s',  dur: '6.1s', w: 6,  h: 13, color: '#C41E3A', rot: '-8deg'  },
          { left: '75%', delay: '0.8s',  dur: '7.5s', w: 8,  h: 8,  color: '#E5D1B0', rot: '50deg'  },
          { left: '83%', delay: '0.1s',  dur: '6.3s', w: 5,  h: 5,  color: '#D4AF37', rot: '-42deg' },
          { left: '91%', delay: '1.3s',  dur: '5.7s', w: 7,  h: 11, color: '#C41E3A', rot: '18deg'  },
          { left: '4%',  delay: '2.1s',  dur: '8.0s', w: 6,  h: 6,  color: '#F7E7CE', rot: '-25deg' },
          { left: '97%', delay: '0.5s',  dur: '6.9s', w: 9,  h: 9,  color: '#D4AF37', rot: '33deg'  },
          { left: '44%', delay: '2.5s',  dur: '5.4s', w: 5,  h: 10, color: '#C41E3A', rot: '-15deg' },
          { left: '76%', delay: '1.9s',  dur: '7.1s', w: 7,  h: 7,  color: '#E5D1B0', rot: '60deg'  },
        ].map((p, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: '-20px',
              left: p.left,
              width: p.w,
              height: p.h,
              borderRadius: p.w === p.h ? '50%' : '2px',
              backgroundColor: p.color,
              '--rot': p.rot,
              animationName: 'goldRain',
              animationDuration: p.dur,
              animationDelay: p.delay,
              animationTimingFunction: 'linear',
              animationIterationCount: 'infinite',
              opacity: 0,
            } as React.CSSProperties}
          />
        ))}
      </div>

      {/* Fireworks canvas */}
      <Fireworks interactive={true} />

      {/* Bokeh glow — more subdued, warm desk harmony */}
      <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden">
        {[
          { x: 20, y: 15, s: 320, opacity: 0.22 },
          { x: 75, y: 70, s: 280, opacity: 0.18 },
          { x: 50, y: 90, s: 240, opacity: 0.14 },
        ].map((g, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: `${g.x}%`, top: `${g.y}%`,
            width: g.s, height: g.s,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(212,175,55,0.55) 0%, rgba(196,30,58,0.12) 45%, transparent 70%)',
            filter: 'blur(40px)',
            opacity: g.opacity,
            animation: `bokehFloat${i} ${7 + i}s ease-in-out infinite alternate`,
          }} />
        ))}
      </div>

      {/* Header */}
      <header className="w-full h-14 sm:h-16 px-4 sm:px-6 lg:px-8 flex justify-between items-center bg-white/[0.06] backdrop-blur-2xl sticky top-0 z-50 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="material-icons-round text-accent-red text-2xl">redeem</span>
          <h1 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-champagne">Presently<span className="text-accent-red">.</span></h1>
          <span className="text-[11px] text-champagne/50 font-medium tracking-wide border-l border-champagne/30 pl-2 ml-0.5">此刻礼</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-widest text-champagne/50 hidden sm:inline">Happy Birthday</span>
          <span className="text-base leading-none select-none">🎂</span>
        </div>
      </header>

      <div className="relative z-10 flex flex-col items-center px-4 sm:px-6 pb-20 pt-8 sm:pt-12 gap-8 sm:gap-10 max-w-sm mx-auto">

        {/* ── Hero: name + greeting ── */}
        <div className="celeb-hero text-center w-full">
          {/* Ornamental top rule */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-soft-gold/50" />
            <span className="text-soft-gold text-lg leading-none select-none">✦</span>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-soft-gold/50" />
          </div>

          <p className="font-display text-[10px] font-bold uppercase tracking-[0.35em] text-champagne/50 mb-2">A birthday celebration for</p>
          <h2
            className="font-serif font-semibold text-champagne leading-tight tracking-tight"
            style={{ fontSize: 'clamp(2.2rem, 10vw, 3.5rem)' }}
          >
            {data.recipient}
          </h2>
          <div className="mt-3 inline-flex items-center gap-2">
            <div className="h-px w-8 bg-accent-red/40" />
            <span
              className="font-serif italic text-accent-red font-medium"
              style={{ fontSize: 'clamp(1.05rem, 4vw, 1.35rem)' }}
            >
              Happy Birthday!
            </span>
            <div className="h-px w-8 bg-accent-red/40" />
          </div>

          {/* Tap hint */}
          <p id="tap-hint" className="mt-4 text-champagne/35 text-[10px] font-bold uppercase tracking-[0.3em] animate-pulse">
            ✦ Tap anywhere for fireworks ✦
          </p>
        </div>

        {/* ── Greeting Card — presented center stage ── */}
        <div
          className="celeb-card w-full relative"
          style={{ filter: 'drop-shadow(0 22px 32px rgba(146,116,75,0.32)) drop-shadow(0 6px 12px rgba(0,0,0,0.14))' }}
        >
          {/* Red ribbon accent strip — top edge */}
          <div
            className="absolute -top-1 left-6 right-6 h-1.5 rounded-full z-10"
            style={{
              background: 'linear-gradient(90deg, transparent, #C41E3A 20%, #C41E3A 80%, transparent)',
              animation: 'ribbonGlow 3s ease-in-out infinite',
            }}
          />

          <div className="bg-white rounded-sm border border-soft-gold/20 overflow-hidden">
            <div className="flex flex-col bg-[#fff9ef]">
              {/* Image */}
              <div className="relative overflow-hidden" style={{ aspectRatio: '4/3' }}>
                <img
                  src={data.customImageUrl || getFullUrl(data.imageId ?? 0)}
                  alt="Memory"
                  className="w-full h-full object-cover"
                />
                {/* Gradient vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
                {/* Card sheen */}
                <div className="celeb-card-sheen" />
              </div>

              {/* Text area */}
              <div
                className="px-5 sm:px-6 py-5 bg-[#fbf4e7] border-t border-soft-gold/25 paper-breathe"
                style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/paper-fibers.png')" }}
              >
                <div className="text-center space-y-3">
                  <p className="handwrite-font handwrite-message break-words">"{data.message}"</p>
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-px w-8 bg-[#8a5f34]/30" />
                    <div className="w-1.5 h-1.5 rounded-full bg-[#8a5f34]/30" />
                    <div className="h-px w-8 bg-[#8a5f34]/30" />
                  </div>
                  <p className="handwrite-font handwrite-from">From: {data.sender}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Wax seal — decorative, bottom right corner */}
          <div
            className="celeb-seal absolute -bottom-4 -right-2 sm:-right-4 w-14 h-14 rounded-full flex items-center justify-center z-20 select-none"
            style={{
              background: 'radial-gradient(circle at 35% 35%, #d43658, #C41E3A 55%, #8b1228)',
              boxShadow: '0 4px 10px -2px rgba(196,30,58,0.45), inset 0 1px 0 rgba(255,255,255,0.18)',
            }}
          >
            <span className="material-icons-round text-white/90" style={{ fontSize: '22px' }}>redeem</span>
          </div>
        </div>

        {/* ── Stars Answered ── */}
        <div
          className="celeb-blessing relative w-full bg-[#fffdfa] notepad-shadow rounded-sm border border-soft-gold/20 border-l-[5px] border-l-accent-red"
        >
          {/* Notepad holes — decorative, only on wider screens */}
          <div className="hidden sm:flex absolute left-3 top-0 bottom-0 flex-col justify-around pointer-events-none" aria-hidden>
            {[0,1,2].map(i => (
              <div key={i} className="w-3 h-3 rounded-full bg-[#f0e6d6] border border-soft-gold/30" />
            ))}
          </div>

          <div className="p-5 sm:p-6 sm:pl-8">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="text-accent-red w-4 h-4 flex-shrink-0" />
              <h3 className="step-title text-sm sm:text-base">Stars Answered</h3>
            </div>

            {isGeneratingBlessing ? (
              <div className="flex items-center gap-3 py-2">
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 bg-accent-red rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-accent-red rounded-full animate-bounce" style={{animationDelay: '120ms'}} />
                  <div className="w-1.5 h-1.5 bg-accent-red rounded-full animate-bounce" style={{animationDelay: '240ms'}} />
                </div>
                <span className="text-[11px] font-display font-medium uppercase tracking-widest text-deep-gold/40">Weaving magic…</span>
              </div>
            ) : (
              <blockquote className="font-serif text-base sm:text-lg text-deep-gold/80 leading-relaxed italic">
                "{blessing}"
              </blockquote>
            )}
          </div>
        </div>

        {/* ── Create your own gift CTA ── */}
        <div className="celeb-cta w-full flex flex-col gap-3">
          <button
            onClick={() => { window.location.href = window.location.origin + window.location.pathname; }}
            className="w-full py-3.5 rounded-sm bg-accent-red hover:bg-accent-red/90 active:bg-accent-red/80 text-white font-bold text-base shadow-xl shadow-accent-red/20 transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <span className="material-icons-round text-[18px]">redeem</span>
            I want to make one too!
          </button>

          {/* Ornamental footer */}
          <p className="text-center font-display text-[10px] font-medium uppercase tracking-[0.25em] text-champagne/30 select-none">
            ✦ &nbsp; Made with love &nbsp; ✦
          </p>

          {/* GitHub Open Source footer */}
          <a
            href="https://github.com/Yukiz711/Presently"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center justify-center gap-2 text-champagne/30 hover:text-champagne/60 transition-colors duration-300 w-full"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            <span className="text-[10px] font-medium tracking-wide">Open Source</span>
          </a>
        </div>

      </div>
    </div>
  );

  return (
    <>
      <style>{boxStyles}</style>
      
      {/* Background Music Player */}
      <audio 
        ref={audioRef} 
        loop
        preload="auto"
        src="/andriig-happy-birthday-471211.mp3" 
        className="hidden"
      />

      {/* Persistent Mute Toggle (Only show after unboxing starts) - Liquid Glass Style */}
      {stage !== GiftStage.LOCKED && (
          <button
            onClick={toggleMute}
            className="fixed fixed-top-safe top-4 right-4 sm:top-6 sm:right-6 z-[60] p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-white/10 backdrop-blur-2xl hover:bg-white/10 text-gold transition-all duration-300 group cursor-pointer shadow-premium"
            style={{ background: 'rgba(255,255,255,0.06)' }}
            title={isMuted ? "Unmute Music" : "Mute Music"}
          >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              <div className="absolute inset-0 rounded-2xl border border-gold/0 group-hover:border-gold/20 transition-colors"></div>
          </button>
      )}

      {/* Stage Rendering */}
      {stage === GiftStage.LOCKED && renderLocked()}
      {stage === GiftStage.UNBOXING && renderUnboxing()}
      {(stage === GiftStage.CAKE || stage === GiftStage.WISH || stage === GiftStage.BLOWING) && renderCake()}
      {stage === GiftStage.CELEBRATION && renderCelebration()}
    </>
  );
};

export default ReceiverGift;