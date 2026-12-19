export function EsqueletoPagina() {
  return (
    <div className="animate-pulse space-y-6" role="status" aria-label="Carregando conteúdo">
      <div className="space-y-2">
        <div className="h-7 w-52 rounded-lg bg-slate-200" />
        <div className="h-4 w-72 max-w-full rounded bg-slate-200/80" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-xl border border-slate-200 bg-white p-4">
            <div className="h-3.5 w-24 rounded bg-slate-200" />
            <div className="mt-3 h-7 w-16 rounded bg-slate-200" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-44 rounded-xl border border-slate-200 bg-white" />
        <div className="h-44 rounded-xl border border-slate-200 bg-white" />
      </div>
      <span className="sr-only">Carregando...</span>
    </div>
  );
}
