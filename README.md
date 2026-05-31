# Grevya Technologies — Virtual Try-On

AI-powered virtual try-on for Indian garments, built for in-store tablet/kiosk use.
Capture a customer photo, hold up a garment, and Gemini generates a realistic
try-on image — ready to share on WhatsApp or download.

## Stack

| Layer       | Choice                                             |
| ----------- | -------------------------------------------------- |
| Framework   | Next.js 15 (App Router) + React 19                 |
| Styling     | Tailwind CSS v4                                     |
| Camera      | `getUserMedia`                                      |
| AI          | Google Gemini — `gemini-3-pro-image-preview`        |
| Sharing     | Web Share API → WhatsApp, with `wa.me` fallback     |
| Watermark   | Canvas, burned in before share/download             |

> **Why Gemini, not Claude?** Virtual try-on needs *image generation*. Gemini's
> image model accepts the customer photo + garment photo as references and
> composites a new image. Claude is vision-in, text-out and cannot return an
> image, so the original Claude plan would not have produced a try-on.

## Setup

```bash
npm install
cp .env.local.example .env.local   # then add your GEMINI_API_KEY
npm run dev
```

Open http://localhost:3000. The camera requires `localhost` or HTTPS.

Get a key at https://aistudio.google.com/apikey.

## Screen flow

1. **Home** — brand landing + "Start New Customer Session"
2. **Camera** — live feed with an animated body silhouette
3. **Confirm Photo** — Use / Retake
4. **Choose garment type** — Saree, Churidar/Kurti, Shirt, Lehenga, Full Outfit
5. **Garment Photo** — staff holds the garment to the camera, then Create Try-On
6. **Generating** — animated progress while Gemini works
7. **Result** — watermarked try-on, Share on WhatsApp / Download / Try Another

"View Try-Ons" shows every result from the session; "New Customer" resets state.

## State

Session state lives in `components/TryOnApp.tsx` (a screen state machine):
`customerPhoto`, `garmentType`, `garmentPhoto`, `results[]`, and a derived
try-on count. It persists until **New Customer** is tapped. Nothing is stored
server-side — images are sent to the API route per request and not retained.

## Notes

- WhatsApp deep links (`wa.me`) can only carry **text**, not an image. On mobile
  the app uses the Web Share API to attach the actual image file (which can
  target WhatsApp); on desktop it downloads the image and opens WhatsApp with a
  caption so staff can attach it manually.
- Generated images include Google's invisible SynthID watermark in addition to
  the visible Grevya watermark.
