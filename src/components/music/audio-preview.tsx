"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function fmt(s: number) {
  if (!Number.isFinite(s) || isNaN(s) || s <= 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}

/** Minimal square-edged audio preview player with a scrubbable timeline. */
export function AudioPreview({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;

    setTime(0);
    setDuration(a.duration && Number.isFinite(a.duration) ? a.duration : 0);
    setPlaying(!a.paused);

    const updateTime = () => {
      // Only update time from playback if user isn't actively dragging
      if (!isSeeking) {
        setTime(a.currentTime);
      }
    };

    const updateDuration = () => {
      if (Number.isFinite(a.duration)) {
        setDuration(a.duration);
      }
    };

    const onEnd = () => {
      setPlaying(false);
      setTime(0);
    };

    if (a.readyState >= 1 && Number.isFinite(a.duration)) {
      setDuration(a.duration);
    }

    a.addEventListener("timeupdate", updateTime);
    a.addEventListener("loadedmetadata", updateDuration);
    a.addEventListener("durationchange", updateDuration);
    a.addEventListener("ended", onEnd);

    return () => {
      a.removeEventListener("timeupdate", updateTime);
      a.removeEventListener("loadedmetadata", updateDuration);
      a.removeEventListener("durationchange", updateDuration);
      a.removeEventListener("ended", onEnd);
    };
  }, [src, isSeeking]);

  async function toggle() {
    const a = ref.current;
    if (!a) return;
    if (a.paused) {
      try {
        await a.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    } else {
      a.pause();
      setPlaying(false);
    }
  }

  const progressPercent = duration > 0 ? (time / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-4 border border-line p-3">
      <audio ref={ref} src={src} preload="auto" />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${title} preview` : `Play ${title} preview`}
        className="flex h-12 w-12 shrink-0 items-center justify-center border border-fg bg-fg text-ink transition-colors hover:bg-transparent hover:text-fg"
      >
        {playing ? <Pause className="h-4 w-4" strokeWidth={1.5} /> : <Play className="h-4 w-4" strokeWidth={1.5} />}
      </button>
      <div className="flex-1">
        <div className="mb-2 flex justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          <span>Preview / {title}</span>
          <span>
            {fmt(time)} / {fmt(duration)}
          </span>
        </div>
        <div className="relative flex items-center h-4">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.01}
            value={time}
            aria-label="Seek"
            onMouseDown={() => setIsSeeking(true)}
            onTouchStart={() => setIsSeeking(true)}
            onChange={(e) => {
              const val = Number(e.target.value);
              setTime(val);
            }}
            onMouseUp={(e) => {
              setIsSeeking(false);
              const val = Number((e.target as HTMLInputElement).value);
              if (ref.current) ref.current.currentTime = val;
            }}
            onTouchEnd={(e) => {
              setIsSeeking(false);
              const val = Number((e.target as HTMLInputElement).value);
              if (ref.current) ref.current.currentTime = val;
            }}
            className="absolute inset-0 z-10 w-full cursor-pointer appearance-none bg-transparent opacity-0"
          />
          {/* Visual Track Background */}
          <div className="relative h-1 w-full bg-line overflow-hidden">
            {/* Active Progress Fill */}
            <div
              className="h-full bg-fg"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {/* Custom Square Thumb */}
          <div
            className="absolute h-3 w-3 bg-fg pointer-events-none -translate-x-1/2"
            style={{ left: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}