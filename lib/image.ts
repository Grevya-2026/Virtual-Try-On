import { BRAND } from "./garments";

const WATERMARK = `${BRAND.name} • Est. ${BRAND.established}`;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}

/**
 * Burn the Grevya watermark into the bottom-right of an image.
 * Returns a JPEG data URL.
 */
export async function watermarkImage(src: string): Promise<string> {
  const img = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return src;

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  // Scale the watermark to the image so it reads on any resolution.
  const pad = Math.round(canvas.width * 0.03);
  const fontSize = Math.max(14, Math.round(canvas.width * 0.032));
  ctx.font = `600 ${fontSize}px ui-sans-serif, system-ui, sans-serif`;
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";

  const x = canvas.width - pad;
  const y = canvas.height - pad;

  // Soft shadow for legibility over any background.
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = Math.round(fontSize * 0.4);
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 1;

  // Gold dot + cream text, matching the brand.
  ctx.fillStyle = "rgba(250, 243, 238, 0.92)";
  ctx.fillText(WATERMARK, x, y);

  return canvas.toDataURL("image/jpeg", 0.92);
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mime = /:(.*?);/.exec(header)?.[1] ?? "image/jpeg";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export function downloadImage(dataUrl: string, filename: string) {
  const blob = dataUrlToBlob(dataUrl);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Share the try-on. Prefers the Web Share API with the actual image file
 * (works to WhatsApp on mobile). Falls back to a wa.me text deep link plus a
 * download so staff can attach the saved image manually on desktop.
 */
export async function shareToWhatsApp(dataUrl: string, caption: string) {
  const blob = dataUrlToBlob(dataUrl);
  const file = new File([blob], "grevya-tryon.jpg", { type: blob.type });

  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean;
  };

  if (nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: caption });
      return "shared";
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return "cancelled";
      // fall through to the link fallback
    }
  }

  // Fallback: open WhatsApp with the caption, and save the image locally.
  downloadImage(dataUrl, "grevya-tryon.jpg");
  window.open(
    `https://wa.me/?text=${encodeURIComponent(caption)}`,
    "_blank",
    "noopener,noreferrer"
  );
  return "fallback";
}
