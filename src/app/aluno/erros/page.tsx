import { ArrowRight, CheckCircle2, Clock, NotebookPen, RotateCcw } from "lucide-react";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { IlustracaoQuestao } from "@/components/IlustracaoQuestao";
import { Markdown } from "@/components/Markdown";
import { Aviso } from "@/components/ui";
import { exigirAluno } from "@/lib/aluno";
import { type AbaCadernoErros, carregarCadernoErrosPaginado } from "@/lib/caderno";
import { imagemSegura } from "@/lib/constantes-saeb";
import { resolverMensagemErroAluno } from "@/lib/erros-estudo";
import { acaoIniciarRevisaoErros } from "../actions";
import { type ErroRenderizavel, ListaErros } from "./ListaErros";

export const metadata = { title: "Caderno de Erros" };

function parseAba(valor?: string): AbaCadernoErros | undefined {
  if (valor === "hoje" || valor === "agendados" || valor === "superados") return valor;
  return undefined;
}

export default async function PaginaCadernoErros({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; aba?: string; pagina?: string }>;
}) {
  const sp = await searchParams;
  const erro = resolverMensagemErroAluno(sp.erro);
  const abaParam = parseAba(sp.aba);
  const paginaNum = Number.parseInt(sp.pagina ?? "1", 10);
  const paginaParam = Number.isFinite(paginaNum) && paginaNum > 0 ? paginaNum : 1;

  const { usuario, etapa } = await exigirAluno();
  const { aba, pagina, totalPaginas, contagens, itens } = await carregarCadernoErrosPaginado(usuario.id, etapa, {
    aba: abaParam,
    pagina: paginaParam,
  });

  const listaRender: ErroRenderizavel[] = itens.map((e) => {
    const imgUrl = imagemSegura(e.suporteImagemUrl);
    const temSuporte = Boolean(e.suporteMarkdown || imgUrl || e.ilustracaoSpec);
    return {
      itemId: e.itemId,
      habilidadeId: e.habilidadeId,
      habCodigo: e.habCodigo,
      habTitulo: e.habTitulo,
      disciplina: e.disciplina,
      caixaRevisao: e.caixaRevisao,
      errosTotal: e.errosTotal,
      acertosSeguidos: e.acertosSeguidos,
      prazoTexto: e.prazoTexto,
      vencida: e.vencida,
      superado: Boolean(e.superadoEm),
      letraMarcada: e.letraMarcada,
      letraCorreta: e.letraCorreta,
      diagnosticoErro: e.diagnosticoErro,
      comandoNode: <Markdown>{e.comando}</Markdown>,
      suporteNode: temSuporte ? (
        <div className="space-y-2.5">
          {e.suporteMarkdown && <Markdown>{e.suporteMarkdown}</Markdown>}
          {e.ilustracaoSpec && <IlustracaoQuestao spec={e.ilustracaoSpec} />}
          {imgUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imgUrl}
              alt="Imagem de apoio da questão"
              className="mx-auto max-h-64 rounded-lg border border-slate-200 bg-white object-contain"
            />
          )}
          {e.suporteFonte && <p className="text-[11px] font-medium text-slate-500">Fonte: {e.suporteFonte}</p>}
        </div>
      ) : null,
      textoMarcadoNode: e.textoMarcado ? <Markdown>{e.textoMarcado}</Markdown> : null,
      textoCorretoNode: e.textoCorreto ? <Markdown>{e.textoCorreto}</Markdown> : null,
      resolucaoNode: e.resolucao ? <Markdown>{e.resolucao}</Markdown> : null,
    };
  });

  const totalAtivos = contagens.paraHoje + contagens.agendados;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-1.5 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-[#155E75] px-3.5 py-1 text-xs font-black uppercase tracking-wide text-white shadow-[3px_3px_0px_#C2410C]">
          <span>Revisão Espaçada</span>
          <span aria-hidden="true">·</span>
          <span>1d → 3d → 7d</span>
        </div>
        <h1 className="pt-1 text-2xl font-black uppercase tracking-tight text-slate-900 sm:text-3xl">
          Caderno de Erros
        </h1>
        <p className="text-sm font-semibold text-slate-600">
          Toda questão errada entra aqui automaticamente até você acertar nas 3 revisões e superar de vez!
        </p>
      </header>

      {erro && (
        <div role="alert">
          <Aviso tipo="erro">{erro}</Aviso>
        </div>
      )}

      {/* Resumo + CTA de revisão focada */}
      <section className="promover-card-borda space-y-4 p-5 sm:p-6">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="rounded-2xl border-2 border-slate-900 bg-[#FFE4E6] p-3.5 text-center shadow-[3px_3px_0px_#BE123C] sm:p-4">
            <div className="text-2xl font-black tabular-nums text-[#BE123C] sm:text-3xl">{contagens.paraHoje}</div>
            <div className="mt-0.5 text-[11px] font-extrabold uppercase text-[#881337]">Para hoje</div>
          </div>
          <div className="rounded-2xl border-2 border-slate-900 bg-[#FEF3C7] p-3.5 text-center shadow-[3px_3px_0px_#B45309] sm:p-4">
            <div className="text-2xl font-black tabular-nums text-[#B45309] sm:text-3xl">{contagens.agendados}</div>
            <div className="mt-0.5 text-[11px] font-extrabold uppercase text-[#78350F]">Agendados</div>
          </div>
          <div className="rounded-2xl border-2 border-slate-900 bg-[#D1FAE5] p-3.5 text-center shadow-[3px_3px_0px_#059669] sm:p-4">
            <div className="text-2xl font-black tabular-nums text-[#059669] sm:text-3xl">{contagens.superados}</div>
            <div className="mt-0.5 text-[11px] font-extrabold uppercase text-[#065F46]">Superados ✓</div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t-2 border-dashed border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-xs font-semibold text-slate-700">
            {contagens.paraHoje > 0 ? (
              <>
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
                <span>
                  Você tem <strong>{contagens.paraHoje}</strong>{" "}
                  {contagens.paraHoje === 1 ? "questão pronta" : "questões prontas"} para revisar hoje. Acertar avança o
                  erro na curva espaçada!
                </span>
              </>
            ) : totalAtivos > 0 ? (
              <>
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                <span>
                  Revisões de hoje em dia! Você ainda pode adiantar seus {contagens.agendados} erros agendados se quiser
                  praticar agora.
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                <span>Nenhum erro pendente no momento. Continue estudando na aba Hoje ou na Biblioteca!</span>
              </>
            )}
          </div>

          {totalAtivos > 0 && (
            <form action={acaoIniciarRevisaoErros} className="shrink-0">
              <BotaoSubmit
                variante="primario"
                carregando="Preparando revisão..."
                className={
                  contagens.paraHoje > 0
                    ? "min-h-[46px] w-full rounded-xl border-2 border-slate-900 bg-[#BE123C] px-5 text-xs font-extrabold uppercase text-white shadow-[4px_4px_0px_#0f172a] hover:bg-[#9F1239] sm:w-auto"
                    : "promover-btn-acao min-h-[46px] w-full px-5 text-xs uppercase sm:w-auto"
                }
              >
                {contagens.paraHoje > 0 ? (
                  <>
                    <NotebookPen className="h-4 w-4" />
                    Revisar erros de hoje
                    <ArrowRight className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-4 w-4" />
                    Adiantar revisão ({Math.min(5, contagens.agendados)}q)
                  </>
                )}
              </BotaoSubmit>
            </form>
          )}
        </div>
      </section>

      <ListaErros
        aba={aba}
        pagina={pagina}
        totalPaginas={totalPaginas}
        contagens={contagens}
        itens={listaRender}
      />
    </div>
  );
}
