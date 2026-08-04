"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  FileText,
  Link2,
  Layers3,
  Plus,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";
import type { TorrentData } from "../../types/torrent";

interface TorrentSidebarProps {
  torrentData: TorrentData[];
  error: string | null;
  onFilesChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onMagnetSubmit: (magnetLink: string) => Promise<boolean>;
  onRemoveTorrent: (index: number) => void;
  onClearAll: () => void;
  selectedTorrent: number | null;
  onSelectTorrent: (index: number) => void;
  formatFileSize: (bytes: number) => string;
}

export default function TorrentSidebar({
  torrentData,
  error,
  onFilesChange,
  onMagnetSubmit,
  onRemoveTorrent,
  onClearAll,
  selectedTorrent,
  onSelectTorrent,
  formatFileSize,
}: TorrentSidebarProps) {
  const [magnetLink, setMagnetLink] = useState("");
  const [isSubmittingMagnet, setIsSubmittingMagnet] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmittingMagnet(true);
    const added = await onMagnetSubmit(magnetLink);
    if (added) {
      setMagnetLink("");
    }
    setIsSubmittingMagnet(false);
  };

  return (
    <aside className="stage-frame flex w-full flex-col overflow-hidden rounded-4xl md:w-full lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:w-84 lg:self-start">
      <div className="border-b border-(--border) px-5 py-5 sm:px-6">
        <p className="stage-label text-(--accent)/90">Workspace Queue</p>
        <h2 className="display-title mt-3 text-[1.9rem] leading-none text-foreground">
          Add more entries.
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-(--foreground-muted)">
          Add another `.torrent` file or magnet link without leaving the current
          result.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        <div className="relative">
          <input
            type="file"
            accept=".torrent"
            multiple
            onChange={onFilesChange}
            className="hidden"
            id="torrent-input"
          />
          <label
            htmlFor="torrent-input"
            className="block rounded-[1.55rem] border border-dashed border-(--border-strong) bg-black/18 p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-(--accent)/60 hover:bg-black/26"
          >
            <div className="space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/6">
                <Plus className="h-6 w-6 text-(--accent)" />
              </div>
              <div>
                <p className="text-xl font-semibold text-foreground">
                  Add .torrent files
                </p>
                <p className="mt-2 text-sm leading-6 text-(--foreground-muted)">
                  Drop or browse to extend the active workspace.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-(--foreground-muted)">
                <ArrowUpRight className="h-4 w-4 text-(--accent-cool)" />
                Incremental intake
              </div>
            </div>
          </label>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-4 rounded-[1.3rem] border border-white/10 bg-black/16 p-4"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Link2 className="h-4 w-4 text-(--accent)" />
            Add magnet link
          </div>
          <p className="mt-2 text-xs leading-5 text-(--foreground-muted)">
            Paste a magnet URL to append it instantly.
          </p>
          <div className="mt-3 space-y-3">
            <input
              type="text"
              value={magnetLink}
              onChange={(event) => setMagnetLink(event.target.value)}
              placeholder="magnet:?xt=urn:btih:..."
              className="w-full rounded-2xl border border-white/12 bg-white/4 px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-white/35 focus:border-(--accent)/55"
              aria-label="Sidebar magnet link"
            />
            <button
              type="submit"
              disabled={isSubmittingMagnet}
              className="inline-flex w-full items-center justify-center rounded-full border border-(--accent)/25 bg-[rgba(217,163,95,0.14)] px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-[rgba(217,163,95,0.2)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmittingMagnet ? "Adding..." : "Add Magnet Link"}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 rounded-[1.25rem] border border-(--danger)/25 bg-[rgba(255,107,107,0.08)] p-3">
            <div className="flex items-center">
              <AlertCircle className="mr-2 h-4 w-4 text-(--danger)" />
              <span className="text-xs leading-5 text-[rgba(255,196,196,0.92)]">
                {error}
              </span>
            </div>
          </div>
        )}

        {torrentData.length > 0 && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="stage-label text-(--foreground-muted)">
                Added Torrents ({torrentData.length})
              </h3>
              <button
                onClick={onClearAll}
                className="text-xs font-medium uppercase tracking-[0.2em] text-(--danger) transition-opacity hover:opacity-80"
              >
                Clear All
              </button>
            </div>
            <div className="space-y-2.5">
              {torrentData.map((torrent, idx) => (
                <div
                  key={idx}
                  className={`cursor-pointer rounded-[1.4rem] border p-3.5 transition-all ${
                    selectedTorrent === idx
                      ? "border-(--accent)/45 bg-[linear-gradient(135deg,rgba(217,163,95,0.12),rgba(122,162,247,0.04))] shadow-[0_18px_48px_rgba(0,0,0,0.28)]"
                      : "border-(--border) bg-black/14 hover:border-(--border-strong) hover:bg-black/22"
                  }`}
                  onClick={() => onSelectTorrent(idx)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="mb-2 flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-black/20">
                          <FileText className="h-4 w-4 text-(--accent)" />
                        </div>
                        <span className="text-[0.68rem] uppercase tracking-[0.24em] text-(--foreground-muted)">
                          Torrent {idx + 1}
                        </span>
                      </div>
                      <span className="block wrap-anywhere text-[15px] font-semibold leading-6 text-foreground">
                        {torrent.name}
                      </span>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-xs text-(--foreground-muted)">
                        {torrent.source === "magnet" && (
                          <span className="rounded-full border border-(--accent)/20 bg-[rgba(217,163,95,0.12)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-(--accent)">
                            Magnet
                          </span>
                        )}
                        <span>{formatFileSize(torrent.totalSize)}</span>
                        <span className="flex items-center gap-1">
                          <Layers3 className="h-3 w-3" />
                          {torrent.fileCount} files
                        </span>
                        {torrent.primaryCover && (
                          <span className="flex items-center gap-1 text-(--accent-cool)">
                            <ImageIcon className="h-3 w-3" />
                            Cover
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveTorrent(idx);
                      }}
                      className="rounded-full border border-white/8 p-2 text-(--foreground-muted) transition-colors hover:border-(--danger)/30 hover:text-(--danger)"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
