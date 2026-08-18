"use client";

import { useState } from "react";
import { PawPrint } from "lucide-react";
import { cn } from "@/lib/utils";

export function SafeImage({
  src,
  alt,
  className,
  imgClassName,
}: {
  src: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-stone-100 text-stone-400",
          className,
        )}
      >
        <PawPrint className="size-6 opacity-70" />
      </div>
    );
  }
  return (
    <div className={cn("overflow-hidden bg-stone-100", className)}>
      {/* Native img: Unsplash, data URLs and blob uploads */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className={cn("size-full object-cover", imgClassName)}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
