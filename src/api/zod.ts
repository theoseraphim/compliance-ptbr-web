// Validação em tempo de execução das respostas críticas: se o contrato divergir, a tela falha com elegância
// (mostra uma abstenção amigável) em vez de quebrar.
import { z } from "zod";

import type { AlertaIncidente, RespostaChat } from "./types";

const data = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const citacaoSchema = z.object({
  doc_id: z.string(),
  titulo: z.string(),
  versao: z.string(),
  item: z.string(),
  trecho: z.string(),
  vigencia_inicio: data,
  vigencia_fim: data.nullable(),
});

export const avisoSchema = z.object({
  tipo: z.enum(["versao_futura", "versao_anterior", "tentativa_de_manipulacao", "servidor_degradado"]),
  mensagem: z.string(),
  referencia: z.string().nullable().optional(),
});

export const respostaChatSchema: z.ZodType<RespostaChat> = z.object({
  id: z.string(),
  status: z.enum(["respondida", "abstencao", "conflito", "recusada_fora_do_escopo", "bloqueada_seguranca"]),
  conclusao: z.string(),
  explicacao: z.string().nullable(),
  citacoes: z.array(citacaoSchema),
  limite_da_informacao: z.string().nullable(),
  encaminhar_humano: z.boolean(),
  motivo_encaminhamento: z.string().nullable(),
  canal_humano: z.string().nullable(),
  avisos: z.array(avisoSchema),
  data_referencia: data,
  versao_base: z.string(),
  trace_id: z.string(),
  latencia_ms: z.number().int(),
  atendimento_id: z.string().nullable().optional(),
});

export const alertaIncidenteSchema: z.ZodType<AlertaIncidente> = z.object({
  id: z.string(),
  gerado_em: z.string(),
  severidade: z.enum(["baixa", "media", "alta", "critica"]),
  titulo: z.string(),
  resumo: z.string(),
  o_que_aconteceu: z.array(z.string()),
  onde_olhar: z.array(z.string()),
  acao_imediata: z.array(z.string()),
  evidencias: z.array(z.string()),
  periodo_inicio: z.string(),
  periodo_fim: z.string(),
  gerado_por: z.enum(["llm", "regras"]),
  simulado: z.boolean(),
});
