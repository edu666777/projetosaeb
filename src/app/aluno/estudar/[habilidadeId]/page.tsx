import { notFound } from "next/navigation";
import { DesenhoDidatico } from "@/components/DesenhoDidatico";
import { IlustracaoQuestao } from "@/components/IlustracaoQuestao";
import { Markdown } from "@/components/Markdown";
import { ROTULO_DISCIPLINA, ROTULO_ETAPA } from "@/components/ui";
import { exigirAluno } from "@/lib/aluno";
import { carregarOuCriarAtividadeEstudo } from "@/lib/caderno";
import { imagemSegura, uuidValido } from "@/lib/constantes-saeb";
import { montarMicroAula } from "@/lib/microaula";
import { CadernoEstudo, type QuestaoEstudo, type SecaoTeoriaRender } from "./CadernoEstudo";

export const metadata = { title: "Estudo do Conteúdo" };

export default async function PaginaEstudarHabilidade({
  params,
  searchParams,
}: {
  params: Promise<{ habilidadeId: string }>;
  searchParams: Promise<{ origem?: string; modo?: string }>;
}) {
  const { habilidadeId } = await params;
  const { origem, modo } = await searchParams;
  const { usuario, etapa } = await exigirAluno();

  if (!uuidValido(habilidadeId)) notFound();

  const dados = await carregarOuCriarAtividadeEstudo(usuario.id, etapa, habilidadeId);
  if (!dados) notFound();

  const { habilidade: h, estudo, fixacao, propostos } = dados;
  const aula = montarMicroAula({
    codigo: h.codigo,
    etapa: h.etapa,
    disciplina: h.disciplina,
    eixo: h.eixo,
    descricao: h.descricao,
    oQueCai: h.oQueCai,
    oQueNaoCai: h.oQueNaoCai,
    errosTipicos: h.errosTipicos,
    estrategiaDidatica: h.estrategiaDidatica,
  });

  const voltarHref = origem === "biblioteca" ? `/aluno/biblioteca?d=${h.disciplina}` : "/aluno";

  const secoesRender: SecaoTeoriaRender[] = aula.secoes.map((sec) => ({
    numero: sec.numero,
    badge: sec.badge,
    titulo: sec.titulo,
    resumo: sec.resumo,
    lista: sec.lista,
    formulaPalavras: sec.formulaPalavras,
    desenhoNode: sec.desenho ? <DesenhoDidatico tipo={sec.desenho} /> : null,
    tabela: sec.tabela,
    exemploNode: sec.exemploMarkdown ? <Markdown>{sec.exemploMarkdown}</Markdown> : null,
    dica: sec.dica,
    cuidados: sec.cuidados,
    textoBusca: sec.textoBusca,
  }));

  const mapearQuestoes = (lista: typeof fixacao.questoes): QuestaoEstudo[] =>
    lista.map((q) => {
      const imgUrl = imagemSegura(q.suporteImagemUrl);
      const temSuporte = Boolean(q.suporteMarkdown || imgUrl || q.ilustracaoSpec);
      return {
        ordem: q.ordem,
        itemId: q.itemId,
        nivelDificuldade: q.nivelDificuldade,
        temSuporte,
        tipoSuporte: q.tipoSuporte,
        suporteNode: temSuporte ? (
          <>
            {q.suporteMarkdown && <Markdown>{q.suporteMarkdown}</Markdown>}
            {q.ilustracaoSpec && <IlustracaoQuestao spec={q.ilustracaoSpec} />}
            {imgUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imgUrl} alt="Imagem de apoio da questão" loading="lazy" className="my-3 max-w-full rounded-xl" />
            )}
            {q.suporteFonte && <p className="mt-3 text-xs italic text-slate-500">Fonte: {q.suporteFonte}</p>}
          </>
        ) : null,
        comandoNode: <Markdown>{q.comando}</Markdown>,
        comandoTextoCurto: q.comando.replace(/[*_`#]/g, "").slice(0, 140),
        alternativas: q.alternativas.map((a) => ({
          id: a.id,
          letra: a.letra,
          textoCurto: a.texto,
          textoNode: <Markdown>{a.texto}</Markdown>,
        })),
        respostaInicial: q.respostaInicial,
      };
    });

  const modoForcado =
    modo === "fixacao"
      ? "fixacao"
      : modo === "propostos" || modo === "pratica"
        ? "propostos"
        : null;

  return (
    <CadernoEstudo
      key={`${fixacao.atividadeId ?? "sem-fix"}-${propostos.atividadeId ?? "sem-pro"}-${h.id}`}
      habilidadeId={h.id}
      fixacaoAtividadeId={fixacao.atividadeId}
      propostosAtividadeId={propostos.atividadeId}
      disciplina={h.disciplina}
      disciplinaRotulo={ROTULO_DISCIPLINA[h.disciplina]}
      etapaRotulo={ROTULO_ETAPA[h.etapa]}
      codigo={aula.codigo}
      tituloCurto={aula.tituloCurto}
      eixo={h.eixo}
      voltarHref={voltarHref}
      modoForcado={modoForcado}
      teoriaLidaInicial={Boolean(estudo?.teoriaLidaEm)}
      concluidaInicial={Boolean(estudo?.concluidaEm)}
      secoes={secoesRender}
      questoesFixacao={mapearQuestoes(fixacao.questoes)}
      questoesPropostos={mapearQuestoes(propostos.questoes)}
    />
  );
}
