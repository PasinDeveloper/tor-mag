"use client";

import React from "react";
import Image from "next/image";
import { GalleryHorizontal } from "lucide-react";

interface TorrentExternalImagesProps {
  screenshots?: string[];
}

export default function TorrentExternalImages({
  screenshots,
}: TorrentExternalImagesProps) {
  const hasScreenshots = screenshots && screenshots.length > 0;

  return (
    <div className="stage-frame overflow-hidden rounded-[1.8rem]">
      <div className="flex items-center space-x-3 border-b border-(--border) p-5 sm:p-6">
        <GalleryHorizontal className="h-6 w-6 text-(--accent)" />
        <span className="text-lg font-semibold text-foreground">
          Screenshots
        </span>
      </div>
      <div className="p-5 sm:p-6">
        {hasScreenshots ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {screenshots!.map((url, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-[1.25rem] border border-(--border) bg-white/4"
              >
                <div className="relative h-44 w-full">
                  <Image
                    src={url}
                    alt={`Screenshot ${i + 1}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="border-t border-(--border) px-4 py-3 text-xs text-(--foreground-muted)">
                  Screenshot {i + 1} from whatslink.info
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-[1.35rem] border border-dashed border-(--border) bg-white/3 px-6 py-10 text-center">
            <GalleryHorizontal className="mx-auto h-10 w-10 text-(--foreground-muted)" />
            <p className="mt-4 text-lg font-semibold text-foreground">
              No external screenshots yet
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-(--foreground-muted)">
              Whatslink did not return screenshot previews for this torrent, so
              the workspace keeps the focus on metadata instead.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
