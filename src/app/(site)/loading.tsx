export default function Loading() {
  return (
    <main className="container-x py-10" aria-busy>
      <div className="skeleton h-4 w-32" />
      <div className="skeleton mt-4 h-12 w-2/3" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4"><div className="skeleton h-72" /><div className="skeleton h-40" /></div>
        <div className="skeleton h-96" />
      </div>
    </main>
  );
}
