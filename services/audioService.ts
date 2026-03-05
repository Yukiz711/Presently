let audioCtx: AudioContext | null = null;

const getCtx = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
};

export const initAudio = () => {
    const ctx = getCtx();
    if (ctx.state === 'suspended') {
        ctx.resume().catch(console.error);
    }
    return ctx;
};

export const playUnwrapSound = () => {
    const ctx = getCtx();
    const t = ctx.currentTime;
    
    // 1. Ethereal Swell (Unboxing magic)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    // Sweep up
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 2);
    
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.15, t + 1);
    gain.gain.linearRampToValueAtTime(0, t + 2.5);
    
    osc.start(t);
    osc.stop(t + 2.5);
    
    // 2. Paper/Friction Texture (Filtered Noise)
    const bufferSize = ctx.sampleRate * 2.0;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for(let i=0; i<bufferSize; i++) data[i] = Math.random() * 2 - 1;
    
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(1000, t);
    noiseFilter.frequency.linearRampToValueAtTime(2000, t + 1.5);

    const noiseGain = ctx.createGain();
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    
    noiseGain.gain.setValueAtTime(0, t);
    noiseGain.gain.linearRampToValueAtTime(0.08, t + 0.5);
    noiseGain.gain.linearRampToValueAtTime(0, t + 2);
    
    noise.start(t);
};

export const playBlowSound = () => {
    const ctx = getCtx();
    const t = ctx.currentTime;
    
    // Wind/Breath Burst
    const bufferSize = ctx.sampleRate * 1.5; 
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for(let i=0; i<bufferSize; i++) data[i] = Math.random() * 2 - 1;
    
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    // Filter sweep down to simulate air running out/extinguishing
    filter.frequency.setValueAtTime(1200, t);
    filter.frequency.exponentialRampToValueAtTime(100, t + 1.0);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.4, t + 0.1); // Fast attack
    gain.gain.exponentialRampToValueAtTime(0.01, t + 1.0); // Decay
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(t);
};

export const playCelebrationSound = () => {
    const ctx = getCtx();
    const t = ctx.currentTime;
    
    // 1. Major Chord Chimes (C Major 7: C, E, G, B)
    // Frequencies: C5(523), E5(659), G5(784), B5(987), C6(1046)
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.50];
    
    notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine'; // Pure tone
        osc.frequency.value = freq;
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        // Staggered start for arpeggio effect
        const start = t + i * 0.08;
        
        // Bell envelope
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.15, start + 0.02); // Attack
        gain.gain.exponentialRampToValueAtTime(0.001, start + 4); // Long Decay
        
        osc.start(start);
        osc.stop(start + 4.5);
    });
    
    // 2. High Sparkles
    for(let i=0; i<8; i++) {
         const osc = ctx.createOscillator();
         const gain = ctx.createGain();
         osc.type = 'triangle';
         osc.frequency.value = 1500 + Math.random() * 2000; // High random pitch
         
         osc.connect(gain);
         gain.connect(ctx.destination);
         
         const start = t + 0.2 + Math.random() * 1.5; // Random timing
         
         gain.gain.setValueAtTime(0, start);
         gain.gain.linearRampToValueAtTime(0.03, start + 0.05);
         gain.gain.linearRampToValueAtTime(0, start + 0.3);
         
         osc.start(start);
         osc.stop(start + 0.4);
    }
};