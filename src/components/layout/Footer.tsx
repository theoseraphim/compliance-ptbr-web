import { config } from "../../config";

export function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl space-y-2 px-4 py-6 text-sm text-slate-600">
        <p>
          Hacklab Glina 2026 · Desafio 7. Documentos, regras e nomes são fictícios e foram criados pelo time. Código sob
          licença MIT (
          <a className="underline" href={config.repoServerUrl} target="_blank" rel="noreferrer">
            server
          </a>
          {config.repoWebUrl && (
            <>
              {" · "}
              <a className="underline" href={config.repoWebUrl} target="_blank" rel="noreferrer">
                web
              </a>
            </>
          )}
          ).
        </p>
        <p>
          Uso de IA: a especificação e a estrutura inicial do código foram geradas com o Claude e revisadas pelo time.
          {/* TODO(web): crédito da Lina (imagens fora da licença MIT), se a decisão 5 for usar. */}
        </p>
      </div>
    </footer>
  );
}
