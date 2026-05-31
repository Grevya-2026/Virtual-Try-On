import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { getGarment, type GarmentId, BRAND } from "@/lib/garments";

export const runtime = "nodejs";
// Image generation can take a while — give it room.
export const maxDuration = 60;

/** Strip a `data:image/...;base64,` prefix and return { mimeType, data }. */
function parseDataUrl(dataUrl: string): { mimeType: string; data: string } {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s.exec(dataUrl);
  if (!match) {
    // Assume a bare base64 jpeg if no prefix was sent.
    return { mimeType: "image/jpeg", data: dataUrl };
  }
  return { mimeType: match[1], data: match[2] };
}

interface TryOnRequest {
  customerPhoto: string; // data URL
  garmentPhoto: string; // data URL
  garmentType: GarmentId;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  let body: TryOnRequest;
  try {
    body = (await req.json()) as TryOnRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { customerPhoto, garmentPhoto, garmentType } = body;
  if (!customerPhoto || !garmentPhoto || !garmentType) {
    return NextResponse.json(
      { error: "customerPhoto, garmentPhoto and garmentType are required." },
      { status: 400 }
    );
  }

  let garment;
  try {
    garment = getGarment(garmentType);
  } catch {
    return NextResponse.json(
      { error: `Unknown garment type: ${garmentType}` },
      { status: 400 }
    );
  }

  const customer = parseDataUrl(customerPhoto);
  const garmentImg = parseDataUrl(garmentPhoto);

  const prompt = [
    `You are a virtual try-on AI for an Indian garment store called ${BRAND.name}.`,
    "You receive two images: IMAGE 1 is the customer, IMAGE 2 is a garment held up to the camera.",
    "Generate a single photorealistic image of the SAME customer from IMAGE 1 now wearing the garment from IMAGE 2.",
    `Garment type: ${garment.label}. Placement: ${garment.placement}`,
    "Critical requirements:",
    "- Keep the customer's exact face, hairstyle, skin tone, body shape and pose unchanged.",
    "- Keep the original background.",
    "- Match the garment's real colours, patterns and fabric texture from IMAGE 2 faithfully.",
    "- Make the fit, folds, shadows and lighting look natural and realistic.",
    "- Do not add text, logos or watermarks.",
    "Return only the final composited image.",
  ].join("\n");

  try {
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: [
        { text: prompt },
        { inlineData: { mimeType: customer.mimeType, data: customer.data } },
        {
          inlineData: { mimeType: garmentImg.mimeType, data: garmentImg.data },
        },
      ],
      config: {
        responseModalities: ["TEXT", "IMAGE"],
        imageConfig: { aspectRatio: "3:4" },
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    let imageDataUrl: string | null = null;
    let modelText = "";

    for (const part of parts) {
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType ?? "image/jpeg";
        imageDataUrl = `data:${mime};base64,${part.inlineData.data}`;
      } else if (part.text) {
        modelText += part.text;
      }
    }

    if (!imageDataUrl) {
      return NextResponse.json(
        {
          error:
            "The model did not return an image. " +
            (modelText || "Try a clearer customer and garment photo."),
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ image: imageDataUrl });
  } catch (err) {
    const raw =
      err instanceof Error ? err.message : "Unknown error generating try-on.";

    // The SDK wraps Google errors as a JSON string in the message. Pull out a
    // clean, human-readable message and map common cases.
    let message = raw;
    let status = 502;
    try {
      const parsed = JSON.parse(raw.slice(raw.indexOf("{")));
      const g = parsed.error ?? parsed;
      if (g?.code === 429 || g?.status === "RESOURCE_EXHAUSTED") {
        status = 429;
        message =
          "Gemini image quota reached. The free tier can't generate images — " +
          "enable billing on your Google project (or wait for the per-minute limit to reset) and try again.";
      } else if (g?.message) {
        message = g.message;
      }
    } catch {
      /* keep raw message */
    }

    return NextResponse.json({ error: message }, { status });
  }
}
