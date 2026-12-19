import { ArrowRight, CalendarCheck2, NotebookPen, RotateCcw, Sparkles, Trophy } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { acaoIniciarMiniSimulado, acaoIniciarSimulado, acaoIniciarTreino } from "@/app/aluno/actions";
import { BotaoSubmit } from "@/components/BotaoSubmit";
import { Markdown } from "@/components/Markdown";
import { Aviso, ReguaSaeb, ROTULO_DISCIPLINA, ROTULO_ETAPA, SeloPadrao } from "@/components/ui";
import type { TipoAtividade } from "@/db/schema";
import { exigirAluno } from "@/lib/aluno";
import { uuidValido } from "@/lib/constantes-saeb";
import { pct } from "@/lib/consultas";
import { linguagemAluno } from "@/lib/engajamento";
import { resultadoAtividade } from "@/lib/estudo";
import { ListaRevisao } from "./ListaRevisao";

export const metadata = { title: "Relatório Final" };

const ROTULO_CONCLUIDO: Record<TipoAtividade, string> = {
  ESTUDO: "Estudo concluído",
  MINI_SIMULADO: "Mini Simulado de Retenção",
  REVISAO_ERROS: "Revisão do Caderno de Erros",
  SIMULADO: "Simulado SAEB",
  TREINO: "Prática",
};

export default async function PaginaResultado({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { usuario } = await exigirAluno();
  if (!uuidValido(id)) notFound();

  const res = await resultadoAtividade(usuario.id, id);
  if (!res) notFound();
  if (res.atividade.status === "EM_ANDAMENTO") redirect(`/aluno/atividade/${id}`);

  const { atividade, nivel, questoes } = res;
  const total = questoes.length || atividade.totalItens;
  const errosSalvos = questoes.filter((q) => q.correta === false).length;
  const perc = pct(atividade.acertos, total);
  const textos = linguagemAluno(atividade.etapa);

  const mensagem = perc >= 80 ? textos.resultadoExcelente : perc >= 55 ? textos.resultadoBom : textos.resultadoIncentivo;
  const estrelas = perc >= 80 ? "⭐⭐⭐⭐⭐" : perc >= 60 ? "⭐⭐⭐" : "⭐";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Relatório Final estilo Promover 5.0 */}
      <section className="promover-card-borda space-y-5 p-6 text-center sm:p-7">
        <div className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-[#155E75] px-3.5 py-1 text-xs font-black uppercase tracking-wide text-white shadow-[3px_3px_0px_#C2410C]">
          <Trophy className="h-3.5 w-3.5 text-[#FEF08A]" />
          {ROTULO_CONCLUIDO[atividade.tipo]}
          {atividade.tipo !== "MINI_SIMULADO" && atividade.tipo !== "REVISAO_ERROS"
            ? ` · ${ROTULO_DISCIPLINA[atividade.disciplina]}`
            : ""}{" "}
          · {ROTULO_ETAPA[atividade.etapa]}
        </div>

        <h1 className="text-xl font-black uppercase tracking-tight text-slate-900 sm:text-2xl">Relatório Final</h1>

        <div className="text-4xl tracking-widest" aria-label={`Desempenho ${perc}%`}>
          {estrelas}
        </div>

        <div
          className="text-6xl font-black leading-none tabular-nums"
          style={{ color: "#155E75", textShadow: "3px 3px 0px #C2410C" }}
        >
          {perc}%
        </div>

        <p className="text-base font-bold text-slate-600">
          Você acertou {atividade.acertos} de {total} {total === 1 ? "questão" : "questões"}. {mensagem}
        </p>

        {/* Aviso do Caderno de Erros */}
        {errosSalvos > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-slate-900 bg-[#FEF3C7] px-4 py-3 text-left text-xs font-bold text-[#78350F] shadow-[2px_2px_0px_#0f172a]">
            <div className="flex items-center gap-2">
              <NotebookPen className="h-4 w-4 shrink-0 text-[#C2410C]" />
              <span>
                <strong>
                  {errosSalvos} {errosSalvos === 1 ? "questão errada foi salva" : "questões erradas foram salvas"}
                </strong>{" "}
                no seu Caderno de Erros com revisão espaçada (1d → 3d → 7d).
              </span>
            </div>
            <Link href="/aluno/erros" className="font-black text-[#155E75] underline">
              Ver Caderno de Erros →
            </Link>
          </div>
        )}

        {/* Botões de ação */}
        <div className="flex flex-wrap justify-center gap-2.5 pt-1">
          <Link
            href="/aluno"
            className="promover-btn-acao inline-flex min-h-[46px] items-center gap-2 px-5 py-2.5 text-xs uppercase"
          >
            <CalendarCheck2 className="h-4 w-4" />
            Voltar para Hoje
            <ArrowRight className="h-4 w-4" />
          </Link>

          {atividade.tipo === "MINI_SIMULADO" ? (
            <form action={acaoIniciarMiniSimulado}>
              <BotaoSubmit variante="secundario" carregando="Montando..." className="promover-btn-sec min-h-[46px] px-4 text-xs uppercase">
                <Sparkles className="h-4 w-4 text-[#7C3AED]" />
                Outro Mini Simulado
              </BotaoSubmit>
            </form>
          ) : atividade.tipo === "REVISAO_ERROS" ? (
            <Link href="/aluno/erros" className="promover-btn-sec inline-flex min-h-[46px] items-center gap-2 px-4 text-xs uppercase">
              <NotebookPen className="h-4 w-4 text-[#BE123C]" />
              Caderno de Erros
            </Link>
          ) : atividade.tipo === "ESTUDO" && atividade.habilidadeId ? (
            <Link
              href={`/aluno/estudar/${atividade.habilidadeId}`}
              className="promover-btn-sec inline-flex min-h-[46px] items-center gap-2 px-4 text-xs uppercase"
            >
              <RotateCcw className="h-4 w-4" />
              Voltar para a Aula
            </Link>
          ) : (
            <form action={atividade.tipo === "SIMULADO" ? acaoIniciarSimulado : acaoIniciarTreino}>
              <input type="hidden" name="disciplina" value={atividade.disciplina} />
              {atividade.habilidadeId && <input type="hidden" name="habilidadeId" value={atividade.habilidadeId} />}
              <BotaoSubmit variante="secundario" carregando="Preparando..." className="promover-btn-sec min-h-[46px] px-4 text-xs uppercase">
                <RotateCcw className="h-4 w-4" />
                Fazer Outro
              </BotaoSubmit>
            </form>
          )}

          <Link href="/aluno/biblioteca" className="promover-btn-sec inline-flex min-h-[46px] items-center px-4 text-xs uppercase">
            Biblioteca
          </Link>
        </div>

        {atividade.proficienciaEstimada != null && (
          <div className="mt-4 border-t-2 border-dashed border-slate-200 pt-5 text-left">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Proficiência estimada nesta atividade
                </div>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="text-2xl font-black tabular-nums text-slate-900">
                    {Math.round(atividade.proficienciaEstimada)} pontos
                  </span>
                  {nivel && <span className="text-sm font-bold text-slate-500">· Nível {nivel.nivel}</span>}
                </div>
              </div>
              {nivel && <SeloPadrao padrao={nivel.padrao} />}
            </div>
            <ReguaSaeb etapa={atividade.etapa} disciplina={atividade.disciplina} nota={atividade.proficienciaEstimada} />
            {nivel && <p className="mt-2.5 text-xs font-medium text-slate-600">{nivel.descricao}</p>}
          </div>
        )}
      </section>

      {atividade.proficienciaEstimada != null && (
        <Aviso>
          A pontuação acima é uma <strong>estimativa pedagógica</strong> na escala do SAEB para orientar seus estudos e não
          substitui a nota oficial calculada pelo INEP.
        </Aviso>
      )}

      <ListaRevisao
        questoes={questoes.map((q) => ({
          ordem: q.ordem,
          itemId: q.itemId,
          habCodigo: q.habCodigo,
          habDescricao: q.habDescricao,
          correta: q.correta,
          letraMarcada: q.letraMarcada,
          letraCorreta: q.letraCorreta,
          diagnostico: q.diagnostico,
          resolucao: q.resolucao,
          comandoHtml: <Markdown>{q.comando}</Markdown>,
        }))}
      />
    </div>
  );
}
