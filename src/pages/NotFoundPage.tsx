import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold text-slate-900">Página não encontrada</h1>
      <Link to="/" className="inline-flex min-h-11 items-center text-marca-700 underline">
        Voltar para o chat
      </Link>
    </div>
  );
}
