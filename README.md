<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

# Presently (此刻礼)

**Craft a heartfelt gift at this moment**

</div>

---

Presently is a digital gift experience designed around emotion and anticipation. Instead of sending a simple message or template card, it creates a short, interactive ritual where the recipient gradually unlocks a heartfelt message through sound, animation, and pacing. The goal is to bring warmth and intentionality back to digital expressions—turning a message into a small emotional journey.

Ultimately, this product is built around a simple idea:
**A digital gift can still carry warmth.
Technology should help people express sincere feelings, not replace them.**

## Features

- **Write a personal message** — with AI polishing to help you say it just right.
- **Attach a photo** and add the recipient's name for a personal touch
- **A full unboxing ceremony** — the recipient unwraps a gift box, lights candles, makes a wish, blows them out with their microphone, and watches fireworks before reading your message
- **A shareable card** is generated at the end to keep or post
- **No account, no app** — the entire gift lives in a single link

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```

2. (Optional) To enable AI message polishing, add your API key in `.env.local`. The app runs without it — only the AI polish feature will be unavailable.

3. Start the dev server:
   ```bash
   npm run dev
   ```

## Project Structure

```
├── App.tsx                    # App shell, URL parsing, routing between modes
├── types.ts                   # AppMode, GiftStage enums + GiftData interface
├── constants.ts               # Shared constants
├── components/
│   ├── GiftTypeSelection.tsx  # Entry screen
│   ├── CreateGift.tsx         # Sender flow — form, AI polish, link generation
│   ├── ReceiverGift.tsx       # Receiver flow — full unboxing ceremony
│   ├── CandleInteraction.tsx  # Mic-based candle blowing detection
│   ├── Fireworks.tsx          # Canvas fireworks animation
│   └── BokehLights.tsx        # Ambient bokeh background effect
└── services/
    ├── geminiService.ts       # Gemini API integration (message polishing)
    └── audioService.ts        # Microphone / audio utilities
```

## License

MIT

---

*Built with Claude.*
