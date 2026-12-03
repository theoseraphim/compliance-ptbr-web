import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";

import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { AtendimentoPage } from "./pages/AtendimentoPage";
import { ChatPage } from "./pages/ChatPage";
import { ComoFuncionaPage } from "./pages/ComoFuncionaPage";
import { DocumentoPage } from "./pages/DocumentoPage";
import { DocumentosPage } from "./pages/DocumentosPage";
import { HackathonPage } from "./pages/HackathonPage";
import { MaterialPage } from "./pages/MaterialPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { SegurancaPage } from "./pages/SegurancaPage";
import { SuportePage } from "./pages/SuportePage";

const TITULOS: Record<string, string> = {
  "/": "Chat",
  "/material": "Material e casos de teste",
  "/documentos": "Documentos",
  "/como-funciona": "Como funciona",
  "/seguranca": "Segurança",
  "/atendimento": "Atendimento",
  "/suporte": "Suporte",
  "/hackathon": "Hackathon",
};

export function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    const t = TITULOS[pathname] ?? (pathname.startsWith("/documentos/") ? "Documento" : null);
    document.title = t ? `${t} · THJK Compliance` : "THJK Compliance";
    window.scrollTo?.({ top: 0 });
  }, [pathname]);

  return (
    <div className="fundo-app flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-superficie focus:p-3"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
        <div key={pathname} className="animate-entrar">
          <Routes>
            <Route path="/" element={<ChatPage />} />
            <Route path="/material" element={<MaterialPage />} />
            <Route path="/documentos" element={<DocumentosPage />} />
            <Route path="/documentos/:docId/:versao" element={<DocumentoPage />} />
            <Route path="/como-funciona" element={<ComoFuncionaPage />} />
            <Route path="/seguranca" element={<SegurancaPage />} />
            <Route path="/atendimento" element={<AtendimentoPage />} />
            <Route path="/suporte" element={<SuportePage />} />
            <Route path="/hackathon" element={<HackathonPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </main>
      <Footer />
    </div>
  );
}
