"use client";

import React from "react";
import { LucideIcon } from "lucide-react";

interface TorrentInfoCardProps {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  eyebrow?: string;
}

export default function TorrentInfoCard({
  title,
  icon: Icon,
  children,
  eyebrow,
}: TorrentInfoCardProps) {
  return (
    <div className="stage-frame overflow-hidden rounded-[1.8rem]">
      <div className="border-b border-(--border) p-5 sm:p-6">
        {eyebrow ? (
          <p className="stage-label mb-3 text-(--foreground-muted)">
            {eyebrow}
          </p>
        ) : null}
        <h4 className="flex items-center text-xl font-semibold text-[var(--foreground)]">
          <Icon className="mr-3 h-5 w-5 text-[var(--accent)]" />
          {title}
        </h4>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  );
}
