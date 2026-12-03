import { Link } from "react-router";

import { config } from "../../config";
import { Icone } from "../ui/Icone";
import { AvatarLina } from "../ui/Lina";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-superficie">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm text-slate-600 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <AvatarLina tamanho="h-9 w-9" />
            <p className="text-base font-extrabold tracking-tight text-slate-900">
              THJK <span className="text-marca-600">Compliance</span>
            </p>
          </div>
          <p className="max-w-md">
            Hacklab Glina 2026 · Desafio 7, pelo THJK Team. Documentos, regras e nomes são fictícios e foram criados pelo
            time. Código sob licença MIT.
          </p>
          <p className="max-w-md text-xs text-slate-500">
            Uso de IA: a especificação e partes do código foram geradas com o Claude e o Claude Code, e revisadas e
            testadas pelo time. A Lina é a mascote do Hacklab Glina, usada a partir do kit oficial para participantes
            (imagens fora da licença MIT).
          </p>
        </div>
        <div>
          <p className="mb-3 font-semibold text-slate-900">Explorar</p>
          <ul className="space-y-2">
            <li>
              <Link className="hover:text-marca-700" to="/material">
                Material e casos de teste
              </Link>
            </li>
            <li>
              <Link className="hover:text-marca-700" to="/como-funciona">
                Como funciona e avaliação
              </Link>
            </li>
            <li>
              <Link className="hover:text-marca-700" to="/hackathon">
                O desafio e os entregáveis
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="mb-3 font-semibold text-slate-900">Código aberto</p>
          <ul className="space-y-2">
            <li>
              <a className="inline-flex items-center gap-1.5 hover:text-marca-700" href={config.repoServerUrl} target="_blank" rel="noreferrer">
                <Icone nome="github" className="h-4 w-4" /> compliance-ptbr-server
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-1.5 hover:text-marca-700" href={config.repoWebUrl} target="_blank" rel="noreferrer">
                <Icone nome="github" className="h-4 w-4" /> compliance-ptbr-web
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
