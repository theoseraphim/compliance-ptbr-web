import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router";

import { config } from "../../config";
import { Icone, type NomeIcone } from "../ui/Icone";
import { AvatarLina } from "../ui/Lina";
import { FictionBanner } from "./FictionBanner";
import { ServerStatus } from "./ServerStatus";
import { ThemeToggle } from "./ThemeToggle";

export const LINKS: { to: string; rotulo: string; icone: NomeIcone }[] = [
  { to: "/", rotulo: "Chat", icone: "chat" },
  { to: "/material", rotulo: "Material", icone: "prancheta" },
  { to: "/documentos", rotulo: "Documentos", icone: "livros" },
  { to: "/como-funciona", rotulo: "Como funciona", icone: "engrenagem" },
  { to: "/seguranca", rotulo: "Segurança", icone: "escudo" },
  { to: "/atendimento", rotulo: "Atendimento", icone: "pessoas" },
  { to: "/suporte", rotulo: "Suporte", icone: "suporte" },
  { to: "/hackathon", rotulo: "Hackathon", icone: "trofeu" },
];

function classeLink(ativo: boolean, compacto = false) {
  return `inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-xl px-2.5 text-sm 2xl:px-3 font-medium transition-colors ${
    ativo ? "bg-marca-600 text-white shadow-sm" : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
  } ${compacto ? "w-full min-h-11" : ""}`;
}

export function Header() {
  const [menuAberto, setMenuAberto] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setMenuAberto(false), [pathname]);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-superficie/85 backdrop-blur-md">
      <FictionBanner />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
        <NavLink to="/" className="group flex items-center gap-2.5 rounded-xl pr-2" aria-label="THJK Compliance, ir para o chat">
          <AvatarLina tamanho="h-10 w-10" />
          <span className="flex flex-col whitespace-nowrap leading-tight">
            <span className="text-base font-extrabold tracking-tight text-slate-900">
              THJK <span className="text-marca-600">Compliance</span>
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block xl:hidden 2xl:block">Compliance que fala português</span>
          </span>
        </NavLink>

        <nav aria-label="Principal" className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.to === "/"} className={({ isActive }) => classeLink(isActive)}>
                  <Icone nome={l.icone} className="hidden h-4 w-4 2xl:block" />
                  {l.rotulo}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          <ServerStatus />
          <a
            href={config.repoServerUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:inline-flex"
            aria-label="Código no GitHub (abre em nova aba)"
            title="Código no GitHub"
          >
            <Icone nome="github" />
          </a>
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 xl:hidden"
            aria-expanded={menuAberto}
            aria-controls="menu-movel"
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuAberto((v) => !v)}
          >
            <Icone nome={menuAberto ? "fechar" : "menu"} />
          </button>
        </div>
      </div>

      {menuAberto && (
        <nav id="menu-movel" aria-label="Principal (celular)" className="border-t border-slate-200 bg-superficie xl:hidden animate-entrar">
          <ul className="mx-auto grid max-w-7xl gap-1 px-4 py-3 sm:grid-cols-2">
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.to === "/"} className={({ isActive }) => classeLink(isActive, true)}>
                  <Icone nome={l.icone} className="h-4 w-4" />
                  {l.rotulo}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
