"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import NextLink from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronRight,
  Copy,
  Database,
  File,
  FileArchive,
  FileAudio,
  FileCode,
  FileImage,
  FileVideo,
  Film,
  Folder,
  Globe,
  HardDrive,
  Info,
  Layers,
  Link as LinkIcon,
  MessageSquare,
  Package,
  Radar,
  Shield,
  Upload,
  User,
} from "lucide-react";

import TorrentExternalImages from "../components/TorrentExternalImages";
import TorrentHeader from "../components/TorrentHeader";
import TorrentInfoCard from "../components/TorrentInfoCard";
import TorrentSidebar from "../components/TorrentSidebar";
import { fetchWhatslinkImages, WhatslinkImages } from "../components/whatslink";
import { parseMagnetLink } from "../../lib/magnet";
import type { TorrentData, TorrentFile } from "../../types/torrent";

export default function ResultsPage() {
  const [torrentData, setTorrentData] = useState<TorrentData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [hasHydratedStorage, setHasHydratedStorage] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [allCopied, setAllCopied] = useState(false);
  const [selectedTorrent, setSelectedTorrent] = useState<number | null>(null);
  const [externalImages, setExternalImages] = useState<WhatslinkImages | null>(
    null,
  );
  const [loadingImages, setLoadingImages] = useState(false);

  useEffect(() => {
    setMounted(true);

    const savedData = localStorage.getItem("torrentData");
    if (!savedData) {
      setHasHydratedStorage(true);
      return;
    }

    try {
      const parsedData = JSON.parse(savedData) as TorrentData[];
      setTorrentData(parsedData);
      if (parsedData.length > 0) {
        setSelectedTorrent(0);
      }
    } catch (loadError) {
      console.error("Failed to load saved torrent data", loadError);
    } finally {
      setHasHydratedStorage(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydratedStorage) {
      return;
    }

    if (torrentData.length > 0) {
      localStorage.setItem("torrentData", JSON.stringify(torrentData));
      return;
    }

    localStorage.removeItem("torrentData");
  }, [hasHydratedStorage, torrentData]);

  useEffect(() => {
    async function fetchImages() {
      if (selectedTorrent === null || !torrentData[selectedTorrent]) {
        setExternalImages(null);
        setLoadingImages(false);
        return;
      }

      setLoadingImages(true);
      setExternalImages(null);
      const images = await fetchWhatslinkImages(
        torrentData[selectedTorrent].magnet,
      );
      setExternalImages(images);
      setLoadingImages(false);
    }

    fetchImages();
  }, [selectedTorrent, torrentData]);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (copyError) {
      console.error("Failed to copy:", copyError);
      return false;
    }
  };

  const handleCopyIndividual = async (link: string, index: number) => {
    const success = await copyToClipboard(link);
    if (!success) {
      return;
    }

    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCopyAll = async () => {
    if (torrentData.length === 0) {
      return;
    }

    const allLinks = torrentData.map((item) => item.magnet).join("\n");
    const success = await copyToClipboard(allLinks);
    if (!success) {
      return;
    }

    setAllCopied(true);
    setTimeout(() => setAllCopied(false), 2000);
  };

  const formatFileSize = (bytes: number): string => {
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    if (bytes === 0) {
      return "0 B";
    }

    const index = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${sizes[index]}`;
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    if (!ext) {
      return <File className="h-4 w-4" />;
    }

    const videoExts = ["mp4", "avi", "mkv", "mov", "wmv", "flv", "webm"];
    const audioExts = ["mp3", "wav", "flac", "aac", "ogg", "wma"];
    const imageExts = ["jpg", "jpeg", "png", "gif", "bmp", "webp"];
    const archiveExts = ["zip", "rar", "7z", "tar", "gz"];
    const codeExts = [
      "txt",
      "pdf",
      "doc",
      "docx",
      "html",
      "css",
      "js",
      "ts",
      "json",
      "xml",
    ];

    if (videoExts.includes(ext)) return <FileVideo className="h-4 w-4" />;
    if (audioExts.includes(ext)) return <FileAudio className="h-4 w-4" />;
    if (imageExts.includes(ext)) return <FileImage className="h-4 w-4" />;
    if (archiveExts.includes(ext)) return <FileArchive className="h-4 w-4" />;
    if (codeExts.includes(ext)) return <FileCode className="h-4 w-4" />;
    return <File className="h-4 w-4" />;
  };

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = event.target.files;
    if (!files) {
      return;
    }

    const newTorrents: TorrentData[] = [];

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
          newTorrents.push(result);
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

    if (newTorrents.length === 0) {
      return;
    }

    setTorrentData((prev) => [...prev, ...newTorrents]);
    setSelectedTorrent(torrentData.length);
  };

  const handleMagnetSubmit = async (magnetLink: string): Promise<boolean> => {
    setError(null);

    try {
      const magnetTorrent = parseMagnetLink(magnetLink);
      setTorrentData((prev) => [...prev, magnetTorrent]);
      setSelectedTorrent(torrentData.length);
      return true;
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Failed to parse magnet link.";
      setError(message);
      return false;
    }
  };

  const removeTorrent = (index: number) => {
    setTorrentData((prev) =>
      prev.filter((_, currentIndex) => currentIndex !== index),
    );

    if (selectedTorrent === index) {
      setSelectedTorrent(
        torrentData.length > 1 ? Math.max(0, index - 1) : null,
      );
      return;
    }

    if (selectedTorrent !== null && selectedTorrent > index) {
      setSelectedTorrent(selectedTorrent - 1);
    }
  };

  const clearAll = () => {
    setTorrentData([]);
    setSelectedTorrent(null);
    localStorage.removeItem("torrentData");
  };

  if (!mounted) {
    return null;
  }

  const selectedItem =
    selectedTorrent !== null ? torrentData[selectedTorrent] : null;
  const heroImage = externalImages?.screenshots?.[0]?.screenshot ?? null;
  const screenshotUrls =
    externalImages?.screenshots?.map((item) => item.screenshot) || [];
  const hasVisualMedia = Boolean(heroImage || screenshotUrls.length > 0);

  return (
    <main className="app-shell min-h-screen overflow-x-clip px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-4 lg:grid lg:grid-cols-[minmax(18rem,20rem)_minmax(0,1fr)] lg:items-start lg:gap-5">
        <TorrentSidebar
          torrentData={torrentData}
          error={error}
          onFilesChange={handleFiles}
          onMagnetSubmit={handleMagnetSubmit}
          onRemoveTorrent={removeTorrent}
          onClearAll={clearAll}
          selectedTorrent={selectedTorrent}
          onSelectTorrent={setSelectedTorrent}
          formatFileSize={formatFileSize}
        />

        <div className="min-w-0 flex-1">
          {torrentData.length === 0 ? (
            <section className="panel-strong flex min-h-[calc(100vh-2rem)] items-center justify-center rounded-4xl p-6 sm:p-8 lg:p-10">
              <div className="max-w-xl text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-white/5">
                  <Upload className="h-9 w-9 text-(--accent)" />
                </div>
                <p className="stage-label mt-6 text-(--accent)/90">
                  Ready when you are
                </p>
                <h3 className="display-title mt-3 text-4xl text-foreground sm:text-5xl">
                  No torrents added yet.
                </h3>
                <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-(--foreground-muted) sm:text-base">
                  Add a `.torrent` file or magnet link to start building this
                  workspace.
                </p>
                <NextLink
                  href="/"
                  className="mt-8 inline-flex items-center gap-2 rounded-full border border-(--accent)/35 bg-[rgba(217,163,95,0.08)] px-5 py-3 text-sm font-semibold text-foreground transition-transform hover:-translate-y-0.5"
                >
                  <ArrowLeft className="h-4 w-4 text-(--accent)" />
                  Return to Landing Page
                </NextLink>
              </div>
            </section>
          ) : (
            <section className="stage-frame stage-grid overflow-hidden rounded-[2.25rem]">
              <div className="border-b border-(--border) px-5 py-5 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="stage-label text-(--accent)/90">
                      Results Workspace
                    </p>
                    <h1 className="display-title mt-3 max-w-2xl text-2xl leading-tight text-foreground sm:text-3xl lg:text-[2.9rem]">
                      Inspect one torrent at a time.
                    </h1>
                    <p className="mt-3 max-w-xl text-sm leading-7 text-(--foreground-muted) sm:text-base">
                      {torrentData.length} torrent
                      {torrentData.length !== 1 ? "s" : ""} loaded. Compare
                      entries from the queue, then review the selected item in
                      detail.
                    </p>
                  </div>

                  <button
                    onClick={handleCopyAll}
                    className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-(--accent)/35 bg-[linear-gradient(135deg,rgba(217,163,95,0.26),rgba(217,163,95,0.08))] px-5 py-3 text-sm font-semibold text-foreground transition-transform hover:-translate-y-0.5 lg:self-auto"
                  >
                    {allCopied ? (
                      <>
                        <Check className="h-4 w-4 text-(--accent-cool)" />
                        Copied All!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-(--accent)" />
                        Copy All Magnet Links
                      </>
                    )}
                  </button>
                </div>
              </div>

              {selectedItem ? (
                <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                  <section
                    className={`grid gap-6 xl:items-stretch ${
                      hasVisualMedia || loadingImages
                        ? "xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"
                        : "xl:grid-cols-1"
                    }`}
                  >
                    {hasVisualMedia || loadingImages ? (
                      <div className="order-2 stage-frame overflow-hidden rounded-[1.9rem] xl:order-1">
                        <div className="border-b border-(--border) px-5 py-5 sm:px-6">
                          <div className="flex items-center gap-3">
                            <Film className="h-5 w-5 text-(--accent)" />
                            <div>
                              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-(--foreground-muted)">
                                Visual Layer
                              </p>
                              <p className="text-sm text-(--foreground-muted)">
                                External screenshots and banner previews.
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="p-4 sm:p-5">
                          {loadingImages ? (
                            <div className="flex min-h-80 items-center justify-center rounded-3xl border border-(--border) bg-white/4 text-center">
                              <span className="text-sm text-(--foreground-muted)">
                                Loading images...
                              </span>
                            </div>
                          ) : heroImage ? (
                            <div className="relative h-72 overflow-hidden rounded-3xl border border-(--border) sm:h-88">
                              <Image
                                fill
                                alt="Banner"
                                src={heroImage}
                                sizes="(max-width: 1280px) 100vw, 40vw"
                                className="object-cover"
                              />
                              <div className="absolute inset-0 bg-linear-to-t from-black/55 via-black/10 to-transparent" />
                              <div className="absolute inset-x-0 bottom-0 p-5">
                                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-(--accent)/90">
                                  Banner Preview
                                </p>
                                <p className="mt-2 max-w-md text-sm leading-6 text-white/78">
                                  First available screenshot promoted as a
                                  cinematic hero.
                                </p>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    ) : null}

                    <div
                      className={`order-1 flex min-h-80 flex-col ${hasVisualMedia || loadingImages ? "xl:order-2" : ""}`}
                    >
                      <TorrentHeader
                        torrent={selectedItem}
                        index={selectedTorrent ?? 0}
                        onCopy={handleCopyIndividual}
                        copiedIndex={copiedIndex}
                        formatFileSize={formatFileSize}
                      />
                    </div>
                  </section>

                  {loadingImages ? (
                    <div className="panel flex h-40 items-center justify-center rounded-[1.6rem]">
                      <span className="text-sm text-(--foreground-muted)">
                        Loading images...
                      </span>
                    </div>
                  ) : screenshotUrls.length > 0 ? (
                    <TorrentExternalImages screenshots={screenshotUrls} />
                  ) : null}

                  <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)] 2xl:items-start">
                    <div className="space-y-6">
                      <TorrentInfoCard
                        title="Basic Information"
                        icon={Info}
                        eyebrow="Metadata"
                      >
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <div className="rounded-[1.15rem] border border-(--border) bg-white/3 p-4">
                            <div className="flex items-center">
                              <Shield className="mr-2 h-4 w-4 text-(--accent)" />
                              <span className="text-sm text-(--foreground-muted)">
                                Private:
                              </span>
                              <span className="ml-2 text-sm text-foreground">
                                {selectedItem.private ? "Yes" : "No"}
                              </span>
                            </div>
                          </div>

                          {selectedItem.created ? (
                            <div className="rounded-[1.15rem] border border-(--border) bg-white/3 p-4">
                              <div className="flex items-center">
                                <Calendar className="mr-2 h-4 w-4 text-(--accent-cool)" />
                                <span className="text-sm text-(--foreground-muted)">
                                  Created:
                                </span>
                                <span className="ml-2 text-sm text-foreground">
                                  {new Date(
                                    selectedItem.created,
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          ) : null}

                          {selectedItem.createdBy ? (
                            <div className="rounded-[1.15rem] border border-(--border) bg-white/3 p-4">
                              <div className="flex items-center">
                                <User className="mr-2 h-4 w-4 text-(--accent)" />
                                <span className="text-sm text-(--foreground-muted)">
                                  Created By:
                                </span>
                                <span className="ml-2 text-sm text-foreground">
                                  {selectedItem.createdBy}
                                </span>
                              </div>
                            </div>
                          ) : null}

                          {selectedItem.comment ? (
                            <div className="rounded-[1.15rem] border border-(--border) bg-white/3 p-4 md:col-span-2">
                              <div className="flex items-start">
                                <MessageSquare className="mr-2 mt-0.5 h-4 w-4 text-(--accent-cool)" />
                                <span className="text-sm text-(--foreground-muted)">
                                  Comment:
                                </span>
                                <span className="ml-2 text-sm leading-6 text-foreground">
                                  {selectedItem.comment}
                                </span>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </TorrentInfoCard>

                      <TorrentInfoCard
                        title="Size Information"
                        icon={Database}
                        eyebrow="Payload"
                      >
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                          <div className="rounded-[1.15rem] border border-(--border) bg-white/3 p-4">
                            <div className="flex items-center">
                              <HardDrive className="mr-2 h-4 w-4 text-(--accent)" />
                              <span className="text-sm text-(--foreground-muted)">
                                Total Size:
                              </span>
                              <span className="ml-2 text-sm font-medium text-foreground">
                                {formatFileSize(selectedItem.totalSize)}
                              </span>
                            </div>
                          </div>

                          {selectedItem.pieceLength ? (
                            <div className="rounded-[1.15rem] border border-(--border) bg-white/3 p-4">
                              <div className="flex items-center">
                                <Layers className="mr-2 h-4 w-4 text-(--accent-cool)" />
                                <span className="text-sm text-(--foreground-muted)">
                                  Piece Length:
                                </span>
                                <span className="ml-2 text-sm font-medium text-foreground">
                                  {formatFileSize(selectedItem.pieceLength)}
                                </span>
                              </div>
                            </div>
                          ) : null}

                          <div className="rounded-[1.15rem] border border-(--border) bg-white/3 p-4">
                            <div className="flex items-center">
                              <Package className="mr-2 h-4 w-4 text-(--accent)" />
                              <span className="text-sm text-(--foreground-muted)">
                                Pieces:
                              </span>
                              <span className="ml-2 text-sm font-medium text-foreground">
                                {selectedItem.pieces.length}
                              </span>
                            </div>
                          </div>
                        </div>
                      </TorrentInfoCard>

                      {selectedItem.announce.length > 0 ? (
                        <TorrentInfoCard
                          title={`Trackers (${selectedItem.announce.length})`}
                          icon={Globe}
                          eyebrow="Network"
                        >
                          <div className="space-y-2">
                            {selectedItem.announce.map((tracker, index) => (
                              <div
                                key={index}
                                className="flex items-center rounded-2xl border border-(--border) bg-white/3 px-3 py-3 text-sm"
                              >
                                <ChevronRight className="mr-2 h-4 w-4 text-(--accent)" />
                                <span className="break-all font-mono text-(--foreground-muted)">
                                  {tracker}
                                </span>
                              </div>
                            ))}
                          </div>
                        </TorrentInfoCard>
                      ) : null}

                      {selectedItem.urlList.length > 0 ? (
                        <TorrentInfoCard
                          title={`Web Seeds (${selectedItem.urlList.length})`}
                          icon={LinkIcon}
                          eyebrow="Distribution"
                        >
                          <div className="space-y-2">
                            {selectedItem.urlList.map((url, index) => (
                              <div
                                key={index}
                                className="flex items-center rounded-2xl border border-(--border) bg-white/3 px-3 py-3 text-sm"
                              >
                                <ChevronRight className="mr-2 h-4 w-4 text-(--accent-cool)" />
                                <span className="break-all font-mono text-(--foreground-muted)">
                                  {url}
                                </span>
                              </div>
                            ))}
                          </div>
                        </TorrentInfoCard>
                      ) : null}

                      <TorrentInfoCard
                        title={`Files (${selectedItem.files.length})`}
                        icon={Folder}
                        eyebrow="Structure"
                      >
                        {selectedItem.files.length > 0 ? (
                          <div className="space-y-2 max-h-128 overflow-y-auto pr-1">
                            {selectedItem.files.map(
                              (file: TorrentFile, index: number) => (
                                <div
                                  key={index}
                                  className="flex items-center justify-between gap-3 rounded-2xl border border-(--border) bg-white/3 p-3"
                                >
                                  <div className="flex min-w-0 flex-1 items-center">
                                    {getFileIcon(file.name)}
                                    <span className="ml-2 truncate text-sm text-foreground">
                                      {Array.isArray(file.path)
                                        ? file.path.join("/")
                                        : file.path}
                                    </span>
                                  </div>
                                  <span className="ml-2 text-sm text-(--foreground-muted)">
                                    {formatFileSize(file.length)}
                                  </span>
                                </div>
                              ),
                            )}
                          </div>
                        ) : (
                          <div className="rounded-[1.15rem] border border-(--border) bg-white/3 p-4 text-sm leading-6 text-(--foreground-muted)">
                            No file list is available from the magnet link alone
                            yet.
                          </div>
                        )}
                      </TorrentInfoCard>
                    </div>

                    <div className="space-y-6 2xl:pt-0">
                      <TorrentInfoCard
                        title="Workspace Snapshot"
                        icon={Radar}
                        eyebrow="Overview"
                      >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="rounded-[1.15rem] border border-(--border) bg-white/3 p-4">
                            <p className="text-[0.68rem] uppercase tracking-[0.24em] text-(--foreground-muted)">
                              Current selection
                            </p>
                            <p className="mt-3 text-2xl font-semibold text-foreground">
                              {selectedTorrent !== null
                                ? selectedTorrent + 1
                                : 0}
                            </p>
                          </div>

                          <div className="rounded-[1.15rem] border border-(--border) bg-white/3 p-4">
                            <p className="text-[0.68rem] uppercase tracking-[0.24em] text-(--foreground-muted)">
                              Total items
                            </p>
                            <p className="mt-3 text-2xl font-semibold text-foreground">
                              {torrentData.length}
                            </p>
                          </div>

                          <div className="rounded-[1.15rem] border border-(--border) bg-white/3 p-4 sm:col-span-2">
                            <p className="text-[0.68rem] uppercase tracking-[0.24em] text-(--foreground-muted)">
                              Primary filename
                            </p>
                            <p className="mt-3 break-all font-mono text-xs leading-6 text-(--foreground-muted)">
                              {selectedItem.files[0]
                                ? Array.isArray(selectedItem.files[0].path)
                                  ? selectedItem.files[0].path.join("/")
                                  : selectedItem.files[0].path
                                : selectedItem.name}
                            </p>
                          </div>
                        </div>
                      </TorrentInfoCard>
                    </div>
                  </div>
                </div>
              ) : null}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
