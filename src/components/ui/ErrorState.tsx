import { Button } from "./Button";

export function ErrorState({ mensagem, onTentarDeNovo }: { mensagem: string; onTentarDeNovo?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-bloqueio-500/30 bg-bloqueio-50 p-4 text-sm text-bloqueio-800">
      <p>{mensagem}</p>
      {onTentarDeNovo && (
        <Button variante="secundario" className="mt-3" onClick={onTentarDeNovo}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}
