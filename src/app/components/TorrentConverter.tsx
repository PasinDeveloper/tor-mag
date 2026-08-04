"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, Link2, Upload } from "lucide-react";
import { parseMagnetLink } from "../../lib/magnet";
import type { TorrentData } from "../../types/torrent";

export default function TorrentConverter() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [magnetLink, setMagnetLink] = useState("");
  const [isSubmittingMagnet, setIsSubmittingMagnet] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const processFiles = async (files: FileList | File[]) => {
    setError(null);
    if (!files || files.length === 0) {
      return;
    }

    setIsProcessing(true);

    const torrents: TorrentData[] = [];

    for (const file of Array.from(files)) {
      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/parse-torrent", {
          method: "POST",
          body: formData,
        });

        const result = await response.json();

        if (response.ok && result.infoHash) {
          torrents.push(result);
        } else {
          setError(
            `Error parsing ${file.name}: ${result.error || "Unknown error"}`,
          );
        }
      } catch (uploadError) {
        console.error(`Error parsing .torrent file: ${file.name}`, uploadError);
        setError(`Error parsing .torrent file: ${file.name}`);
      }
    }

    setIsProcessing(false);

    if (torrents.length > 0) {
      localStorage.setItem("torrentData", JSON.stringify(torrents));
      router.push("/results");
    }
  };

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!mounted) return;

    const files = event.target.files;
    if (!files) {
      return;
    }

    await processFiles(files);
    event.target.value = "";
  };

  const handleDrop = async (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    if (!mounted || isProcessing) {
      return;
    }

    const files = event.dataTransfer.files;
    if (!files || files.length === 0) {
      return;
    }

    await processFiles(files);
  };

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }

    setIsDragging(false);
  };

  const viewResults = () => {
    router.push("/results");
  };

  const handleMagnetSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError(null);

    try {
      setIsSubmittingMagnet(true);
      const magnetTorrent = parseMagnetLink(magnetLink);
      localStorage.setItem("torrentData", JSON.stringify([magnetTorrent]));
      setMagnetLink("");
      router.push("/results");
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Failed to parse magnet link.";
      setError(message);
    } finally {
      setIsSubmittingMagnet(false);
    }
  };

  return (
    <div className="panel-strong relative overflow-hidden rounded-[2rem] p-4 sm:p-5 lg:p-6">
      <div className="absolute inset-x-0 top-0 h-px hairline" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(122,162,247,0.08),transparent_42%)]" />
      <div className="relative flex flex-col gap-4 sm:gap-5">
        <div className="relative">
          <input
            type="file"
            accept=".torrent"
            multiple
            onChange={mounted ? handleFiles : undefined}
            className="hidden"
            id="torrent-input"
          />
          <label
            htmlFor="torrent-input"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragEnter={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`relative block w-full rounded-[1.75rem] border-2 border-dashed p-6 text-center transition-all duration-200 sm:p-10 ${
              isProcessing
                ? "border-(--accent)/60 bg-[rgba(217,163,95,0.08)]"
                : isDragging
                  ? "border-(--accent) bg-[rgba(217,163,95,0.1)] shadow-[0_0_0_4px_rgba(217,163,95,0.08)]"
                  : "border-white/14 bg-white/4 hover:border-(--accent)/60 hover:bg-white/6"
            }`}
          >
            <div className="flex flex-col items-center gap-5">
              <div className="flex h-18 w-18 items-center justify-center rounded-full border border-white/10 bg-[rgba(49,97,255,0.18)] shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
                {isProcessing ? (
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-(--accent) border-t-transparent" />
                ) : (
                  <Upload className="h-8 w-8 text-blue-300" />
                )}
              </div>
              <div>
                <p className="text-2xl font-semibold text-foreground sm:text-3xl">
                  {isProcessing
                    ? "Processing files..."
                    : "Drop .torrent files here"}
                </p>
                <p className="mt-2 text-sm leading-6 text-(--foreground-muted)">
                  {isProcessing
                    ? "Please wait while the torrent metadata is being parsed."
                    : "or click to browse"}
                </p>
              </div>
            </div>
          </label>
        </div>

        {error && (
          <div className="rounded-2xl border border-(--danger)/30 bg-[rgba(255,107,107,0.08)] p-4">
            <div className="flex items-center">
              <AlertCircle className="mr-3 h-5 w-5 text-(--danger)" />
              <span className="text-sm text-red-100">{error}</span>
            </div>
          </div>
        )}

        <form
          onSubmit={handleMagnetSubmit}
          className="rounded-[1.5rem] border border-white/10 bg-black/18 p-4 sm:p-5"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Link2 className="h-4 w-4 text-(--accent)" />
            Paste a magnet link
          </div>
          <p className="mt-2 text-sm leading-6 text-(--foreground-muted)">
            Add a magnet link directly if you do not have the `.torrent` file.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={magnetLink}
              onChange={(event) => setMagnetLink(event.target.value)}
              placeholder="magnet:?xt=urn:btih:..."
              className="min-w-0 flex-1 rounded-full border border-white/12 bg-white/4 px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-white/35 focus:border-(--accent)/55"
              aria-label="Magnet link"
            />
            <button
              type="submit"
              disabled={isSubmittingMagnet}
              className="inline-flex items-center justify-center rounded-full border border-(--accent)/25 bg-[rgba(217,163,95,0.14)] px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-[rgba(217,163,95,0.2)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmittingMagnet ? "Adding..." : "Add Magnet Link"}
            </button>
          </div>
        </form>

        {!isProcessing && (
          <div className="flex justify-center">
            <button
              onClick={viewResults}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500 px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-emerald-400"
            >
              <Eye className="h-5 w-5" />
              View Results Page
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
