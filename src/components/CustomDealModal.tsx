"use client";

import { useState } from "react";
import { FileUp, Mic, Upload, X } from "lucide-react";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_DOC_EXT = /\.(pdf|png|jpe?g)$/i;
const ALLOWED_AUDIO_EXT = /\.(mp3|wav|m4a|webm)$/i;

interface CustomDealModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (docFile: File, audioFile: File) => void;
}

export function CustomDealModal({
  open,
  onClose,
  onSubmit,
}: CustomDealModalProps) {
  const [docFile, setDocFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!open) return null;

  function validateAndSetDoc(file: File | undefined) {
    if (!file) return;
    if (!ALLOWED_DOC_EXT.test(file.name)) {
      setValidationError("Contract must be .pdf, .png, .jpg, or .jpeg");
      return;
    }
    if (file.size > MAX_BYTES) {
      setValidationError("Contract file must be <= 10 MB");
      return;
    }
    setValidationError(null);
    setDocFile(file);
  }

  function validateAndSetAudio(file: File | undefined) {
    if (!file) return;
    if (!ALLOWED_AUDIO_EXT.test(file.name)) {
      setValidationError("Call audio must be .mp3, .wav, .m4a, or .webm");
      return;
    }
    if (file.size > MAX_BYTES) {
      setValidationError("Audio file must be <= 10 MB");
      return;
    }
    setValidationError(null);
    setAudioFile(file);
  }

  function handleRun() {
    if (!docFile || !audioFile) {
      setValidationError(
        "Please attach both a contract file and a call recording."
      );
      return;
    }
    onSubmit(docFile, audioFile);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-1)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <Upload className="h-4 w-4 text-[var(--accent-seal)]" strokeWidth={1.5} />
            <span>New Live Deal Audit</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <label className="block cursor-pointer rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4 hover:border-[var(--accent-seal)] transition-colors">
            <div className="flex items-center gap-3">
              <FileUp className="h-5 w-5 shrink-0 text-[var(--accent-seal)]" strokeWidth={1.5} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  1. Agreement of Sale (PDF / Image, max 10 MB)
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                  {docFile ? docFile.name : "Select .pdf, .png, or .jpg"}
                </p>
              </div>
            </div>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              className="hidden"
              onChange={(e) => validateAndSetDoc(e.target.files?.[0])}
            />
          </label>

          <label className="block cursor-pointer rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4 hover:border-[var(--accent-warn)] transition-colors">
            <div className="flex items-center gap-3">
              <Mic className="h-5 w-5 shrink-0 text-[var(--accent-warn)]" strokeWidth={1.5} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  2. Broker Call Recording (Audio, max 10 MB)
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                  {audioFile
                    ? audioFile.name
                    : "Select .mp3, .wav, .m4a, or .webm"}
                </p>
              </div>
            </div>
            <input
              type="file"
              accept=".mp3,.wav,.m4a,.webm"
              className="hidden"
              onChange={(e) => validateAndSetAudio(e.target.files?.[0])}
            />
          </label>

          {validationError && (
            <p className="rounded-lg border border-[var(--accent-trap)]/30 bg-[var(--accent-trap-tint)] px-3 py-2 text-xs text-[var(--accent-trap)]">
              {validationError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleRun}
              className="h-10 rounded-lg bg-[var(--text-primary)] px-4 text-xs font-semibold text-[var(--bg-canvas)] hover:opacity-90 cursor-pointer"
            >
              Run Live Audit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
