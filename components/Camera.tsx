"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PillButton } from "./ui";
import { ArrowLeftIcon, FlipIcon } from "./icons";

type Facing = "user" | "environment";

export function Camera({
  onBack,
  onCapture,
  instruction,
  showSilhouette = false,
}: {
  onBack: () => void;
  onCapture: (dataUrl: string) => void;
  instruction: string;
  showSilhouette?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facing, setFacing] = useState<Facing>("user");
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const start = useCallback(
    async (mode: Facing) => {
      setReady(false);
      setError(null);
      stop();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: mode, width: { ideal: 1080 }, height: { ideal: 1440 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setReady(true);
      } catch {
        setError(
          "Camera unavailable. Allow camera access in your browser and reload."
        );
      }
    },
    [stop]
  );

  useEffect(() => {
    start(facing);
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facing]);

  const mirror = facing === "user";

  const capture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (mirror) {
      // Flip so the saved photo matches the mirrored preview the user saw.
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    onCapture(canvas.toDataURL("image/jpeg", 0.92));
  };

  return (
    <div className="relative flex-1 overflow-hidden bg-black">
      {/* Live feed */}
      <video
        ref={videoRef}
        playsInline
        muted
        className="absolute inset-0 h-full w-full object-cover"
        style={{ transform: mirror ? "scaleX(-1)" : undefined }}
      />

      {/* Silhouette overlay */}
      {showSilhouette && ready && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 200 320"
            className="h-[78%] w-auto text-cream/85 drop-shadow"
            fill="none"
          >
            <path
              className="silhouette-stroke"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M100 18c14 0 24 11 24 26s-10 28-24 28-24-13-24-28 10-26 24-26Z
                 M62 96c10-9 24-14 38-14s28 5 38 14c10 9 16 22 18 38l6 52c1 8-5 12-11 10l-9-3-4 86c-1 9-7 13-14 13s-12-5-13-14l-5-58h-12l-5 58c-1 9-6 14-13 14s-13-4-14-13l-4-86-9 3c-6 2-12-2-11-10l6-52c2-16 8-29 18-38Z"
            />
          </svg>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
          <p className="text-sm text-cream/90">{error}</p>
        </div>
      )}

      {/* Top controls */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
        <PillButton onClick={onBack}>
          <ArrowLeftIcon className="h-4 w-4" />
          Back
        </PillButton>
        <PillButton onClick={() => setFacing((f) => (f === "user" ? "environment" : "user"))}>
          <FlipIcon className="h-4 w-4" />
          Flip
        </PillButton>
      </div>

      {/* Instruction + shutter */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-5 bg-gradient-to-t from-black/70 to-transparent px-6 pb-8 pt-16">
        <p className="max-w-xs text-center text-sm leading-relaxed text-cream/90">
          {instruction}
        </p>
        <button
          onClick={capture}
          disabled={!ready}
          aria-label="Capture photo"
          className="grid h-[72px] w-[72px] place-items-center rounded-full ring-4 ring-white/90 transition active:scale-95 disabled:opacity-40"
        >
          <span className="h-14 w-14 rounded-full bg-white shadow-inner" />
        </button>
      </div>
    </div>
  );
}
