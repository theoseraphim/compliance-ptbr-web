import { z } from "zod";

// Tudo em import.meta.env (VITE_*) é público no bundle: nunca guarde segredos aqui.
const esquema = z.object({
  VITE_API_URL: z.string().default(""),
  VITE_REPO_SERVER_URL: z
    .string()
    .default("https://github.com/theoseraphim/compliance-ptbr-server"),
  VITE_REPO_WEB_URL: z.string().default("https://github.com/theoseraphim/compliance-ptbr-web"),
  VITE_USAR_LINA: z.enum(["true", "false"]).default("true"),
});

const env = esquema.parse(import.meta.env);

export const config = {
  /** Vazio = mesma origem (proxy do Vite em desenvolvimento). */
  apiUrl: env.VITE_API_URL.replace(/\/$/, ""),
  repoServerUrl: env.VITE_REPO_SERVER_URL,
  repoWebUrl: env.VITE_REPO_WEB_URL,
  usarLina: env.VITE_USAR_LINA === "true",
  /** Nome exibido para o assistente. A Lina pode dar o tom, desde que nunca invente uma regra (vídeo oficial). */
  nomeAssistente: env.VITE_USAR_LINA === "true" ? "Lina" : "Assistente",
} as const;
