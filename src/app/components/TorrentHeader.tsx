"use client";

import React from "react";
import {
  AlertCircle,
  FileText,
  Copy,
  Check,
  Magnet,
  Hash,
  HardDrive,
  Folder,
  FileImage,
} from "lucide-react";
import type { TorrentData } from "../../types/torrent";

interface TorrentHeaderProps {
  torrent: TorrentData;
  index: number;
  onCopy: (link: string, index: number) => void;
  copiedIndex: number | null;
  formatFileSize: (bytes: number) => string;
}

export default function TorrentHeader({
  torrent,
  index,
  onCopy,
  copiedIndex,
  formatFileSize,
}: TorrentHeaderProps) {
  return (
    <div className="stage-frame flex h-full w-full flex-col overflow-hidden rounded-4xl">
      <div className="flex-1 border-b border-(--border) p-5 sm:p-6 lg:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1 min-w-0 max-w-full">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/6">
                <FileText className="h-4 w-4 text-(--accent)" />
              </div>
              <span className="stage-label text-(--foreground-muted)">
                Torrent {index + 1}
              </span>
              {torrent.source === "magnet" && (
                <span className="rounded-full border border-(--accent)/20 bg-[rgba(217,163,95,0.12)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-(--accent)">
                  Magnet
                </span>
              )}
              {torrent.metadataStatus === "partial" && (
                <span className="rounded-full border border-(--accent-cool)/20 bg-[rgba(122,162,247,0.12)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-(--accent-cool)">
                  Partial metadata
                </span>
              )}
            </div>
            <h3 className="display-title mb-4 w-full wrap-anywhere text-[2.35rem] leading-[1.02] text-foreground sm:text-[2.6rem] lg:max-w-3xl lg:text-[2.7rem]">
              {torrent.name}
            </h3>
            {torrent.metadataStatus === "partial" && (
              <div className="mb-4 flex items-start gap-3 rounded-[1.2rem] border border-(--accent-cool)/20 bg-[rgba(122,162,247,0.08)] px-4 py-3 text-sm text-(--foreground-muted)">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-(--accent-cool)" />
                <p>
                  Parsed directly from the magnet link. Deep torrent metadata is
                  not available yet.
                </p>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 text-sm text-(--foreground-muted)">
              <div className="flex items-center">
                <Hash className="mr-1.5 h-4 w-4 text-(--accent)" />
                <span className="max-w-55 truncate font-mono md:max-w-none">
                  {torrent.infoHash}
                </span>
              </div>
              <div className="flex items-center">
                <HardDrive className="mr-1.5 h-4 w-4 text-(--accent-cool)" />
                <span>{formatFileSize(torrent.totalSize)}</span>
              </div>
              <div className="flex items-center">
                <Folder className="mr-1.5 h-4 w-4 text-(--accent)" />
                <span>
                  {torrent.fileCount} file{torrent.fileCount !== 1 ? "s" : ""}
                </span>
              </div>
              {torrent.primaryCover && (
                <div className="flex items-center">
                  <FileImage className="mr-1.5 h-4 w-4 text-(--accent-cool)" />
                  <span className="text-(--accent-cool)">
                    Has Cover
                  </span>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => onCopy(torrent.magnet, index)}
            className="self-end rounded-full border border-white/8 bg-white/4 p-3 text-(--foreground-muted) transition-colors duration-200 hover:border-(--accent)/40 hover:text-foreground md:self-start"
            title="Copy magnet link"
          >
            {copiedIndex === index ? (
              <Check className="h-5 w-5 text-(--accent-cool)" />
            ) : (
              <Copy className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <div className="mt-auto border-t border-(--border) bg-black/20 px-5 py-5 sm:px-6 lg:px-7">
        <div className="mb-3 flex items-center">
          <Magnet className="mr-2 h-4 w-4 text-(--accent)" />
          <span className="stage-label text-(--foreground-muted)">
            Magnet Link
          </span>
        </div>
        <div className="group flex items-stretch overflow-hidden rounded-[1.15rem] border border-(--border) bg-white/4 transition-colors hover:border-(--accent)/45">
          <div className="flex min-w-0 flex-1 items-center p-3 sm:p-4">
            <code className="w-full truncate font-mono text-[11px] text-(--foreground-muted) select-all sm:text-xs">
              {torrent.magnet}
            </code>
          </div>
          <button
            onClick={() => onCopy(torrent.magnet, index)}
            className="flex items-center justify-center border-l border-(--border) bg-black/18 px-4 transition-colors group-hover:border-(--accent)/45 group-hover:bg-[rgba(217,163,95,0.08)]"
            title="Copy Magnet Link"
          >
            {copiedIndex === index ? (
              <Check className="h-4 w-4 text-(--accent-cool)" />
            ) : (
              <Copy className="h-4 w-4 text-(--foreground-muted) group-hover:text-foreground" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
