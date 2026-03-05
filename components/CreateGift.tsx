import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GiftData } from '../types';
import { polishMessage } from '../services/geminiService';
import { Gift, Share2 } from './Icons';
import { BIRTHDAY_IMAGES, getThumbUrl, getFullUrl, compressImage, compressDataUrlForShare } from '../constants';
import LZString from 'lz-string';

// Skeleton loader for images
const ImageWithSkeleton: React.FC<{ src: string; alt: string; className?: string }> = ({ src, alt, className }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative w-full h-full">
      {!loaded && <div className="absolute inset-0 skeleton rounded" />}
      <img
        src={src}
        alt={alt}
        className={`${className} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
};

type VoiceState = 'idle' | 'recording' | 'playback';

interface CreateGiftProps {
  onPreview: (data: GiftData) => void;
}

const CreateGift: React.FC<CreateGiftProps> = ({ onPreview }) => {
  const [formData, setFormData] = useState<GiftData>({
    sender: '',
    recipient: '',
    message: '',
    imageId: 0,
    openDate: new Date().toISOString().split('T')[0],
  });
  const [isPolishing, setIsPolishing] = useState(false);
  const [isWrapping, setIsWrapping] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Voice recording state
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [playbackSeconds, setPlaybackSeconds] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordedDurationRef = useRef(0);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    };
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setFormData(prev => ({ ...prev, customImageUrl: compressed, imageId: undefined }));
    } catch {
      alert('图片上传失败，请重试');
    }
  };

  const handlePolish = async () => {
    if (!formData.message || !formData.sender || !formData.recipient) return;
    setIsPolishing(true);
    try {
      const refined = await polishMessage(formData.message, formData.sender, formData.recipient);
      setFormData(prev => ({ ...prev, message: refined, originalMessage: prev.message }));
    } catch (e) {
      alert("AI Polish failed. Using original text.");
    } finally {
      setIsPolishing(false);
    }
  };

  const handleGenerate = async () => {
    setIsWrapping(true);
    const payload: Record<string, string> = {
      t: formData.recipient,
      f: formData.sender,
      m: formData.message,
      i: (formData.imageId ?? 0).toString(),
      d: formData.openDate || '',
    };
    if (formData.customImageUrl) {
      try {
        const small = await compressDataUrlForShare(formData.customImageUrl);
        payload.c = small;
      } catch { /* fall back to preset image */ }
    }
    const compressed = LZString.compressToEncodedURIComponent(JSON.stringify(payload));
    const baseUrl = window.location.href.split('?')[0].split('#')[0];
    const link = `${baseUrl}#${compressed}`;

    // Small delay for the "weaving magic..." animation
    await new Promise(r => setTimeout(r, 1200));
    setGeneratedLink(link);
    setIsWrapping(false);
  };

  // Voice recording helpers
  const startRecording = useCallback(() => {
    setVoiceState('recording');
    setRecordSeconds(0);
    timerRef.current = setInterval(() => {
      setRecordSeconds(prev => {
        if (prev >= 59) {
          stopRecording();
          return 60;
        }
        return prev + 1;
      });
    }, 1000);
  }, []);

  const stopRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRecordSeconds(prev => {
      recordedDurationRef.current = prev;
      return prev;
    });
    setVoiceState('playback');
    setPlaybackSeconds(0);
  }, []);

  const togglePlayback = useCallback(() => {
    if (isPlaying) {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    setPlaybackSeconds(0);
    const dur = recordedDurationRef.current || 5;
    playTimerRef.current = setInterval(() => {
      setPlaybackSeconds(prev => {
        if (prev >= dur - 1) {
          if (playTimerRef.current) clearInterval(playTimerRef.current);
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
  }, [isPlaying]);

  const deleteRecording = useCallback(() => {
    if (playTimerRef.current) clearInterval(playTimerRef.current);
    setIsPlaying(false);
    setVoiceState('idle');
    setRecordSeconds(0);
    setPlaybackSeconds(0);
  }, []);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = String(s % 60).padStart(2, '0');
    return `${m}:${sec}`;
  };

  // Get current preview image URL
  const previewImageUrl = formData.customImageUrl || getFullUrl(formData.imageId ?? 0);

  // Can generate?
  const canGenerate = !!formData.recipient && !!formData.sender && !!formData.message;

  // ==========================================
  // GIFT WRAPPED — Success Screen (Gifter theme)
  // ==========================================
  if (generatedLink) {
    return (
      <div className="create-gift-page min-h-screen flex flex-col virtual-desk">
        {/* Header */}
        <header className="w-full h-14 sm:h-16 px-4 sm:px-6 lg:px-8 flex justify-between items-center bg-white/40 backdrop-blur-md sticky top-0 z-50 border-b border-soft-gold/20">
          <div className="flex items-center gap-2">
            <span className="material-icons-round text-accent-red text-2xl">redeem</span>
            <h1 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-deep-gold">Presently<span className="text-accent-red">.</span></h1>
            <span className="text-[11px] text-deep-gold/50 font-medium tracking-wide border-l border-soft-gold/30 pl-2 ml-0.5">此刻礼</span>
          </div>
        </header>

        <main className="flex-grow flex flex-col items-center justify-center p-6">
          <div className="max-w-md w-full">
            <div className="bg-[#fffdfa] notepad-shadow rounded-sm p-8 sm:p-12 text-center space-y-8 border border-soft-gold/20">
              {/* Icon */}
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent-red/10">
                <span className="material-icons-round text-accent-red text-4xl">card_giftcard</span>
              </div>

              <div className="space-y-3">
                <h2 className="step-title text-3xl sm:text-4xl">Gift Wrapped!</h2>
                <p className="text-deep-gold/60 font-display text-sm leading-relaxed">
                  Your gift is ready to send.<br/>
                  Share this link with <span className="text-deep-gold font-semibold">{formData.recipient}</span>.
                </p>
              </div>

              {/* Link display */}
              <div className="bg-soft-gold/10 p-4 rounded border border-soft-gold/30 break-all text-xs font-mono text-deep-gold/70 select-all max-h-28 overflow-y-auto text-left custom-scrollbar">
                {generatedLink}
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedLink);
                    alert("Copied to clipboard!");
                  }}
                  className="w-full py-3.5 rounded-sm bg-accent-red hover:bg-accent-red/90 text-white font-bold text-base shadow-xl shadow-accent-red/20 transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-icons-round text-lg">share</span>
                  Copy Link to Share
                </button>

                <button
                  onClick={() => onPreview(formData)}
                  className="w-full py-3 border-2 border-deep-gold/30 text-deep-gold font-semibold text-sm rounded-sm hover:bg-soft-gold/10 transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-icons-round text-lg">visibility</span>
                  Open Preview Now
                </button>
              </div>

              {/* Divider + Create Another */}
              <div className="flex items-center gap-4 pt-2">
                <span className="flex-1 h-px bg-gradient-to-r from-transparent to-soft-gold/40"></span>
                <button
                  onClick={() => setGeneratedLink(null)}
                  className="text-[10px] text-deep-gold/40 hover:text-deep-gold uppercase tracking-widest transition-colors font-display font-bold"
                >
                  Create Another
                </button>
                <span className="flex-1 h-px bg-gradient-to-l from-transparent to-soft-gold/40"></span>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ==========================================
  // CREATE FORM — Gifter Warm Desk Interface
  // ==========================================
  return (
    <div className="create-gift-page font-display min-h-screen flex flex-col virtual-desk">
      {/* Header */}
      <header className="w-full h-14 sm:h-16 px-4 sm:px-6 lg:px-8 flex justify-between items-center bg-white/40 backdrop-blur-md sticky top-0 z-50 border-b border-soft-gold/20">
        <div className="flex items-center gap-2">
          <span className="material-icons-round text-accent-red text-2xl">redeem</span>
          <h1 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-deep-gold">Presently<span className="text-accent-red">.</span></h1>
          <span className="text-[11px] text-deep-gold/50 font-medium tracking-wide border-l border-soft-gold/30 pl-2 ml-0.5">此刻礼</span>
        </div>
        <div className="hidden sm:flex items-center gap-4 lg:gap-8 text-xs sm:text-sm font-medium text-deep-gold/70">
          <span className="text-accent-red border-b-2 border-accent-red cursor-default">Personalize</span>
          <span className="text-deep-gold/40">Review</span>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-grow relative flex flex-col items-center justify-start pt-8 sm:pt-10 lg:pt-12 pb-28 sm:pb-32 px-3 sm:px-4 lg:px-6 overflow-x-hidden">
        <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start relative">

          {/* ========== LEFT PANEL — Notepad Aside ========== */}
          <aside className="lg:col-span-4 order-1 lg:order-1 lg:sticky lg:top-24">
            <div className="bg-[#fffdfa] notepad-shadow p-4 sm:p-6 lg:p-8 rounded-sm border-l-4 sm:border-l-8 border-accent-red relative sm:-rotate-1">
              {/* Notepad holes */}
              <div className="absolute -left-4 top-0 bottom-0 hidden sm:flex flex-col justify-around py-4">
                <div className="w-3 h-3 rounded-full bg-deep-gold/10"></div>
                <div className="w-3 h-3 rounded-full bg-deep-gold/10"></div>
                <div className="w-3 h-3 rounded-full bg-deep-gold/10"></div>
                <div className="w-3 h-3 rounded-full bg-deep-gold/10"></div>
              </div>

              <h2 className="step-title text-2xl sm:text-3xl mb-6 sm:mb-8 border-b border-soft-gold/30 pb-2">Personalize</h2>

              <div className="space-y-6">
                {/* Occasion */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-deep-gold/60 mb-3">Occasion</label>
                  <div className="flex gap-2">
                    <button className="flex-1 py-2 px-3 rounded text-xs font-semibold bg-accent-red text-white shadow-sm">Birthday</button>
                    <button className="flex-1 py-2 px-3 rounded text-xs font-semibold text-deep-gold/60 hover:text-deep-gold bg-soft-gold/10 border border-soft-gold/30">New Year</button>
                  </div>
                </div>

                {/* Name inputs */}
                <div className="space-y-5">
                  <div className="relative">
                    <input
                      className="peer w-full bg-transparent border-0 border-b border-soft-gold/50 py-2 px-0 text-sm text-deep-gold focus:ring-0 focus:border-accent-red placeholder-transparent transition-colors"
                      id="recipient"
                      placeholder="Recipient Name"
                      type="text"
                      value={formData.recipient}
                      onChange={e => setFormData({...formData, recipient: e.target.value})}
                    />
                    <label className="absolute left-0 -top-3.5 text-deep-gold/60 text-xs transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-accent-red" htmlFor="recipient">Recipient Name</label>
                  </div>
                  <div className="relative">
                    <input
                      className="peer w-full bg-transparent border-0 border-b border-soft-gold/50 py-2 px-0 text-sm text-deep-gold focus:ring-0 focus:border-accent-red placeholder-transparent transition-colors"
                      id="sender"
                      placeholder="Sender Name"
                      type="text"
                      value={formData.sender}
                      onChange={e => setFormData({...formData, sender: e.target.value})}
                    />
                    <label className="absolute left-0 -top-3.5 text-deep-gold/60 text-xs transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-accent-red" htmlFor="sender">Sender Name</label>
                  </div>
                </div>

                {/* Message */}
                <div className="flex flex-col">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-deep-gold/60 mb-2">Blessing Message</label>
                  <textarea
                    className="w-full h-24 bg-transparent border border-soft-gold/30 rounded p-4 text-sm text-deep-gold placeholder-deep-gold/30 focus:ring-1 focus:ring-accent-red focus:border-accent-red resize-none leading-relaxed italic font-serif"
                    placeholder="Write your heartfelt message here..."
                    value={formData.message}
                    onChange={e => setFormData({...formData, message: e.target.value})}
                  />
                  <button
                    onClick={handlePolish}
                    disabled={isPolishing || !formData.message}
                    className="mt-3 w-full py-2 px-4 bg-white hover:bg-soft-gold/10 text-accent-red border border-accent-red/20 rounded text-[10px] font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-base">auto_awesome</span>
                    {isPolishing ? (
                      <span className="flex items-center gap-1">
                        Refining
                        <span className="flex gap-0.5">
                          <span className="w-1 h-1 bg-accent-red rounded-full animate-bounce" style={{animationDelay: '0ms'}}></span>
                          <span className="w-1 h-1 bg-accent-red rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                          <span className="w-1 h-1 bg-accent-red rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
                        </span>
                      </span>
                    ) : 'Refine with AI'}
                  </button>
                </div>

                {/* Voice Blessing */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-deep-gold/60 mb-2">Voice Blessing</label>

                  {/* Idle state */}
                  {voiceState === 'idle' && (
                    <div className="flex flex-col items-center gap-3 py-4 border border-dashed border-soft-gold/40 rounded bg-soft-gold/5">
                      <button
                        onClick={startRecording}
                        className="w-14 h-14 rounded-full bg-accent-red/10 hover:bg-accent-red/20 flex items-center justify-center transition-all group"
                      >
                        <span className="material-symbols-outlined text-accent-red text-2xl group-hover:scale-110 transition-transform">mic</span>
                      </button>
                      <p className="text-[11px] text-deep-gold/50">Tap to record a voice message</p>
                      <p className="text-[10px] text-deep-gold/35">Up to 60 seconds</p>
                    </div>
                  )}

                  {/* Recording state */}
                  {voiceState === 'recording' && (
                    <div className="flex flex-col items-center gap-3 py-4 border border-accent-red/30 rounded bg-accent-red/[0.03]">
                      <div className="flex items-center gap-3">
                        <span className="recording-dot w-2.5 h-2.5 rounded-full bg-accent-red"></span>
                        <span className="text-sm font-mono text-accent-red font-semibold tabular-nums">{formatTime(recordSeconds)}</span>
                      </div>
                      <div className="flex items-end gap-[3px] h-8">
                        {[40,70,50,90,30,60,80,45,55,75,35,65].map((h, i) => (
                          <span key={i} className="voice-bar w-[3px] rounded-full bg-accent-red/60" style={{height: `${h}%`}}></span>
                        ))}
                      </div>
                      <button
                        onClick={stopRecording}
                        className="w-12 h-12 rounded-full bg-accent-red hover:bg-accent-red/90 flex items-center justify-center transition-all shadow-md shadow-accent-red/20"
                      >
                        <span className="material-symbols-outlined text-white text-xl">stop</span>
                      </button>
                    </div>
                  )}

                  {/* Playback state */}
                  {voiceState === 'playback' && (
                    <div className="flex flex-col gap-3 py-4 px-4 border border-soft-gold/30 rounded bg-soft-gold/5">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={togglePlayback}
                          className="w-9 h-9 rounded-full bg-accent-red flex items-center justify-center flex-shrink-0 shadow-sm hover:bg-accent-red/90 transition-all"
                        >
                          <span className="material-symbols-outlined text-white text-lg">{isPlaying ? 'pause' : 'play_arrow'}</span>
                        </button>
                        <div className="flex-1 flex flex-col gap-1">
                          <div className="relative w-full h-1.5 bg-soft-gold/30 rounded-full overflow-hidden">
                            <div
                              className="absolute left-0 top-0 h-full bg-accent-red rounded-full transition-all"
                              style={{width: `${recordedDurationRef.current > 0 ? (playbackSeconds / recordedDurationRef.current) * 100 : 0}%`}}
                            ></div>
                          </div>
                          <div className="flex justify-between text-[10px] text-deep-gold/40 font-mono tabular-nums">
                            <span>{formatTime(playbackSeconds)}</span>
                            <span>{formatTime(recordedDurationRef.current)}</span>
                          </div>
                        </div>
                        <button
                          onClick={deleteRecording}
                          className="w-7 h-7 rounded-full hover:bg-accent-red/10 flex items-center justify-center transition-all flex-shrink-0"
                        >
                          <span className="material-symbols-outlined text-deep-gold/40 hover:text-accent-red text-base">delete</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </aside>

          {/* ========== RIGHT PANEL — Photo Picker + Card Preview ========== */}
          <div className="lg:col-span-8 order-2 lg:order-2 flex flex-col items-center">

            {/* Card Preview */}
            <div className="w-full max-w-[340px] sm:max-w-[400px] md:max-w-[460px] mb-10 sm:mb-12 lg:mb-16 relative pt-0 md:pt-10 order-2">
              {/* Title (moves above card on md+) */}
              <div className="mb-4 md:mb-0 md:absolute md:-top-2 md:left-0 md:right-0">
                <h2 className="step-title text-2xl sm:text-3xl">Gift preview</h2>
              </div>

              <div className="greeting-card bg-white p-1.5 sm:p-2 border border-soft-gold/20 shadow-lg">
                <div className="flex flex-col bg-[#fff9ef]" style={{aspectRatio: '3/4'}}>
                  {/* Image area */}
                  <div className="relative flex-1 min-h-0 overflow-hidden">
                    <ImageWithSkeleton
                      src={previewImageUrl}
                      alt="Selected Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
                    <div className="card-sheen"></div>

                    {/* Voice badge (shown when recording exists) */}
                    {voiceState === 'playback' && (
                      <div className="absolute bottom-3 right-3 z-10">
                        <div className="voice-pill inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-sm text-deep-gold rounded-full pl-2 pr-3 py-1.5 shadow-lg cursor-pointer hover:bg-white transition-all border border-soft-gold/20">
                          <span className="w-6 h-6 rounded-full bg-accent-red flex items-center justify-center flex-shrink-0 shadow-sm">
                            <span className="material-symbols-outlined" style={{fontSize: '13px', color: '#fff'}}>play_arrow</span>
                          </span>
                          <span className="text-[9px] font-semibold tracking-wide font-display leading-tight text-deep-gold/80">A voice message<br/>for you ♡</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Text area */}
                  <div
                    className="relative flex-shrink-0 px-4 sm:px-6 py-3 sm:py-4 bg-[#fbf4e7] border-t border-soft-gold/25 paper-breathe overflow-y-auto card-text-scroll"
                    style={{
                      minHeight: '28%',
                      maxHeight: '42%',
                      backgroundImage: "url('https://www.transparenttextures.com/patterns/paper-fibers.png')",
                    }}
                  >
                    <div className="relative flex flex-col justify-center text-center gap-1.5 sm:gap-2">
                      <h3 className="handwrite-font handwrite-message">
                        {formData.message ? `"${formData.message}"` : '"Your message will appear here..."'}
                      </h3>
                      <div className="w-12 h-[2px] bg-[#8a5f34]/70 mx-auto rotate-[-1deg] flex-shrink-0"></div>
                      <p className="handwrite-font handwrite-from flex-shrink-0">
                        From: {formData.sender || 'Your Name'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Photo Picker */}
            <section className="w-full max-w-2xl px-0 sm:px-4 py-6 sm:py-8 relative order-1">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
                <h3 className="step-title text-2xl sm:text-3xl">Pick a photo</h3>
                <div className="flex gap-3 sm:gap-4">
                  <button className="text-[10px] font-bold text-accent-red uppercase tracking-widest border-b-2 border-accent-red pb-1">Preset</button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[10px] font-bold text-deep-gold/40 uppercase tracking-widest hover:text-deep-gold pb-1"
                  >
                    Uploads
                  </button>
                </div>
              </div>
              <div className="flex flex-nowrap overflow-x-auto overflow-y-visible gap-3 sm:gap-4 photo-scatter pt-3 pb-3 custom-scrollbar">
                {/* Upload thumb */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 p-1 bg-white shadow-md transform -rotate-2 hover:rotate-0 hover:scale-110 transition-all border border-soft-gold/10 ${
                    formData.customImageUrl ? 'ring-2 ring-accent-red' : ''
                  }`}
                >
                  {formData.customImageUrl ? (
                    <img src={formData.customImageUrl} alt="Uploaded" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full border-2 border-dashed border-soft-gold/30 flex flex-col items-center justify-center bg-gray-50">
                      <span className="material-symbols-outlined text-soft-gold text-lg">add</span>
                    </div>
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />

                {/* Preset images */}
                {BIRTHDAY_IMAGES.map((img, idx) => {
                  const isSelected = formData.imageId === idx && !formData.customImageUrl;
                  const rotations = [3, -3, 1, -1, 6, 2, -2, 4];
                  const rot = rotations[idx % rotations.length];
                  return (
                    <button
                      key={idx}
                      onClick={() => setFormData({...formData, imageId: idx, customImageUrl: undefined})}
                      title={img.label}
                      className={`relative w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 p-1 bg-white shadow-md hover:rotate-0 hover:scale-110 transition-all ${
                        isSelected ? 'ring-2 ring-accent-red shadow-lg' : ''
                      }`}
                      style={{transform: `rotate(${rot}deg)`}}
                    >
                      <ImageWithSkeleton src={getThumbUrl(idx)} alt={img.label} className="w-full h-full object-cover" />
                      {isSelected && (
                        <div className="absolute top-0 right-0 bg-accent-red text-white p-0.5">
                          <span className="material-icons-round text-[10px]">check</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Fixed bottom CTA */}
      <div className="fixed bottom-0 inset-x-0 z-50 px-3 sm:px-4 lg:px-6 pb-3 sm:pb-4 bg-gradient-to-t from-[#f0e6d6] via-[#f0e6d6]/95 to-transparent">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={handleGenerate}
            disabled={!canGenerate || isWrapping}
            className="w-full py-3.5 rounded-sm bg-accent-red hover:bg-accent-red/90 text-white font-bold text-base shadow-xl shadow-accent-red/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isWrapping ? 'weaving magic...' : 'Wrap gift'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateGift;
