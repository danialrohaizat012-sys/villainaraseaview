"use client";
import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand-200 sm:aspect-[16/10]">
        <Image src={images[i]} alt={alt} fill priority sizes="(min-width:1024px) 60vw, 100vw" className={images[i].includes("banner") ? "object-contain" : "object-cover"} />
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {images.map((src, k) => (
          <button key={src + k} onClick={() => setI(k)} aria-label={`Gambar ${k + 1}`}
            className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${k === i ? "border-bronze" : "border-transparent opacity-70 hover:opacity-100"}`}>
            <Image src={src} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
