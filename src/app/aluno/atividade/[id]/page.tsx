import { notFound, redirect } from "next/navigation";
import { IlustracaoQuestao } from "@/components/IlustracaoQuestao";
import { Markdown } from "@/components/Markdown";
import { cx, ROTULO_DISCIPLINA } from "@/components/ui";
import { exigirAluno } from "@/lib/aluno";
import { imagemSegura, uuidValido } from "@/lib/constantes-saeb";
import { linguagemAluno } from "@/lib/engajamento";
import { estadoAtividade } from "@/lib/estudo";
import { Questao } from "./Questao";

export const metadata = { title: "Questão" };

export default async function PaginaAtividade({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { usuario } = await exigirAluno();
  if (!uuidValido(id)) notFound();

  const estado = await estadoAtividade(usuario.id, id);
  if (!estado) notFound();
  if (estado.fim) redirect(`/aluno/atividade/${id}/resultado`);

  const { atividade: a, item } = estado;
  if (a.tipo === "ESTUDO" && a.habilidadeId) redirect(`/aluno/estudar/${a.habilidadeId}`);

  const imgUrl = imagemSegura(item.suporteImagemUrl);
  const textos = linguagemAluno(a.etapa);
  const tituloAtividade =
    a.tipo === "SIMULADO"
      ? `Simulado SAEB · ${ROTULO_DISCIPLINA[a.disciplina]}`
      : a.tipo === "MINI_SIMULADO"
        ? "Mini Simulado de Retenção"
        : a.tipo === "REVISAO_ERROS"
          ? "Revisão · Caderno de Erros"
          : `Prática · ${ROTULO_DISCIPLINA[a.disciplina]}`;

  const classeTema =
    a.tipo === "MINI_SIMULADO" || a.tipo === "REVISAO_ERROS"
      ? "promover-misto"
      : a.disciplina === "MATEMATICA"
        ? "promover-mat"
        : "promover-lp";

  return (
    <div
      className={cx(
        classeTema,
        "promover-canvas -mx-3.5 -mt-5 min-h-[calc(100dvh-56px)] px-3.5 pb-10 pt-5 sm:mx-0 sm:mt-0 sm:rounded-3xl sm:border-2 sm:border-slate-900 sm:px-6 sm:py-6",
      )}
    >
      <div className="mx-auto max-w-[660px]">
        <Questao
          key={item.id}
          atividadeId={id}
          tipo={a.tipo}
          etapa={a.etapa}
          disciplina={a.disciplina}
          titulo={tituloAtividade}
          ordem={estado.ordem}
          total={estado.total}
          nivelDificuldade={item.nivelDificuldade}
          passos={estado.passos}
          prazo={estado.prazo}
          itemId={item.id}
          alternativas={item.alternativas}
          acertoTitulo={textos.acertoTitulo}
          erroTitulo={textos.erroTitulo}
          suporte={
            <>
              {(item.suporteMarkdown || imgUrl || item.ilustracaoSpec) && (
                <div className="rounded-xl border-2 border-slate-200 bg-slate-50/90 p-4 sm:p-5">
                  {item.tipoSuporte && (
                    <div className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      {item.tipoSuporte}
                    </div>
                  )}
                  {item.suporteMarkdown && <Markdown>{item.suporteMarkdown}</Markdown>}
                  {item.ilustracaoSpec && <IlustracaoQuestao spec={item.ilustracaoSpec} />}
                  {imgUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imgUrl} alt="Imagem de apoio da questão" loading="lazy" className="my-3 max-w-full rounded-xl" />
                  )}
                  {item.suporteFonte && <p className="mt-3 text-xs italic text-slate-500">Fonte: {item.suporteFonte}</p>}
                </div>
              )}
              <div className="mt-4 text-[1.06em] font-extrabold text-slate-900">
                <Markdown>{item.comando}</Markdown>
              </div>
            </>
          }
        />
      </div>
    </div>
  );
}
