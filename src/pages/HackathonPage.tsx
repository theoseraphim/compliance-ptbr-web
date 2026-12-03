import type { ReactNode } from "react";
import { Link } from "react-router";

import { Badge } from "../components/ui/Badge";
import { Card, CardNumero, CardRecurso, IconeTom } from "../components/ui/Card";
import { Icone, type NomeIcone } from "../components/ui/Icone";
import { PageHeader } from "../components/ui/PageHeader";
import { config } from "../config";

/** Destino de um link: rota interna da demo (`para`) ou endereço externo (`href`). */
type Destino = { rotulo: string; para: string } | { rotulo: string; href: string };

/**
 * Cada item de "O que é esperado na solução" do enunciado oficial do Desafio 7 e onde ele está na nossa entrega.
 * É a tabela "item do enunciado → onde está" que o guia recomenda para o critério Relevância.
 */
const ESPERADO: { item: string; onde: string; status: string; destinos: Destino[] }[] = [
  {
    item: "Respostas baseadas exclusivamente nos documentos fictícios definidos como fontes oficiais, sem inventar regras.",
    onde: "O chat busca só nos documentos fictícios da Estrutura Horizonte vigentes na data da consulta.",
    status: "Na demo",
    destinos: [
      { rotulo: "Chat", para: "/" },
      { rotulo: "Documentos", para: "/documentos" },
    ],
  },
  {
    item: "Base de testes publicada: documentos, versões, vigências e perguntas com gabarito, incluindo casos sem resposta, regras alteradas e tentativas de manipulação.",
    onde: "Os documentos e as perguntas de teste ficam abertos na demo; a base completa e o gabarito estão no repositório.",
    status: "Na demo e no repositório",
    destinos: [
      { rotulo: "Material", para: "/material" },
      { rotulo: "Repositório do servidor", href: config.repoServerUrl },
    ],
  },
  {
    item: "Citação da fonte usada em cada resposta, com o trecho ou o item do documento.",
    onde: "Cada resposta mostra documento, versão, item e o trecho literal.",
    status: "Na demo",
    destinos: [{ rotulo: "Chat", para: "/" }],
  },
  {
    item: "Abstenção correta: o assistente reconhece a falta de evidência e encaminha para um humano.",
    onde: "Sem evidência, a Lina diz que não sabe e abre um atendimento, que entra na fila da equipe.",
    status: "Na demo",
    destinos: [
      { rotulo: "Chat", para: "/" },
      { rotulo: "Atendimento", para: "/atendimento" },
    ],
  },
  {
    item: "Prioridade para a versão mais recente de uma regra quando existem documentos antigos e novos.",
    onde: "A data de referência da consulta escolhe a versão vigente; a lista de documentos mostra versões e vigências.",
    status: "Na demo",
    destinos: [
      { rotulo: "Chat", para: "/" },
      { rotulo: "Documentos", para: "/documentos" },
    ],
  },
  {
    item: "Avaliação automatizada em perguntas de referência: taxa de acerto, taxa de abstenção correta e comportamento nas pegadinhas.",
    onde: "Os resultados aparecem com numerador e denominador; o script para repetir a avaliação está no repositório.",
    status: "Na demo e no repositório",
    destinos: [
      { rotulo: "Como funciona", para: "/como-funciona" },
      { rotulo: "Repositório do servidor", href: config.repoServerUrl },
    ],
  },
  {
    item: "Nos níveis técnicos: código no repositório, testes contra manipulação (prompt injection) documentados e registro de cada resposta com sua fonte.",
    onde: "Código e testes nos repositórios públicos; tentativas de manipulação explicadas na página de segurança; registro das respostas na área do atendente.",
    status: "Na demo e no repositório",
    destinos: [
      { rotulo: "Segurança", para: "/seguranca" },
      { rotulo: "Atendimento", para: "/atendimento" },
      { rotulo: "Repositório do servidor", href: config.repoServerUrl },
    ],
  },
  {
    item: "No nível difícil: API protegida (limite de requisições, injeção de SQL e de prompt, varreduras) e alerta de incidente legível, gerado por IA a partir dos logs.",
    onde: "A página de segurança simula um ataque e mostra o alerta gerado por IA, com o que fazer.",
    status: "Na demo",
    destinos: [{ rotulo: "Segurança", para: "/seguranca" }],
  },
];

/** Campos da página do projeto exigidos pelo edital (item 9.2). */
const ENTREGAVEIS: { icone: NomeIcone; titulo: string; texto: string; destinos: Destino[] }[] = [
  {
    icone: "github",
    titulo: "Repositório público",
    texto: "Código-fonte aberto, sem login. O repositório do servidor é o principal e traz a base documental, o gabarito e a avaliação.",
    destinos: [
      { rotulo: "Servidor", href: config.repoServerUrl },
      { rotulo: "Web", href: config.repoWebUrl },
    ],
  },
  {
    icone: "monitor",
    titulo: "Demo",
    texto: "É este site. Abre no navegador sem login, sem cadastro e sem instalar nada.",
    destinos: [{ rotulo: "Começar pelo chat", para: "/" }],
  },
  {
    icone: "foguete",
    titulo: "Vídeo de até 3 minutos",
    texto: "Apresenta o desafio, a solução e por que ela importa, com a demo publicada na tela. O link fica na página do projeto na Plataforma.",
    destinos: [],
  },
  {
    icone: "documento",
    titulo: "Resumo",
    texto: "O problema e a solução em poucas linhas, com números da avaliação, na página do projeto (até 1.500 caracteres).",
    destinos: [],
  },
  {
    icone: "lista",
    titulo: "Detalhes do projeto",
    texto: "A documentação técnica: o que a solução faz, como testar, tecnologias, testes, limitações, dados fictícios e licenças de terceiros.",
    destinos: [{ rotulo: "README completo", href: config.repoServerUrl }],
  },
  {
    icone: "info",
    titulo: "Declaração de uso de IA",
    texto: "Quais ferramentas de IA usamos, para quê, e o que o time decidiu e revisou.",
    destinos: [],
  },
];

/** Critérios do Anexo III do edital, cada um de 0 a 20 pontos. */
const CRITERIOS: { icone: NomeIcone; titulo: string; texto: string; minimo?: boolean }[] = [
  {
    icone: "pessoas",
    titulo: "Impacto",
    texto: "Quanto o projeto pode ajudar, e a quantas pessoas, e se resolve um problema grande ou pequeno.",
  },
  {
    icone: "estrela",
    titulo: "Criatividade",
    texto: "Se a solução traz algo novo ou é uma melhoria incremental sobre o que já existe.",
  },
  {
    icone: "check",
    titulo: "Validação",
    texto: "Se a solução é viável, entrega o que promete e pode funcionar no mundo real.",
    minimo: true,
  },
  {
    icone: "prancheta",
    titulo: "Relevância",
    texto: "Se responde ao desafio escolhido, se está completa, se é tecnicamente viável e fácil de usar.",
    minimo: true,
  },
  {
    icone: "chat",
    titulo: "Apresentação",
    texto: "Se o time contou bem a história, na página do projeto e no vídeo: desafio, solução e por que importa.",
  },
];

/** O que a maioria dos assistentes com busca em documentos não faz. */
const DIFERENCIAIS: { icone: NomeIcone; titulo: string; texto: string }[] = [
  {
    icone: "calendario",
    titulo: "Data de referência",
    texto: "Você escolhe a data da consulta e a resposta usa a versão do documento vigente naquele dia.",
  },
  {
    icone: "relogio",
    titulo: "Aviso de versão futura",
    texto: "Se já existe uma versão aprovada que ainda não vale, a resposta avisa, sem usá-la antes da hora.",
  },
  {
    icone: "alerta",
    titulo: "Conflito explicado",
    texto: "Quando dois documentos vigentes discordam e não há regra de prioridade, o conflito é mostrado com as duas fontes.",
  },
  {
    icone: "codigo",
    titulo: "Citação conferida por código",
    texto: "O servidor confere se cada citação existe na base e se o trecho é literal. Se não for, a resposta não sai.",
  },
  {
    icone: "escudo",
    titulo: "Simulação de ataque",
    texto: "Um botão dispara um ataque de teste contra a API e a IA resume o incidente em um alerta legível.",
  },
  {
    icone: "atividade",
    titulo: "Rastreamento ao vivo",
    texto: "Cada resposta pode ser acompanhada etapa por etapa, com traces, logs e métricas.",
  },
  {
    icone: "suporte",
    titulo: "A Lina diz “não sei”",
    texto: "Sem evidência suficiente, ela admite que não sabe e chama uma pessoa da equipe.",
  },
];

const TIME = [
  "Théo Henrique Oliveira Seraphim",
  "Henrique Soares Serra",
  "João Pedro Lima Coelho",
  "Kaique Munhoz",
];

/** Iniciais do primeiro e do último nome. */
function iniciais(nome: string): string {
  const partes = nome.split(" ").filter(Boolean);
  const primeira = partes[0]?.[0] ?? "";
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? "") : "";
  return `${primeira}${ultima}`.toUpperCase();
}

function TituloSecao({ id, icone, children }: { id: string; icone: NomeIcone; children: ReactNode }) {
  return (
    <h2 id={id} className="flex items-center gap-2 text-xl font-bold text-slate-900">
      <Icone nome={icone} className="h-5 w-5 text-marca-600" />
      {children}
    </h2>
  );
}

function LinkDestino({ destino }: { destino: Destino }) {
  const classe =
    "inline-flex items-center gap-1 rounded-lg text-sm font-medium text-marca-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-500";
  if ("href" in destino) {
    return (
      <a href={destino.href} target="_blank" rel="noreferrer" className={classe}>
        {destino.rotulo}
        <Icone nome="externo" className="h-3.5 w-3.5" />
        <span className="sr-only">(abre em nova aba)</span>
      </a>
    );
  }
  return (
    <Link to={destino.para} className={classe}>
      {destino.rotulo}
      <Icone nome="seta" className="h-3.5 w-3.5" />
    </Link>
  );
}

export function HackathonPage() {
  return (
    <div className="space-y-10">
      <PageHeader
        sobretitulo="Hacklab Glina 2026 · Desafio 7"
        titulo="O desafio e os nossos entregáveis"
        icone="trofeu"
        lina="comemorando"
        descricao={
          <p>
            O THJK Compliance foi feito para o desafio &ldquo;Compliance que fala português&rdquo;. Aqui estão o
            problema, o que o enunciado pede, onde cada item está na nossa solução e como o projeto será avaliado.
          </p>
        }
      />

      <section aria-labelledby="titulo-problema" className="space-y-4">
        <TituloSecao id="titulo-problema" icone="info">
          O problema
        </TituloSecao>
        <Card className="space-y-3 leading-relaxed text-slate-700">
          <p>
            Em compliance, uma resposta confiante e errada pode custar mais caro do que resposta nenhuma. Perguntas como
            &ldquo;Posso resgatar antes de 30 dias?&rdquo;, &ldquo;Preciso declarar no imposto de renda?&rdquo; e
            &ldquo;Meu filho pode ser cotista?&rdquo; se repetem toda semana, e as respostas estão espalhadas em
            regulamentos longos, versões antigas de documentos e e-mails.
          </p>
          <p>
            Assistentes de IA podem inventar informações, seguir instruções maliciosas escondidas em uma pergunta ou usar
            um documento antigo quando já existe uma versão nova. O desafio é responder rápido e em português simples, sem
            abrir mão de precisão, fonte e limite, e chamar uma pessoa quando não houver certeza.
          </p>
          <p className="text-sm text-slate-600">
            Todos os documentos usados aqui são fictícios (Estrutura Horizonte) e não descrevem regras reais da Glina.
          </p>
        </Card>
      </section>

      <section aria-labelledby="titulo-esperado" className="space-y-4">
        <TituloSecao id="titulo-esperado" icone="prancheta">
          O que é esperado na solução
        </TituloSecao>
        <p className="max-w-3xl text-slate-700">
          Cada item da seção &ldquo;O que é esperado na solução&rdquo; do enunciado oficial e onde ele está na nossa
          entrega.
        </p>
        <ol className="space-y-3">
          {ESPERADO.map((e, i) => (
            <li key={e.item}>
              <Card className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-marca-50 text-sm font-bold text-marca-700"
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="font-semibold text-slate-900">{e.item}</p>
                  <p className="text-sm text-slate-600">
                    <span className="font-medium text-slate-700">Onde está: </span>
                    {e.onde}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <Badge icone={<Icone nome="check" className="h-3.5 w-3.5" />} className="bg-ok-50 text-ok-700">
                      {e.status}
                    </Badge>
                    {e.destinos.map((d) => (
                      <LinkDestino key={d.rotulo} destino={d} />
                    ))}
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="titulo-entregaveis" className="space-y-4">
        <TituloSecao id="titulo-entregaveis" icone="lista">
          Entregáveis
        </TituloSecao>
        <p className="max-w-3xl text-slate-700">
          O edital pede uma página do projeto com estes campos. Todos os links precisam abrir sem login nem permissão até
          a divulgação do resultado.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ENTREGAVEIS.map((e) => (
            <li key={e.titulo} className="flex">
              <CardRecurso icone={e.icone} titulo={e.titulo} className="w-full">
                <p>{e.texto}</p>
                {e.destinos.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                    {e.destinos.map((d) => (
                      <LinkDestino key={d.rotulo} destino={d} />
                    ))}
                  </div>
                )}
              </CardRecurso>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-criterios" className="space-y-4">
        <TituloSecao id="titulo-criterios" icone="grafico">
          Como seremos avaliados
        </TituloSecao>
        <p className="max-w-3xl text-slate-700">
          A banca dá de 0 a 20 pontos em cada um dos cinco critérios, somando até 100. Em caso de empate, vale a ordem
          abaixo, começando por Impacto.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CRITERIOS.map((c) => (
            <li key={c.titulo} className="flex">
              <CardRecurso
                icone={c.icone}
                tom={c.minimo ? "acento" : "marca"}
                className="w-full"
                titulo={
                  <span className="flex flex-wrap items-center gap-2">
                    {c.titulo}
                    {c.minimo && <Badge className="bg-acento-50 text-acento-700">Mínimo de 12</Badge>}
                  </span>
                }
              >
                <p>{c.texto}</p>
              </CardRecurso>
            </li>
          ))}
        </ul>
        <Card className="flex items-start gap-3 border-acento-100 bg-acento-50">
          <Icone nome="alerta" className="mt-0.5 h-5 w-5 text-acento-700" />
          <p className="text-sm text-slate-700">
            <span className="font-semibold text-slate-900">Nota mínima: </span>
            uma solução com média abaixo de 12 pontos em Validação ou em Relevância não é classificada. Por isso a demo
            mostra a avaliação com numerador e denominador, e a lista acima liga cada item do enunciado a uma tela.
          </p>
        </Card>
      </section>

      <section aria-labelledby="titulo-diferenciais" className="space-y-4">
        <TituloSecao id="titulo-diferenciais" icone="estrela">
          Diferenciais
        </TituloSecao>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DIFERENCIAIS.map((d) => (
            <li key={d.titulo} className="flex">
              <CardRecurso icone={d.icone} tom="acento" titulo={d.titulo} className="w-full">
                <p>{d.texto}</p>
              </CardRecurso>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-humano" className="space-y-4">
        <TituloSecao id="titulo-humano" icone="pessoas">
          Uma pessoa no circuito
        </TituloSecao>
        <Card className="flex flex-col gap-4 border-marca-200 bg-marca-50 sm:flex-row sm:items-start">
          <IconeTom nome="engrenagem" tom="marca" />
          <div className="space-y-3">
            <blockquote className="border-l-4 border-marca-400 pl-4 text-lg font-medium text-slate-900">
              A IA sempre faz alguma coisa e tenta agradar, mesmo quando vai na direção errada. Por isso o trabalho
              acontece em ciclos pequenos: gerar, validar, testar.
            </blockquote>
            <p className="text-sm text-slate-600">
              Nossas palavras para a ideia que o jurado Joe Yoder apresentou na cerimônia de abertura (human in the loop).
            </p>
            <p className="text-sm leading-relaxed text-slate-700">
              É assim que o produto funciona: o modelo gera a resposta, o código valida as citações e, na dúvida, a Lina
              chama uma pessoa. A avaliação automatizada e os testes do repositório são a parte de testar, e o código
              gerado com ajuda de IA passou por revisão do time.
            </p>
          </div>
        </Card>
      </section>

      <section aria-labelledby="titulo-time" className="space-y-4">
        <TituloSecao id="titulo-time" icone="pessoas">
          Time
        </TituloSecao>
        <p className="text-slate-700">
          <span className="font-semibold text-slate-900">THJK Team</span>, quatro integrantes.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TIME.map((nome) => (
            <li key={nome}>
              <Card className="flex h-full items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-marca-600 text-base font-bold text-white"
                >
                  {iniciais(nome)}
                </span>
                <p className="font-semibold text-slate-900">{nome}</p>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-datas" className="space-y-4">
        <TituloSecao id="titulo-datas" icone="calendario">
          Datas
        </TituloSecao>
        <div className="grid gap-4 sm:grid-cols-2">
          <CardNumero
            icone="relogio"
            tom="acento"
            valor={<time dateTime="2026-12-04T23:59-03:00">04/12/2026</time>}
            rotulo="Prazo de entrega"
            detalhe="Até 23h59, horário de Brasília."
          />
          <CardNumero
            icone="trofeu"
            tom="marca"
            valor={<time dateTime="2026-12-07">07/12/2026</time>}
            rotulo="Cerimônia de premiação"
            detalhe="O resultado é anunciado na cerimônia."
          />
        </div>
      </section>
    </div>
  );
}
