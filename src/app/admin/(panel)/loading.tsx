export default function Loading() {
  return (
    <div className="space-y-5" aria-busy>
      <div className="skeleton h-10 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((k) => <div key={k} className="skeleton h-32" />)}</div>
      <div className="skeleton h-80" />
    </div>
  );
}
