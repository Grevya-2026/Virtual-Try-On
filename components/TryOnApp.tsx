"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Camera } from "./Camera";
import { Button, PhotoCard, PillButton, TextLink, TopBar } from "./ui";
import {
  CameraIcon,
  ChevronRightIcon,
  DownloadIcon,
  WhatsAppIcon,
} from "./icons";
import {
  BRAND,
  GARMENTS,
  getGarment,
  type Garment,
  type GarmentId,
} from "@/lib/garments";
import {
  downloadImage,
  shareToWhatsApp,
  watermarkImage,
} from "@/lib/image";

type Screen =
  | "home"
  | "capture-customer"
  | "confirm-customer"
  | "choose-garment"
  | "capture-garment"
  | "generating"
  | "result"
  | "gallery";

interface TryOnResult {
  id: string;
  garmentType: GarmentId;
  image: string; // watermarked data URL
}

export default function TryOnApp() {
  const [screen, setScreen] = useState<Screen>("home");
  const [customerPhoto, setCustomerPhoto] = useState<string | null>(null);
  const [garmentType, setGarmentType] = useState<GarmentId | null>(null);
  const [garmentPhoto, setGarmentPhoto] = useState<string | null>(null);
  const [results, setResults] = useState<TryOnResult[]>([]);
  const [activeResult, setActiveResult] = useState<TryOnResult | null>(null);

  const garment = garmentType ? getGarment(garmentType) : null;

  function newCustomer() {
    setCustomerPhoto(null);
    setGarmentType(null);
    setGarmentPhoto(null);
    setResults([]);
    setActiveResult(null);
    setScreen("home");
  }

  return (
    <main className="app-frame">
      {screen === "home" && (
        <HomeScreen onStart={() => setScreen("capture-customer")} />
      )}

      {screen === "capture-customer" && (
        <Camera
          showSilhouette
          instruction="Position the customer inside the silhouette. Stand straight, arms slightly away from body."
          onBack={() => setScreen("home")}
          onCapture={(img) => {
            setCustomerPhoto(img);
            setScreen("confirm-customer");
          }}
        />
      )}

      {screen === "confirm-customer" && customerPhoto && (
        <ConfirmScreen
          title="Confirm Photo"
          src={customerPhoto}
          confirmLabel="Use This Photo"
          onBack={() => setScreen("capture-customer")}
          onConfirm={() => setScreen("choose-garment")}
          onRetake={() => setScreen("capture-customer")}
        />
      )}

      {screen === "choose-garment" && customerPhoto && (
        <ChooseGarmentScreen
          customerPhoto={customerPhoto}
          count={results.length}
          onBack={() => setScreen("confirm-customer")}
          onPick={(g) => {
            setGarmentType(g.id);
            setGarmentPhoto(null);
            setScreen("capture-garment");
          }}
          onViewTryOns={() => setScreen("gallery")}
          onNewCustomer={newCustomer}
        />
      )}

      {screen === "capture-garment" && garment && (
        <GarmentCaptureScreen
          garment={garment}
          photo={garmentPhoto}
          onBack={() => setScreen("choose-garment")}
          onCapture={setGarmentPhoto}
          onRetake={() => setGarmentPhoto(null)}
          onCreate={() => setScreen("generating")}
        />
      )}

      {screen === "generating" && garment && customerPhoto && garmentPhoto && (
        <GeneratingScreen
          garment={garment}
          customerPhoto={customerPhoto}
          garmentPhoto={garmentPhoto}
          onDone={(result) => {
            setResults((r) => [result, ...r]);
            setActiveResult(result);
            setScreen("result");
          }}
          onError={() => setScreen("capture-garment")}
        />
      )}

      {screen === "result" && activeResult && (
        <ResultScreen
          result={activeResult}
          onBack={() => setScreen("choose-garment")}
          onTryAnother={() => setScreen("choose-garment")}
          onViewTryOns={() => setScreen("gallery")}
          onNewCustomer={newCustomer}
        />
      )}

      {screen === "gallery" && (
        <GalleryScreen
          results={results}
          onBack={() => setScreen("choose-garment")}
          onOpen={(r) => {
            setActiveResult(r);
            setScreen("result");
          }}
          onNewCustomer={newCustomer}
        />
      )}
    </main>
  );
}

/* ------------------------------ Screen 1: Home ----------------------------- */

function HomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-between px-7 py-12 text-center">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 animate-fade-up">
        <Image
          src="/grevya-logo.svg"
          alt={BRAND.name}
          width={150}
          height={150}
          priority
          className="h-32 w-32"
        />
        <div className="space-y-2">
          <p className="eyebrow">Est. {BRAND.established}</p>
          <h1 className="font-serif text-4xl font-bold leading-tight text-maroon">
            Grevya
            <br />
            Technologies
          </h1>
          <p lang="ta" className="pt-1 text-sm text-ink-soft">
            கிரேவ்யா டெக்னாலஜிஸ்
          </p>
        </div>
        <p className="max-w-xs font-serif text-lg italic text-ink/70">
          “{BRAND.tagline}”
        </p>
      </div>

      <div className="w-full space-y-3">
        <Button fullWidth onClick={onStart}>
          <CameraIcon className="h-5 w-5" />
          Start New Customer Session
        </Button>
        <p className="text-xs tracking-wide text-ink-soft">
          Virtual Try-On • Tap to begin
        </p>
      </div>
    </div>
  );
}

/* --------------------- Screens 3 & 5: Confirm a photo ---------------------- */

function ConfirmScreen({
  title,
  src,
  confirmLabel,
  onBack,
  onConfirm,
  onRetake,
}: {
  title: string;
  src: string;
  confirmLabel: string;
  onBack: () => void;
  onConfirm: () => void;
  onRetake: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <TopBar title={title} onBack={onBack} />
      <div className="flex flex-1 flex-col gap-5 px-5 pb-7">
        <PhotoCard
          src={src}
          alt="Captured photo"
          className="flex-1 animate-fade-up"
        />
        <div className="space-y-3">
          <Button fullWidth onClick={onConfirm}>
            {confirmLabel}
          </Button>
          <Button variant="outline" fullWidth onClick={onRetake}>
            Retake
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Screen 4: Choose garment -------------------------- */

function ChooseGarmentScreen({
  customerPhoto,
  count,
  onBack,
  onPick,
  onViewTryOns,
  onNewCustomer,
}: {
  customerPhoto: string;
  count: number;
  onBack: () => void;
  onPick: (g: Garment) => void;
  onViewTryOns: () => void;
  onNewCustomer: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <TopBar
        title="Choose garment type"
        subtitle={`${count} try-on${count === 1 ? "" : "s"} this session`}
        onBack={onBack}
        right={
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={customerPhoto}
            alt="Customer"
            className="h-10 w-10 rounded-full object-cover ring-2 ring-gold"
          />
        }
      />

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 pb-4">
        {GARMENTS.map((g) => (
          <button
            key={g.id}
            onClick={() => onPick(g)}
            className="flex items-center gap-4 rounded-2xl border border-black/5 bg-white/70 p-4 text-left shadow-sm transition active:scale-[0.99] hover:border-gold/50 hover:bg-white"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-cream-deep text-2xl">
              {g.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-lg font-semibold text-maroon">
                {g.label}
              </span>
              <span className="block text-xs text-ink-soft">
                {g.description}
              </span>
            </span>
            <ChevronRightIcon className="h-5 w-5 shrink-0 text-maroon/40" />
          </button>
        ))}
      </div>

      <div className="space-y-3 px-5 pb-7 pt-2">
        <Button variant="outline" fullWidth onClick={onViewTryOns}>
          View Try-Ons{count > 0 ? ` (${count})` : ""}
        </Button>
        <div className="text-center">
          <TextLink onClick={onNewCustomer}>New Customer</TextLink>
        </div>
      </div>
    </div>
  );
}

/* --------------- Screen 5: Garment capture + confirm (combined) ------------ */

function GarmentCaptureScreen({
  garment,
  photo,
  onBack,
  onCapture,
  onRetake,
  onCreate,
}: {
  garment: Garment;
  photo: string | null;
  onBack: () => void;
  onCapture: (img: string) => void;
  onRetake: () => void;
  onCreate: () => void;
}) {
  if (!photo) {
    return (
      <Camera
        instruction="Hold the garment flat and fully inside the frame, facing the camera."
        onBack={onBack}
        onCapture={onCapture}
      />
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <TopBar title="Garment Photo" subtitle={garment.label} onBack={onBack} />
      <div className="flex flex-1 flex-col gap-5 px-5 pb-7">
        <PhotoCard
          src={photo}
          alt="Captured garment"
          className="flex-1 animate-fade-up"
        />
        <div className="space-y-3">
          <Button fullWidth onClick={onCreate}>
            Create Try-On
          </Button>
          <Button variant="outline" fullWidth onClick={onRetake}>
            Retake
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- Screen 6: Generating ---------------------------- */

function GeneratingScreen({
  garment,
  customerPhoto,
  garmentPhoto,
  onDone,
  onError,
}: {
  garment: Garment;
  customerPhoto: string;
  garmentPhoto: string;
  onDone: (r: TryOnResult) => void;
  onError: (message: string) => void;
}) {
  const [progress, setProgress] = useState(8);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    // Creep the progress bar forward while we wait on the model.
    const timer = setInterval(() => {
      setProgress((p) => (p < 92 ? p + Math.random() * 6 : p));
    }, 450);

    (async () => {
      try {
        const res = await fetch("/api/tryon", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerPhoto,
            garmentPhoto,
            garmentType: garment.id,
          }),
        });
        const data = (await res.json()) as { image?: string; error?: string };
        if (!res.ok || !data.image) {
          throw new Error(data.error || "Generation failed.");
        }
        const watermarked = await watermarkImage(data.image);
        clearInterval(timer);
        setProgress(100);
        const result: TryOnResult = {
          id: `${garment.id}-${performance.now().toFixed(0)}`,
          garmentType: garment.id,
          image: watermarked,
        };
        // Brief beat at 100% before transitioning.
        setTimeout(() => onDone(result), 350);
      } catch (e) {
        clearInterval(timer);
        setErrorMsg(e instanceof Error ? e.message : "Generation failed.");
      }
    })();

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (errorMsg) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
        <p className="font-serif text-2xl font-semibold text-maroon">
          That didn’t work
        </p>
        <p className="max-w-xs text-sm text-ink-soft">{errorMsg}</p>
        <Button onClick={() => onError(errorMsg)}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
      <p className="eyebrow">{garment.label}</p>
      <h1 className="font-serif text-3xl font-bold text-maroon">
        Creating your try-on…
      </h1>
      <p className="text-sm text-ink-soft">Generating your try-on…</p>

      <div className="mt-2 w-full max-w-xs">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-deep">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold to-maroon transition-[width] duration-500 ease-out"
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
        <p className="mt-2 text-right text-xs font-medium text-maroon">
          {Math.round(Math.min(100, progress))}%
        </p>
      </div>

      <p className="text-xs text-ink-soft">
        This usually takes 5 to 15 seconds.
      </p>
    </div>
  );
}

/* --------------------------- Screen 7: Result ------------------------------ */

function ResultScreen({
  result,
  onBack,
  onTryAnother,
  onViewTryOns,
  onNewCustomer,
}: {
  result: TryOnResult;
  onBack: () => void;
  onTryAnother: () => void;
  onViewTryOns: () => void;
  onNewCustomer: () => void;
}) {
  const garment = getGarment(result.garmentType);
  const [sharing, setSharing] = useState(false);

  async function share() {
    setSharing(true);
    try {
      await shareToWhatsApp(
        result.image,
        `Your ${garment.label} try-on from ${BRAND.name}. ${BRAND.tagline}.`
      );
    } finally {
      setSharing(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <TopBar title={garment.label} subtitle="Looks good?" onBack={onBack} />
      <div className="flex flex-1 flex-col gap-4 px-5 pb-7">
        <PhotoCard
          src={result.image}
          alt={`${garment.label} try-on`}
          className="flex-1 animate-fade-up"
        />

        <div className="space-y-3">
          <Button fullWidth onClick={share} disabled={sharing}>
            <WhatsAppIcon className="h-5 w-5" />
            {sharing ? "Sharing…" : "Share on WhatsApp"}
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              onClick={() =>
                downloadImage(result.image, `grevya-${garment.id}.jpg`)
              }
            >
              <DownloadIcon className="h-5 w-5" />
              Download
            </Button>
            <Button variant="outline" onClick={onTryAnother}>
              Try Another
            </Button>
          </div>
          <div className="flex items-center justify-center gap-6 pt-1">
            <TextLink onClick={onViewTryOns}>View Try-Ons</TextLink>
            <TextLink onClick={onNewCustomer}>New Customer</TextLink>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------- Gallery: View Try-Ons -------------------------- */

function GalleryScreen({
  results,
  onBack,
  onOpen,
  onNewCustomer,
}: {
  results: TryOnResult[];
  onBack: () => void;
  onOpen: (r: TryOnResult) => void;
  onNewCustomer: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <TopBar
        title="Your Try-Ons"
        subtitle={`${results.length} this session`}
        onBack={onBack}
      />
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        {results.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <p className="font-serif text-xl text-maroon">No try-ons yet</p>
            <p className="max-w-xs text-sm text-ink-soft">
              Pick a garment type to create your first look.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {results.map((r) => {
              const g = getGarment(r.garmentType);
              return (
                <button
                  key={r.id}
                  onClick={() => onOpen(r)}
                  className="overflow-hidden rounded-2xl bg-cream-deep shadow-sm ring-1 ring-black/5 transition active:scale-[0.98]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.image}
                    alt={`${g.label} try-on`}
                    className="aspect-[3/4] w-full object-cover"
                  />
                  <span className="block px-3 py-2 text-left text-xs font-medium text-maroon">
                    {g.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div className="px-5 pb-7 pt-2 text-center">
        <TextLink onClick={onNewCustomer}>New Customer</TextLink>
      </div>
    </div>
  );
}
