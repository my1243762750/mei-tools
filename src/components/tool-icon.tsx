"use client";

import { useState } from "react";

export function ToolIcon({ name, iconUrl }: { name: string; iconUrl?: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(iconUrl && iconUrl !== failedUrl);

  return (
    <div className="relative size-11 shrink-0">
      {showImage && iconUrl ? (
        <img
          alt={`${name} icon`}
          className="size-11 rounded-xl object-contain"
          src={iconUrl}
          onError={() => setFailedUrl(iconUrl)}
        />
      ) : (
        <div className="flex size-11 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#7c3aed,#5b4ed6)] text-white shadow-sm">
          <svg
            aria-hidden="true"
            className="size-6"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
            <path d="M4 12h16M12 4c2.2 2.3 3.3 5 3.3 8s-1.1 5.7-3.3 8c-2.2-2.3-3.3-5-3.3-8S9.8 6.3 12 4Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
          </svg>
        </div>
      )}
    </div>
  );
}
