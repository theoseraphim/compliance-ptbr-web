import { Route, Routes } from "react-router";

import { FictionBanner } from "./components/layout/FictionBanner";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { AtendimentoPage } from "./pages/AtendimentoPage";
import { ChatPage } from "./pages/ChatPage";
import { ComoFuncionaPage } from "./pages/ComoFuncionaPage";
import { DocumentoPage } from "./pages/DocumentoPage";
import { DocumentosPage } from "./pages/DocumentosPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { SegurancaPage } from "./pages/SegurancaPage";
import { SuportePage } from "./pages/SuportePage";

export function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">
        Pular para o conteúdo
      </a>
      <FictionBanner />
      <Header />
      <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="/documentos" element={<DocumentosPage />} />
          <Route path="/documentos/:docId/:versao" element={<DocumentoPage />} />
          <Route path="/como-funciona" element={<ComoFuncionaPage />} />
          <Route path="/seguranca" element={<SegurancaPage />} />
          <Route path="/atendimento" element={<AtendimentoPage />} />
          <Route path="/suporte" element={<SuportePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
