export function Spinner({ rotulo = "Carregando" }: { rotulo?: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-slate-600">
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-marca-600"
      />
      {rotulo}…
    </span>
  );
}
