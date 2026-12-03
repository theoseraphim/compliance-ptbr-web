import { Link } from "react-router";

import { Icone } from "../components/ui/Icone";
import { Lina } from "../components/ui/Lina";

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 py-10 text-center">
      <Lina pose="pensando" className="h-48" />
      <p className="font-mono text-sm font-bold text-marca-700">404</p>
      <h1 className="text-2xl font-bold text-slate-900">Página não encontrada</h1>
      <p className="text-slate-600">Procurei em todos os documentos e não achei esta página. Sem inventar: vamos voltar.</p>
      <Link
        to="/"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-marca-600 px-4 text-sm font-semibold text-white hover:brightness-110"
      >
        Voltar para o chat <Icone nome="seta" className="h-4 w-4" />
      </Link>
    </div>
  );
}
