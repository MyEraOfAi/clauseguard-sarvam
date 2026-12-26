"use client";

import { useEffect, useState } from "react";
import { Mic, Pause, Play, Sparkles } from "lucide-react";
import type { CallTranscript } from "@/types/audit";

interface TranscriptPaneProps {
  transcript: CallTranscript | null;
  activeSegmentId: string | null;
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function TranscriptPane({
  transcript,
  activeSegmentId,
}: TranscriptPaneProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);

  useEffect(() => {
    if (!activeSegmentId || !transcript) return;
    const seg = transcript.segments.find((s) => s.id === activeSegmentId);
    if (seg) {
      setCurrentSec(seg.startSeconds);
      const el = window.document.getElementById(`seg-${seg.id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeSegmentId, transcript]);

  useEffect(() => {
    if (!isPlaying || !transcript) return;
    const timer = window.setInterval(() => {
      setCurrentSec((prev) =>
        prev >= transcript.durationSeconds ? 0 : prev + 1
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, transcript]);

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] shadow-[var(--shadow-subtle)]">
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Mic className="h-4 w-4 text-[var(--accent-warn)]" strokeWidth={1.5} />
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Sales Call Transcript
          </h2>
        </div>
        {transcript && (
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
            {transcript.detectedLanguages.join(" + ")}
          </span>
        )}
      </header>

      {!transcript ? (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-[var(--text-muted)]">
          <Mic className="mb-3 h-8 w-8 opacity-40" strokeWidth={1.5} />
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            No Call Audio Loaded
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Diarized regional call recording will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-seal)] text-zinc-950 hover:opacity-90 transition-opacity cursor-pointer"
                aria-label={isPlaying ? "Pause call audio" : "Play call audio"}
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <Play className="h-4 w-4 ml-0.5" strokeWidth={1.5} />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <input
                  type="range"
                  min={0}
                  max={transcript.durationSeconds}
                  value={currentSec}
                  onChange={(e) => setCurrentSec(Number(e.target.value))}
                  className="w-full accent-[var(--accent-seal)] cursor-pointer"
                />
                <div className="flex justify-between font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                  <span>{formatTime(currentSec)}</span>
                  <span className="truncate max-w-[140px]">
                    {transcript.audioFileName}
                  </span>
                  <span>{formatTime(transcript.durationSeconds)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {transcript.segments.map((seg) => {
              const isSelected = activeSegmentId === seg.id;
              const isBroker = seg.speaker === "broker";
              return (
                <div
                  key={seg.id}
                  id={`seg-${seg.id}`}
                  onClick={() => setCurrentSec(seg.startSeconds)}
                  className={`cursor-pointer rounded-lg border p-3 transition-all ${
                    isSelected
                      ? "border-[var(--accent-warn)] bg-[var(--accent-warn-tint)] ring-1 ring-[var(--accent-warn)]"
                      : seg.highlight
                        ? "border-[var(--accent-warn)]/35 bg-[var(--bg-surface-2)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface-hover)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        isBroker
                          ? "text-[var(--accent-warn)]"
                          : "text-[var(--accent-safe)]"
                      }`}
                    >
                      {seg.speakerLabel}
                    </span>
                    <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                      {seg.timestamp}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">
                    {seg.text}
                  </p>

                  {seg.highlight && seg.highlightReason && (
                    <div className="mt-2 inline-flex items-center gap-1 rounded border border-[var(--accent-warn)]/30 bg-[var(--accent-warn-tint)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-warn)]">
                      <Sparkles className="h-3 w-3" strokeWidth={1.5} />
                      <span>{seg.highlightReason}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
