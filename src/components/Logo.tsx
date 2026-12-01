export function Logo({ light = false, size = "md" }: { light?: boolean; size?: "sm" | "md" | "lg" }) {
  const s = { sm: "text-2xl", md: "text-3xl", lg: "text-5xl" }[size];
  return (
    <span className={`inline-flex flex-col items-center leading-none ${light ? "text-white" : "text-ink"}`}>
      <span className={`font-script ${s}`}>Villa Inara</span>
      <span className="-mt-0.5 text-[9px] font-medium uppercase tracking-[0.35em] opacity-80">Seaview</span>
    </span>
  );
}
