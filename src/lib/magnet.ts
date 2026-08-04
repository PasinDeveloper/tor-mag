import type { TorrentData } from "../types/torrent";

const BTIH_PREFIX = "urn:btih:";

const uniqueValues = (values: string[]): string[] => {
  return Array.from(
    new Set(values.map((value) => value.trim()).filter(Boolean)),
  );
};

export function parseMagnetLink(input: string): TorrentData {
  const trimmedInput = input.trim();

  if (!trimmedInput) {
    throw new Error("Paste a magnet link first.");
  }

  if (!trimmedInput.toLowerCase().startsWith("magnet:?")) {
    throw new Error("Enter a valid magnet link.");
  }

  let magnetUrl: URL;
  try {
    magnetUrl = new URL(trimmedInput);
  } catch {
    throw new Error("Enter a valid magnet link.");
  }

  const exactTopic = magnetUrl.searchParams
    .getAll("xt")
    .find((value) => value.toLowerCase().startsWith(BTIH_PREFIX));

  if (!exactTopic) {
    throw new Error("Magnet link is missing a BitTorrent info hash.");
  }

  const infoHash = exactTopic.slice(BTIH_PREFIX.length).trim().toLowerCase();
  if (!infoHash) {
    throw new Error("Magnet link is missing a BitTorrent info hash.");
  }

  const displayName = magnetUrl.searchParams.get("dn")?.trim();
  const announce = uniqueValues(magnetUrl.searchParams.getAll("tr"));
  const urlList = uniqueValues(magnetUrl.searchParams.getAll("ws"));

  return {
    infoHash,
    magnet: trimmedInput,
    name: displayName || `Magnet ${infoHash.slice(0, 12)}`,
    private: false,
    created: null,
    createdBy: null,
    comment: null,
    announce,
    urlList,
    length: null,
    pieceLength: null,
    lastPieceLength: null,
    pieces: [],
    files: [],
    totalSize: 0,
    fileCount: 0,
    isMultiFile: false,
    imageFiles: [],
    coverImages: [],
    primaryCover: null,
    source: "magnet",
    metadataStatus: "partial",
  };
}
