"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { IconChevron, IconChevronLeft, IconExpand, IconX } from "./Icons";

export function Lightbox({ images, index, onClose, alt }: { images: string[]; index: number; onClose: () => void; alt: string }) {
  const [i, setI] = useState(index);
  const go = useCallback((d: number) => setI((x) => (x + d + images.length) % images.length), [images.length]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [go, onClose]);
  const [touch, setTouch] = useState<number | null>(null);
  return (
    <div role="dialog" aria-modal aria-label="Galeri gambar" className="fixed inset-0 z-50 flex flex-col bg-ink/95 backdrop-blur"
      onTouchStart={(e) => setTouch(e.touches[0].clientX)}
      onTouchEnd={(e) => { if (touch !== null) { const dx = e.changedTouches[0].clientX - touch; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); } setTouch(null); }}>
      <div className="flex items-center justify-between p-4 text-sm text-white/70">
        <span>{i + 1} / {images.length}</span>
        <button onClick={onClose} aria-label="Tutup" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"><IconX className="h-5 w-5" /></button>
      </div>
      <div className="relative flex-1">
        <Image key={images[i]} src={images[i]} alt={alt} fill sizes="100vw" className="animate-fade-up object-contain" />
        {images.length > 1 && <>
          <button onClick={() => go(-1)} aria-label="Sebelum" className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:flex"><IconChevronLeft className="h-6 w-6" /></button>
          <button onClick={() => go(1)} aria-label="Seterusnya" className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:flex"><IconChevron className="h-6 w-6" /></button>
        </>}
      </div>
      <div className="flex justify-center gap-2 overflow-x-auto p-4">
        {images.map((src, k) => (
          <button key={src + k} onClick={() => setI(k)} aria-label={`Gambar ${k + 1}`}
            className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-lg transition ${k === i ? "ring-2 ring-white" : "opacity-50 hover:opacity-90"}`}>
            <Image src={src} alt="" fill sizes="56px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Grid gaya "1 besar + 4 kecil" dengan lightbox. */
export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const photos = images.filter((s) => !s.includes("banner")).concat(images.filter((s) => s.includes("banner")));
  const side = photos.slice(1, 5);
  return (
    <>
      <div className={`grid gap-2 overflow-hidden rounded-3xl ${side.length ? "sm:grid-cols-[1.6fr_1fr]" : ""}`}>
        <button onClick={() => setOpen(0)} className="group relative aspect-[4/3] overflow-hidden bg-sand-200 sm:aspect-auto sm:min-h-[420px]">
          <Image src={photos[0]} alt={alt} fill priority quality={85} sizes="(min-width:1024px) 60vw, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.03]" />
        </button>
        {side.length > 0 && (
          <div className="hidden grid-cols-2 gap-2 sm:grid">
            {side.map((src, k) => (
              <button key={src} onClick={() => setOpen(k + 1)} className={`group relative overflow-hidden bg-sand-200 ${side.length < 3 ? "col-span-2" : ""} ${side.length === 3 && k === 2 ? "col-span-2" : ""}`}>
                <Image src={src} alt="" fill sizes="25vw" className={`transition duration-700 group-hover:scale-[1.04] ${src.includes("banner") ? "object-contain bg-sand-100" : "object-cover"}`} />
              </button>
            ))}
          </div>
        )}
      </div>
      <button onClick={() => setOpen(0)} className="btn-ghost btn-sm mt-3"><IconExpand className="h-3.5 w-3.5" /> Lihat semua {photos.length} gambar</button>
      {open !== null && <Lightbox images={photos} index={open} alt={alt} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Grid galeri homepage dengan lightbox. */
export function GalleryGrid({ images }: { images: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4 md:grid-rows-2">
        {images.map((src, i) => (
          <button key={src} onClick={() => setOpen(i)}
            className={`group relative overflow-hidden rounded-2xl bg-sand-200 ${i === 0 ? "col-span-2 row-span-2 aspect-square md:aspect-auto" : "aspect-square"}`}>
            <Image src={src} alt="" fill sizes={i === 0 ? "(min-width:768px) 50vw, 100vw" : "(min-width:768px) 25vw, 50vw"} className="object-cover transition duration-700 group-hover:scale-[1.05]" />
            <span className="absolute inset-0 bg-ink/0 transition group-hover:bg-ink/10" />
          </button>
        ))}
      </div>
      {open !== null && <Lightbox images={images} index={open} alt="Galeri Villa Inara Seaview" onClose={() => setOpen(null)} />}
    </>
  );
}
