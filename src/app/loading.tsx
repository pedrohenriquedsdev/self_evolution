export default function Loading() {
  return (
    <div role="status" aria-label="Carregando" className="animate-pulse space-y-6">
      <div className="h-9 w-56 rounded-lg bg-muted" />
      <div className="surface h-24" />
      <div className="surface h-72" />
    </div>
  );
}
