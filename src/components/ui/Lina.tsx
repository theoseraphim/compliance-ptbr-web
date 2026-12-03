import { config } from "../../config";

export type PoseLina =
  | "rosto"
  | "ola"
  | "pensando"
  | "alerta"
  | "prancheta"
  | "comemorando"
  | "explicando"
  | "comparando"
  | "cofrinho"
  | "bracos-cruzados";

/**
 * Lina, mascote do Hacklab Glina (kit oficial para participantes; imagens fora da licença MIT do código).
 * Decorativa por padrão: o texto ao lado já diz o que importa.
 */
export function Lina({
  pose,
  className = "h-40",
  alt = "",
}: {
  pose: PoseLina;
  className?: string;
  alt?: string;
}) {
  if (!config.usarLina) return null;
  return (
    <img
      src={`/lina/${pose}.webp`}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`pointer-events-none select-none object-contain ${className}`}
    />
  );
}

/** Avatar redondo do assistente: rosto da Lina (ou a inicial, se a Lina estiver desligada). */
export function AvatarLina({ tamanho = "h-9 w-9" }: { tamanho?: string }) {
  if (!config.usarLina) {
    return (
      <span
        aria-hidden="true"
        className={`flex ${tamanho} shrink-0 items-center justify-center rounded-full bg-marca-600 text-sm font-bold text-white`}
      >
        {config.nomeAssistente.slice(0, 1)}
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`flex ${tamanho} shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-marca-100 to-acento-100 ring-2 ring-superficie`}
    >
      <img src="/lina/rosto.webp" alt="" className="h-full w-full scale-110 object-cover object-top" draggable={false} />
    </span>
  );
}
