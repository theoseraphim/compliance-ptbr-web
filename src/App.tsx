import { Route, Routes } from "react-router";

import { FictionBanner } from "./components/layout/FictionBanner";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { ChatPage } from "./pages/ChatPage";
import { ComoFuncionaPage } from "./pages/ComoFuncionaPage";
import { DocumentoPage } from "./pages/DocumentoPage";
import { DocumentosPage } from "./pages/DocumentosPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { SegurancaPage } from "./pages/SegurancaPage";

export function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <FictionBanner />
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="/documentos" element={<DocumentosPage />} />
          <Route path="/documentos/:docId/:versao" element={<DocumentoPage />} />
          <Route path="/como-funciona" element={<ComoFuncionaPage />} />
          <Route path="/seguranca" element={<SegurancaPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
