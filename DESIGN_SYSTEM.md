# Gifter — Visual Design Language

> **Design Philosophy**: A warm, handcrafted desk where every gift is wrapped with care.

---

## Core Design Principles

### 1. Analog Warmth (温暖的手作感)
- **Virtual desk metaphor**: The entire UI sits on a warm linen-textured surface, like a real writing desk
- **Tangible references**: Notepad, greeting card, photo polaroids — physical craft translated to pixels
- **Imperfect perfection**: Slight rotations, handwriting fonts, paper textures create authenticity

### 2. Ceremonial Restraint (仪式感优先)
- **Less is profound**: Every element serves the emotional journey
- **Controlled rhythm**: Gifter directs the experience — locked → unbox → wish → celebrate
- **Reverent pacing**: No rushing, honor every moment with purposeful transitions

### 3. Emotional Hierarchy
- **Primary**: The recipient's name, the message, the gift moment
- **Supporting**: Ornament (ribbons, particles, glows) that enhances without competing
- **Ambient**: Background texture and subtle animations that hold space

---

## Responsive Design Strategy

### Mobile-First Approach

All layouts are designed **mobile-first** and scale up for larger screens. Breakpoints follow Tailwind CSS defaults:

| Breakpoint | Width   | Target             |
|------------|---------|-------------------|
| Base       | < 640px | Mobile phones      |
| `sm`       | ≥ 640px | Large phones       |
| `md`       | ≥ 768px | Tablets            |
| `lg`       | ≥ 1024px| Laptops / Desktop  |
| `xl`       | ≥ 1280px| Large desktop      |

### Layout Principles

- **Single-column on mobile**, multi-column on desktop (`grid-cols-1 lg:grid-cols-12`)
- **Sticky header** at all sizes: `h-14 sm:h-16`
- **Fluid containers**: `max-w-7xl w-full` with responsive padding `px-3 sm:px-4 lg:px-6`
- **Fixed bottom CTA** on creation page: `fixed bottom-0 inset-x-0` with gradient fade
- Content reorders between breakpoints using `order-1 lg:order-2` utilities
- **Full-bleed immersive** for receiver screens (locked, unboxing, cake): `min-h-screen min-h-[100dvh]`
- Use `dvh` (dynamic viewport height) for mobile browser address bar compatibility

### Viewport Configuration
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
```
Disables pinch-to-zoom to protect the ceremonial full-screen experience on mobile.

### Touch & Safe Areas
- **Safe area padding**: `pb-safe` for bottom CTAs on notch devices
- **Fixed top safe area**: `fixed-top-safe` for floating controls (mute button)
- Touch targets: minimum 44×44px on all interactive elements
- Scroll momentum: `-webkit-overflow-scrolling: touch` where needed

---

## Visual Foundation

### Color Palette

#### Warm Desk (Light Theme — Gifter Creation & Receiver Locked/Cake)

**Desk Surface** — *The warm linen workspace*
```
Desk Background: #f0e6d6 (body background, virtual desk)
Notepad White:   #fffdfa (card/panel backgrounds)
Paper Warmth:    #fff9ef (greeting card interior)
Aged Paper:      #fbf4e7 (card text area, vintage feel)
```

**Gold Tones** — *Ink, text, and accents*
```
Deep Gold:    #92744B (primary text color — body default)
Soft Gold:    #E5D1B0 (borders, dividers, muted UI)
Champagne:    #F7E7CE (light highlights)
Champagne Light: #FAF3E0 (tag/label backgrounds)
Champagne Dark:  #D4AF37 (gold accents, ribbon highlights)
```

**Accent Red** — *Primary CTA, active states, brand dot*
```
Accent Red: #C41E3A (buttons, active tabs, recording indicators)
```
*Usage*: Wrap Gift CTA, AI Refine button, active nav states, brand logo dot

#### Gift Box Colors (2D Flat Illustration)

**Burgundy Red Box** — *The gift box itself*
```
Box Gradient: linear-gradient(155deg, #9A2135 → #7A1525 → #5A0D1B)
Box Shadow: rgba(74, 10, 22, 0.55)
```

**Gold Ribbon & Bow**
```
Ribbon Primary: linear-gradient(#C4A265 → #A6875A)
Ribbon Knot:    radial-gradient(#D4BC8E → #B89B6A → #8C7249)
Ribbon Trim:    #d4bc8e (border accents)
```

#### Dark Theme (Cake "Lights Off" State)

When the candle stage activates "lights off", all UI smoothly transitions:
```
Room Darkness:  radial-gradient(rgba(30,20,55,0.78) → rgba(8,6,25,0.98))
Transition:     2500ms ease-in-out (all color properties)
Text:           text-white, text-champagne (replaces text-deep-gold)
Input Borders:  border-white/20 (replaces border-soft-gold/50)
Panels:         bg-white/[0.06] backdrop-blur-xl (replaces bg-[#fffdfa])
Suggestions:    bg-white/5 border-white/10 text-white/60
```
All transitions use `transition-colors duration-[2500ms]` for a cinematic atmosphere shift.

### Typography

#### Font Families

**Serif — Playfair Display** (Emotional voice)
```
font-serif: ['Playfair Display', serif]
```
- Elegant, editorial, timeless
- Use for: Section titles (`step-title`), hero headings, ceremonial text
- Weights: Regular (400), Semibold (600), Bold (700)
- Italic variant for emphasis

**Sans — Manrope** (Functional voice)
```
font-display: ['Manrope', sans-serif]
```
- Clean, geometric, modern warmth
- Use for: Body text, labels, UI controls, instructions
- Weights: Light (300), Regular (400), Medium (500), Semibold (600), Bold (700)
- **Default body font** (`font-family: 'Manrope', sans-serif` on `body`)

**Handwriting — Caveat** (Personal touch)
```
font-hand: ['Caveat', cursive]
```
- Casual, natural handwriting feel
- Use for: Gift card message, "From:" name, gift tag text
- Weights: Medium (500), Bold (700)

#### Type Scale & Hierarchy

**Step Titles** (Section headers on creation & receiver pages)
```css
.step-title {
  font-family: 'Playfair Display', serif;
  font-weight: 600;
  color: rgba(146, 116, 75, 0.8);
  line-height: 1.25;
}
/* Sizes: text-2xl sm:text-3xl */
```

**Headings** (Brand & page-level)
```tsx
Brand Logo:     font-serif text-lg sm:text-xl font-bold tracking-tight text-deep-gold
Receiver Hero:  font-serif text-2xl sm:text-3xl lg:text-4xl text-deep-gold font-medium
Cake Title:     font-serif text-3xl sm:text-4xl font-semibold text-deep-gold (→ text-champagne when lights off)
```

**Handwriting** (Card content — responsive via clamp)
```css
.handwrite-to      { font-size: clamp(1.15rem, 3.6vw, 1.5rem); transform: rotate(-1deg); }
.handwrite-message  { font-size: clamp(1.3rem, 4.4vw, 2rem); line-height: 1.3; transform: rotate(-0.6deg); }
.handwrite-from     { font-size: clamp(1rem, 2.8vw, 1.25rem); transform: rotate(0.8deg); }
/* All with text-shadow: 0.4px 0.4px 0 rgba(47, 36, 24, 0.35) for ink effect */
```

**Micro** (Labels & metadata)
```tsx
Labels:       text-[10px] font-bold uppercase tracking-widest text-deep-gold/60
Instructions: text-xs sm:text-sm text-deep-gold/50 font-medium uppercase tracking-[0.2em]
Ghost Links:  text-[10px] text-deep-gold/40 hover:text-deep-gold uppercase tracking-widest
```

### Spacing & Layout

#### Responsive Vertical Rhythm
```
Tight (labels → inputs):   gap-2 to gap-3 (0.5–0.75rem)
Comfortable (sections):    gap-6 sm:gap-8 (1.5–2rem)
Panel grids:               gap-6 sm:gap-8 lg:gap-12
Page top padding:           pt-8 sm:pt-10 lg:pt-12
Page bottom (CTA space):   pb-28 sm:pb-32
```

#### Responsive Container Widths
```
Full layout:      max-w-7xl w-full
Notepad aside:    lg:col-span-4 (within 12-col grid)
Right panel:      lg:col-span-8
Card preview:     max-w-[340px] sm:max-w-[400px] md:max-w-[460px]
Photo picker:     max-w-2xl
Success card:     max-w-md
Receiver wish:    max-w-md
Gift box:         w-64 h-64 sm:w-80 sm:h-80
```

#### Padding Philosophy
- **Responsive outer**: `px-3 sm:px-4 lg:px-6` — tighter on mobile, breathing room on desktop
- **Panel inner**: `p-4 sm:p-6 lg:p-8` — scales with container
- **Card inner**: `p-1.5 sm:p-2` (greeting card frame), `px-4 sm:px-6 py-3 sm:py-4` (text area)

### Material & Depth

#### Desk Surface (Virtual Desk Texture)
```css
.virtual-desk {
  background-color: #f0e6d6;
  background-image:
    radial-gradient(#dccbb0 0.5px, transparent 0.5px),
    radial-gradient(#dccbb0 0.5px, #f0e6d6 0.5px);
  background-size: 20px 20px;
  background-position: 0 0, 10px 10px;
}
```
Subtle dot grid pattern simulates linen paper texture.

#### Notepad Panel
```css
.notepad-shadow {
  box-shadow: 0 10px 25px -5px rgba(146, 116, 75, 0.15);
}
/* Structure: bg-[#fffdfa] rounded-sm border-l-4 sm:border-l-8 border-accent-red */
/* Desktop: sm:-rotate-1 for casual angle */
/* Notepad holes: hidden sm:flex — only on sm+ */
```

#### Greeting Card (Preview)
```css
.greeting-card {
  transform: rotate(1deg);
  box-shadow: 0 18px 30px -16px rgba(146, 116, 75, 0.45),
              0 8px 16px -10px rgba(0, 0, 0, 0.2);
  animation: cardFloat 4.8s ease-in-out infinite;
}
/* Mobile override: animation none, transform none, simplified shadow */
@media (max-width: 639px) {
  .greeting-card { transform: none; animation: none; }
}
```

#### Card Sheen (Light sweep animation)
```css
.card-sheen {
  background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.62) 50%, transparent 100%);
  transform: rotate(12deg);
  mix-blend-mode: screen;
  animation: cardSheen 5.8s ease-in-out infinite;
}
```

#### Paper Texture Overlay
```
Gift card text area:
  background-image: url('https://www.transparenttextures.com/patterns/paper-fibers.png')
Gift box texture:
  background-image: url('https://www.transparenttextures.com/patterns/cream-paper.png')
  opacity: 0.06
```

#### Shadows

**Physical objects (on warm desk)**
```
Greeting card:    0 18px 30px -16px rgba(146,116,75,0.45), 0 8px 16px -10px rgba(0,0,0,0.2)
Notepad:          0 10px 25px -5px rgba(146,116,75,0.15)
Photo polaroid:   shadow-md (standard Tailwind)
Gift box:         0 22px 34px -16px rgba(74,10,22,0.55), 0 10px 20px -12px rgba(0,0,0,0.45)
Gift box blurred: position absolute, -bottom-16, w-48 h-12 bg-black/20 blur-xl rounded-[100%]
```

**CTA Buttons**
```
Primary CTA: shadow-xl shadow-accent-red/20
Recording:   shadow-md shadow-accent-red/20
```

### Animation & Motion

#### Timing Functions

**Entrance** (Surprise & delight)
```
cubic-bezier(0.19, 1, 0.22, 1) — Anticipatory ease
Duration: 800ms–2s
```

**Interaction** (Responsive feedback)
```
ease-out or cubic-bezier(0.4, 0, 0.2, 1)
Duration: 150–300ms
✓ Micro-interactions: 150–200ms
✓ Button hovers: 200ms
✓ Input focus: 300ms
✗ Avoid >500ms for UI interactions
```

**Ambient** (Breathing life)
```
ease-in-out infinite
Duration: 3s–6s
```

**Atmospheric transition** (Lights-off theme shift)
```
Duration: 2500ms ease-in-out  
Used for: Cake page light-to-dark transition
```

#### Key Animations

**Gift Float** (Locked screen)
```css
@keyframes lockedFloat {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-15px) rotate(1deg); }
}
animation: lockedFloat 6s ease-in-out infinite;
```

**Card Float** (Preview card)
```css
@keyframes cardFloat {
  0%, 100% { transform: rotate(0.6deg) translateY(0px); }
  25%      { transform: rotate(1.2deg) translateY(-4px); }
  50%      { transform: rotate(0.7deg) translateY(-7px); }
  75%      { transform: rotate(1.35deg) translateY(-3px); }
}
animation: cardFloat 4.8s ease-in-out infinite;
```

**Ribbon Shimmer**
```css
@keyframes lockedShimmer {
  0%   { background-position: -200% center; }
  100% { background-position: 200% center; }
}
/* Applied with mix-blend-mode: overlay */
animation: lockedShimmer 3s infinite linear;
```

**Tag Sway** (Gift tag pendulum)
```css
@keyframes lockedTagSway {
  0%, 100% { transform: rotate(-5deg); }
  50% { transform: rotate(5deg); }
}
animation: lockedTagSway 5s ease-in-out infinite alternate;
```

**Glow Pulse** (Under gift box)
```css
@keyframes lockedPulseGlow {
  0%, 100% { opacity: 0.4; transform: scale(0.95); }
  50% { opacity: 0.8; transform: scale(1.05); }
}
animation: lockedPulseGlow 4s ease-in-out infinite;
```

**Floating Particles** (Ambient warm dust)
```css
@keyframes lockedFloatParticle {
  0%   { transform: translateY(100vh) scale(0); opacity: 0; }
  20%  { opacity: 0.8; }
  80%  { opacity: 0.8; }
  100% { transform: translateY(-20vh) scale(1); opacity: 0; }
}
/* Each particle: different duration (12-25s), different delay, different size (2-6px) */
/* Color: rgba(180, 150, 100, 0.4) */
```

**Paper Breathe** (Card text area)
```css
@keyframes paperBreathe {
  0%, 100% { filter: saturate(0.98) brightness(1); }
  50%      { filter: saturate(1.03) brightness(1.02); }
}
animation: paperBreathe 3.8s ease-in-out infinite;
```

**Fade In** (Content entrance)
```css
.animate-fade-in {
  animation: fadeIn 800ms cubic-bezier(0.19, 1, 0.22, 1);
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

#### Micro-interactions

**Hover States**
- Buttons: `hover:-translate-y-0.5` or `hover:-translate-y-1` + shadow increase (200ms)
- Photo polaroids: `hover:rotate-0 hover:scale-110` (returns from scattered rotation)
- Greeting card: Hover increases shadow depth
- Gift tag: `hover:rotate-2` (from rotate-6, 500ms ease)
- ✓ Use `transform: translateY()` instead of `scale()` on buttons to prevent layout shift

**Focus States**
```css
button:focus-visible, a:focus-visible, input:focus-visible, textarea:focus-visible {
  outline: 3px solid rgba(196, 30, 58, 0.4);
  outline-offset: 2px;
}
/* On creation page, custom override removes outline for cleaner aesthetic: */
.create-gift-page input:focus { outline: none; box-shadow: none; }
/* Instead uses: focus:border-accent-red (underline-style inputs) */
```

**Loading States**
- Three-dot bounce: staggered by 150ms, accent-red dots (`animate-bounce`)
- "Refining..." / "weaving magic..." text labels
- Never blocks — always indicates progress

**Cursor Feedback**
```css
button, a, [role="button"] { cursor: pointer; }
```
Global rule — all interactive elements have pointer cursor.

#### Voice Recording Animations
```css
.recording-dot { animation: recordPulse 1s ease-in-out infinite; }
.voice-bar     { animation: voiceWave 0.6s ease-in-out infinite alternate; }
/* 12 bars staggered: nth-child(n) { animation-delay: n * 0.08s } */
.voice-pill    { animation: voicePillGlow 2s ease-in-out infinite; }
```

### Iconography

#### Icon Sources
1. **Material Icons Round** — Brand icon (`redeem`), action icons (`share`, `visibility`, `card_giftcard`, `check`, `add`, `delete`, `stop`, `play_arrow`, `pause`)
2. **Material Symbols Outlined** — AI feature icon (`auto_awesome`), mic icon (`mic`)
3. **Lucide React** — Inline SVG icons: `Sparkles`, `Gift`, `Share2`, `Volume2`, `VolumeX`, `Wind`, `Mic`, `Send`

#### Style Guidelines
- Material Icons: `text-2xl` (24px) for headers, `text-lg` (18px) for buttons, `text-base` (16px) for inline
- Lucide: `size={16}` to `size={20}` — stroke-based, renders inline with text
- Color: `text-accent-red` (CTAs), `text-deep-gold` (informational), `text-gold` (on dark backgrounds)

---

## Component Patterns

### Header (Shared across all pages)
```tsx
<header className="
  w-full h-14 sm:h-16
  px-4 sm:px-6 lg:px-8
  flex justify-between items-center
  bg-white/40 backdrop-blur-md
  sticky top-0 z-50
  border-b border-soft-gold/20
">
  {/* Logo */}
  <div className="flex items-center gap-2">
    <span className="material-icons-round text-accent-red text-2xl">redeem</span>
    <h1 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-deep-gold">
      Gifter<span className="text-accent-red">.</span>
    </h1>
    {/* Tagline — hidden on mobile */}
    <span className="hidden sm:inline-block text-[11px] text-deep-gold/40 font-light italic ...">
      Every blessing, thoughtfully delivered.
    </span>
  </div>
</header>
```

### Buttons

#### Primary CTA (Accent Red)
```tsx
<button className="
  w-full py-3.5 rounded-sm
  bg-accent-red hover:bg-accent-red/90
  text-white font-bold text-base
  shadow-xl shadow-accent-red/20
  transition-all
  disabled:opacity-50 disabled:cursor-not-allowed
">
  Wrap gift
</button>
```

#### Secondary Action (Outlined)
```tsx
<button className="
  w-full py-3
  border-2 border-deep-gold/30
  text-deep-gold font-semibold text-sm rounded-sm
  hover:bg-soft-gold/10
  transition-all
">
  Open Preview Now
</button>
```

#### Ghost / Link Action
```tsx
<button className="
  text-[10px] text-deep-gold/40
  hover:text-deep-gold
  uppercase tracking-widest
  transition-colors font-display font-bold
">
  Create Another
</button>
```

#### Tab-style Buttons
```tsx
{/* Active */}
<button className="text-[10px] font-bold text-accent-red uppercase tracking-widest border-b-2 border-accent-red pb-1">
  Preset
</button>
{/* Inactive */}
<button className="text-[10px] font-bold text-deep-gold/40 uppercase tracking-widest hover:text-deep-gold pb-1">
  Uploads
</button>
```

#### Occasion Toggle
```tsx
{/* Selected */}
<button className="flex-1 py-2 px-3 rounded text-xs font-semibold bg-accent-red text-white shadow-sm">Birthday</button>
{/* Unselected */}
<button className="flex-1 py-2 px-3 rounded text-xs font-semibold text-deep-gold/60 hover:text-deep-gold bg-soft-gold/10 border border-soft-gold/30">New Year</button>
```

### Form Fields

#### Text Input (Floating Label, Underline Style)
```tsx
<div className="relative">
  <input
    className="peer w-full bg-transparent border-0 border-b border-soft-gold/50
      py-2 px-0 text-sm text-deep-gold
      focus:ring-0 focus:border-accent-red
      placeholder-transparent transition-colors"
    placeholder="Recipient Name"
  />
  <label className="
    absolute left-0 -top-3.5
    text-deep-gold/60 text-xs
    transition-all
    peer-placeholder-shown:text-sm peer-placeholder-shown:top-2
    peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-accent-red
  ">Recipient Name</label>
</div>
```

#### Textarea (Blessing Message)
```tsx
<textarea className="
  w-full h-24 bg-transparent
  border border-soft-gold/30 rounded p-4
  text-sm text-deep-gold
  placeholder-deep-gold/30
  focus:ring-1 focus:ring-accent-red focus:border-accent-red
  resize-none leading-relaxed italic font-serif
"/>
```

#### Label
```tsx
<label className="
  block text-[10px] font-bold uppercase tracking-widest text-deep-gold/60 mb-2
">
  Blessing Message
</label>
```

### Cards & Containers

#### Greeting Card (Preview — 3:4 aspect ratio)
```tsx
<div className="greeting-card bg-white p-1.5 sm:p-2 border border-soft-gold/20 shadow-lg">
  <div className="flex flex-col bg-[#fff9ef]" style={{aspectRatio: '3/4'}}>
    {/* Image area with sheen overlay */}
    <div className="relative flex-1 min-h-0 overflow-hidden">
      <img className="w-full h-full object-cover" />
      <div className="card-sheen"></div>
    </div>
    {/* Text area with paper texture */}
    <div className="px-4 sm:px-6 py-3 sm:py-4 bg-[#fbf4e7] border-t border-soft-gold/25 paper-breathe"
         style={{ minHeight: '28%', maxHeight: '42%' }}>
      <h3 className="handwrite-font handwrite-message">"message"</h3>
      <p className="handwrite-font handwrite-from">From: name</p>
    </div>
  </div>
</div>
```

#### Success Panel
```tsx
<div className="bg-[#fffdfa] notepad-shadow rounded-sm p-8 sm:p-12 text-center space-y-8 border border-soft-gold/20">
  {/* Icon circle */}
  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent-red/10">
    <span className="material-icons-round text-accent-red text-4xl">card_giftcard</span>
  </div>
  {/* Content */}
</div>
```

#### Link Display Box
```tsx
<div className="bg-soft-gold/10 p-4 rounded border border-soft-gold/30
  break-all text-xs font-mono text-deep-gold/70
  select-all max-h-28 overflow-y-auto text-left custom-scrollbar">
  {link}
</div>
```

### Photo Picker (Scattered Polaroids)
```tsx
<div className="flex flex-nowrap overflow-x-auto gap-3 sm:gap-4 photo-scatter pt-3 pb-3 custom-scrollbar">
  {/* Each photo: */}
  <button className="
    w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0
    p-1 bg-white shadow-md
    hover:rotate-0 hover:scale-110
    transition-all
  " style={{transform: `rotate(${rot}deg)`}}>
    <img className="w-full h-full object-cover" />
  </button>
</div>
```
- `.photo-scatter` applies `transform: rotate(-1deg)` to the container
- Each polaroid has a random rotation from `[3, -3, 1, -1, 6, 2, -2, 4]` degrees
- Selected state: `ring-2 ring-accent-red shadow-lg`

### Voice Recording

Three states: **idle**, **recording**, **playback**

```
Idle:       Dashed border container, mic button (w-14 h-14 rounded-full bg-accent-red/10)
Recording:  Red border, pulsing dot + timer, 12 animated voice bars, stop button
Playback:   Play/pause button, progress bar (bg-accent-red), delete button, timestamps
```

#### Voice Badge (on preview card)
```tsx
<div className="voice-pill inline-flex items-center gap-1.5
  bg-white/90 backdrop-blur-sm text-deep-gold rounded-full
  pl-2 pr-3 py-1.5 shadow-lg border border-soft-gold/20">
  <span className="w-6 h-6 rounded-full bg-accent-red flex items-center justify-center">▶</span>
  <span className="text-[9px] font-semibold">A voice message for you ♡</span>
</div>
```

### Skeleton Loading
```css
.skeleton {
  background: linear-gradient(90deg,
    rgba(229,209,176,0.3) 25%,
    rgba(229,209,176,0.5) 50%,
    rgba(229,209,176,0.3) 75%);
  background-size: 1000px 100%;
  animation: skeletonShimmer 2s ease-in-out infinite;
}
```
Used for image loading placeholders.

### Custom Scrollbars
```css
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background-color: #E5D1B0; border-radius: 20px; }
/* Global: ::-webkit-scrollbar { width: 0px; } — hides scrollbar by default */
```

---

## Page-Specific Design

### 1. Create Gift — Personalize (Gifter Warm Desk)

**Mood**: Creative workspace, warm and inviting, like writing at a desk

**Layout (Mobile-First)**:
- **Mobile** (`< lg`): Single column — photo picker → card preview → notepad form → fixed CTA
- **Desktop** (`lg+`): 12-column grid — notepad aside (4 cols, sticky) | photo picker + card preview (8 cols)
- Content reorders via `order-1 lg:order-1` / `order-2 lg:order-2`

**Header**: Sticky, `bg-white/40 backdrop-blur-md`, brand logo + tagline (hidden on mobile) + nav tabs (hidden on mobile)

**Notepad Aside** (Left panel on desktop):
- White paper with red left border (`border-l-4 sm:border-l-8 border-accent-red`)
- Slight rotation on desktop (`sm:-rotate-1`)
- Decorative notepad holes (hidden on mobile)
- Contains: Occasion toggle, recipient/sender inputs, message textarea, AI refine button, voice recording
- Sticky on desktop: `lg:sticky lg:top-24`

**Photo Picker** (Right panel):
- Horizontal scrolling strip of polaroid thumbnails
- Upload button + 8 preset images from Unsplash
- Thumbnails: `w-16 h-16 sm:w-20 sm:h-20`

**Card Preview** (Right panel):
- Live preview of the greeting card with 3:4 aspect ratio
- Responsive width: `max-w-[340px] sm:max-w-[400px] md:max-w-[460px]`
- Float animation on desktop, static on mobile

**Bottom CTA**: Fixed at bottom, full-width accent-red button, gradient fade-up background

### 2. Gift Wrapped — Success Screen

**Mood**: Accomplished, ready to share

**Layout**: Centered single card, same warm desk background

**Elements**:
- Gift icon in red circular badge
- "Gift Wrapped!" heading (step-title style)
- Recipient name highlighted
- Link display box (monospace, scrollable, selectable)
- Primary CTA: "Copy Link to Share"
- Secondary: "Open Preview Now"
- Ornamental divider with "Create Another" link

### 3. Locked Screen — Gift Awaiting (Receiver)

**Mood**: Anticipation, warmth, invitation to open

**Layout**: Full-screen immersive (`min-h-screen min-h-[100dvh]`), centered gift box

**Background**: Warm desk (`virtual-desk`) with floating golden particles

**Elements**:
- **Gift Box**: 2D flat illustration, CSS-only (no 3D transforms)
  - Burgundy red gradient base with bevels, highlights, depth illusions
  - Gold ribbons (vertical + horizontal) with woven texture pattern
  - Ribbon bow (CSS circles/semicircles) with gold knot
  - Box texture overlay (cream-paper pattern at 6% opacity)
  - Shimmer sweep animation (mix-blend-mode: overlay)
  - Responsive size: `w-64 h-64 sm:w-80 sm:h-80`
- **Gift Tag**: Swaying pendulum animation, cream paper with gold border
  - Shows "To: {recipient}" and "From: {sender}" in handwriting font
  - Connected to box via thin gold "string"
  - Hover: reduces rotation for readability
- **Floating Particles**: 5 gold dust particles, each with unique timing
- **Glow**: Radial gradient behind box, pulsing animation

**Interactions**:
- Entire screen is tappable: `cursor-pointer select-none onClick`
- Box floats with 6s ease-in-out animation
- On tap: Box scales up and fades out (`transform: scale(1.08); opacity: 0`)
- Glow intensifies on open (`scale(1.5)`)
- Text below: "A special moment awaits" + pulsing "Tap anywhere to open"

**Header**: Same shared header with "A gift for you" label

### 4. Unboxing — Transition (Receiver)

**Mood**: Magical reveal, brief wonder

**Layout**: Full-screen centered, no scrolling

**Elements**:
- Warm desk background with champagne glow
- Floating particles (3 warm gold particles)
- Central golden light burst: `animate-[ping_2.5s_ease-in]`
  - Gold dot with large `box-shadow` glow (120px + 200px radius)
- Duration: ~1.6 seconds total, auto-transitions to Cake stage

**Interactions**: None — purely a transition animation

### 5. Cake & Wish — Make a Wish (Receiver)

**Mood**: Intimate, quiet, hopeful → cinematic darkness

**Layout**: Full-screen centered, vertical stack (`flex flex-col items-center justify-center`)

**Two Phases** (smooth transition via CSS transitions at `duration-[2500ms]`):

**Phase 1 — Lights On** (warm desk):
- Warm desk background with ambient glow and floating particles
- Notepad-style input card (`bg-[#fffdfa] notepad-shadow border-l-4 border-l-accent-red`)
- Deep gold text and accent-red interactive elements

**Phase 2 — Lights Off** (cinematic dark):
- Dark overlay: `radial-gradient(ellipse, rgba(30,20,55) → rgba(8,6,25))` at full opacity
- All UI transitions to dark theme: glass panels, white text, champagne accents
- Particles and ambient glow fade out
- Creates spotlight effect on candle

**Elements**:
- **"Make a Wish" heading**: Font-serif, transitions color
- **3D Particle Cake** (Canvas): 3-tier birthday cake rendered as a particle system
  - Three cylindrical tiers with frosting, decorative trim, and candles
  - Slow rotation animation
  - Candle flames with dynamic flicker
  - Responsive canvas resolution via `devicePixelRatio`
- **Wish Input**: Centered text input with underline style
  - Wish suggestion chips: 4 preset options ("Health & Happiness", etc.)
  - Enter key blurs input (preserves serenity, doesn't submit)
- **Microphone Button**: "Enable Mic to Blow Candles" — accent-red CTA
  - Once active: Volume meter (5 bars), "Blow gently" instruction with Wind icon
  - Audio processing via `ScriptProcessorNode` for cross-browser compatibility
  - On candle extinguish: "Wish released into the universe" text

**Audio**: Microphone captures blow via PCM RMS analysis. Threshold triggers `onBlowout`.

---

## Audio System

### Background Music
- Source: `/andriig-happy-birthday-471211.mp3`
- Starts on user's first tap (gift open) — required for autoplay policy
- Fade-in: 0 → 0.3 over ~6 seconds (via setInterval at 200ms)
- Loops infinitely
- Mute toggle: Fixed button (top-right), visible after unboxing starts

### Sound Effects (Web Audio API)
```
Unwrap:       Sine sweep 200→600Hz + filtered noise burst (2.5s)
Blow:         Low-pass filtered noise, frequency sweep 1200→100Hz (1s)
Celebration:  C Major 7 chord arpeggio (C5 E5 G5 B5 C6) + 8 random high sparkle tones
```

### Mute Toggle (Persistent UI)
```tsx
<button className="
  fixed top-4 right-4 sm:top-6 sm:right-6 z-[60]
  p-3 sm:p-4 rounded-xl sm:rounded-2xl
  border border-white/10 backdrop-blur-2xl
  hover:bg-white/10 text-gold
  transition-all duration-300
" style={{ background: 'rgba(255,255,255,0.06)' }}>
  {isMuted ? <VolumeX /> : <Volume2 />}
</button>
```
Appears only after `GiftStage.LOCKED` is passed.

---

## AI Integration (Gemini)

### Message Polish
- Model: `gemini-3-flash-preview`
- Input: Original message, sender name, recipient name
- Output: Structured JSON `{ polishedMessage: string }`
- Fallback: Returns original message on failure
- UI: "Refine with AI" button with `auto_awesome` icon, 3-dot bounce loading

### Birthday Blessing
- Model: `gemini-3-flash-preview`
- Input: User's wish text
- Output: Structured JSON `{ blessing: string }`
- Fallback: "May your heart's desires bloom into reality."
- Generated after candle blowout, displayed on celebration page

---

## Accessibility & Inclusive Design

### Visual Accessibility
- **Contrast**: Deep gold (#92744B) on desk (#f0e6d6) — meets WCAG AA
- **Accent red**: #C41E3A on white/light backgrounds — 4.5:1+ ratio
- **Focus indicators**: `outline: 3px solid rgba(196,30,58,0.4); outline-offset: 2px`
- **Text sizes**: Minimum 10px for labels, 14px for body, responsive via `clamp()`
- **Touch targets**: Minimum 44×44px — all buttons, photo thumbs, interactive areas

### Motion & Animation
```css
@media (prefers-reduced-motion: reduce) {
  .greeting-card, .card-sheen, .paper-breathe, .voice-pill, .voice-bar, .recording-dot {
    animation: none !important;
  }
  *, *::before, *::after {
    transition-duration: 0.2s !important;
  }
}
```
- No seizure risk: No strobing, max 3 flashes per second
- Background music has persistent mute toggle
- All animations are decorative only — content is accessible without them

### Interaction
- **Keyboard**: Tab order logical, Enter/Space activate buttons
- **Screen reader**: Semantic HTML, title attributes on icon buttons
- **Global cursor**: `button, a, [role="button"] { cursor: pointer; }`
- **Global transitions**: All interactive elements default to `transition-duration: 200ms`
- **Selection style**: `::selection { background: rgba(196,30,58,0.2); color: #2f2418; }`

### Mobile-Specific
- `min-h-[100dvh]` for full-screen stages (handles mobile browser address bar)
- `pb-safe` for bottom-anchored CTAs on notch devices
- Greeting card animations disabled on `max-width: 639px`
- Photo scatter rotation disabled on mobile
- Touch event handlers with `{ passive: true }` for scroll performance

---

## Technical Implementation

### Tailwind Configuration (via CDN `<script>`)

```js
tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        display: ['Manrope', 'sans-serif'],
        serif: ['"Playfair Display"', 'serif'],
        hand: ['Caveat', 'cursive'],
      },
      colors: {
        champagne: { DEFAULT: '#F7E7CE', light: '#FAF3E0', dark: '#D4AF37' },
        'accent-red': '#C41E3A',
        'soft-gold': '#E5D1B0',
        'deep-gold': '#92744B',
      },
    },
  },
}
```

### External Resources
```html
<!-- Fonts -->
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap" rel="stylesheet">

<!-- Icons -->
<link href="https://fonts.googleapis.com/icon?family=Material+Icons+Round" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet">
```

### URL Data Format
Gift data is encoded in the URL hash using LZ-string compression:
```
Payload keys: t=recipient, f=sender, m=message, i=imageId, d=openDate, c=customImageBase64
Compressed via: LZString.compressToEncodedURIComponent(JSON.stringify(payload))
URL format: https://domain/#compressedData
Legacy support: query params ?to=&from=&msg=&img=&date=
```

### App Mode Flow
```
AppMode.CREATE  → CreateGift component
AppMode.VIEW    → ReceiverGift component (stage machine)

GiftStage flow:
  LOCKED → UNBOXING → CAKE → (WISH/BLOWING) → CELEBRATION

Timing:
  Open tap → 1200ms → UNBOXING → 1600ms → CAKE → 800ms → lights dim
  Blow → 800ms delay → CELEBRATION
```

---

## Design Checklist

### Every Component Should Have:
- [ ] Mobile-first responsive layout (base → sm → md → lg)
- [ ] Clear purpose in the emotional journey
- [ ] Appropriate type scale & font family
- [ ] Sufficient contrast (WCAG AA minimum)
- [ ] Touch-friendly sizing (44px min targets)
- [ ] Hover/focus states defined
- [ ] Loading/disabled states (if interactive)
- [ ] Graceful degradation on older browsers

### Every Animation Should:
- [ ] Enhance meaning (not just decorate)
- [ ] Have purposeful duration
- [ ] Respect `prefers-reduced-motion`
- [ ] Complete before user needs next action
- [ ] Feel organic (ease curves, not linear)

### Every Color Choice Should:
- [ ] Serve emotional intent
- [ ] Meet contrast requirements on its background
- [ ] Feel warm (no stark whites, cold blues, harsh grays)
- [ ] Work in both light desk and dark candle contexts

### Responsive Checks:
- [ ] Tested at 375px (iPhone SE)
- [ ] Tested at 390px (iPhone 14)
- [ ] Tested at 768px (iPad)
- [ ] Tested at 1024px (laptop)
- [ ] Tested at 1440px+ (desktop)
- [ ] Dynamic viewport height (`dvh`) used for full-screen stages
- [ ] Safe area padding for notch devices
- [ ] Horizontal scroll contained (no overflow-x on body)

---

## Conclusion

This design system prioritizes **analog warmth** and **emotional resonance** over technical spectacle. Every decision — from the linen desk texture to the swaying gift tag to the cinematic candle moment — serves the core mission:

> To make a digital moment feel as precious as a physical gift.

The visual language speaks through:
- **Warmth** (linen desk, champagne gold, cream paper)
- **Craft** (handwriting font, notepad panels, polaroid photos)
- **Reverence** (serif titles, generous space, ceremonial pacing)
- **Magic** (floating animations, golden particles, ribbon shimmer)

When implementing, ask: *"Does this feel like it was made by hand, with care?"* If yes, keep. If not, rethink.

Let form serve feeling.
