import { NavLink } from "react-router";

import { config } from "../../config";
import { ServerStatus } from "./ServerStatus";
import { FictionBanner } from "./FictionBanner";

const LINKS = [
  { to: "/", rotulo: "Chat" },
  { to: "/documentos", rotulo: "Documentos" },
  { to: "/suporte", rotulo: "Suporte" },
  { to: "/atendimento", rotulo: "Atendimento" },
  { to: "/como-funciona", rotulo: "Como funciona" },
  { to: "/seguranca", rotulo: "Segurança" },
];

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <FictionBanner />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-col">
          <NavLink to="/" className="text-lg font-bold text-marca-900">
            Compliance que fala português
          </NavLink>
          <ServerStatus />
        </div>
        <nav aria-label="Principal">
          <ul className="flex flex-wrap items-center gap-1">
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  end={l.to === "/"}
                  className={({ isActive }) =>
                    `inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium ${
                      isActive ? "bg-marca-50 text-marca-700" : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  {l.rotulo}
                </NavLink>
              </li>
            ))}
            <li>
              <a
                href={config.repoServerUrl}
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-slate-700 hover:bg-slate-100"
                target="_blank"
                rel="noreferrer"
              >
                Código
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
