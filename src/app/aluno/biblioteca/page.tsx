import { BookOpen, Calculator } from "lucide-react";
import Link from "next/link";
import { Aviso, cx, ROTULO_DISCIPLINA, ROTULO_ETAPA } from "@/components/ui";
import type { Disciplina } from "@/db/schema";
import { exigirAluno } from "@/lib/aluno";
import { carregarBibliotecaAluno } from "@/lib/caderno";
import { resolverMensagemErroAluno } from "@/lib/erros-estudo";
import { ListaBiblioteca } from "./ListaBiblioteca";

export const metadata = { title: "Biblioteca de Conteúdos" };

export default async function PaginaBiblioteca({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; d?: string }>;
}) {
  const sp = await searchParams;
  const erro = resolverMensagemErroAluno(sp.erro);
  const disc: Disciplina = sp.d === "LINGUA_PORTUGUESA" ? "LINGUA_PORTUGUESA" : "MATEMATICA";
  const { usuario, etapa } = await exigirAluno();

  const itens = await carregarBibliotecaAluno(usuario.id, etapa, disc);
  const classeTema = disc === "MATEMATICA" ? "promover-mat" : "promover-lp";

  return (
    <div
      className={cx(
        classeTema,
        "promover-canvas -mx-3.5 -mt-5 min-h-[calc(100dvh-56px)] px-3.5 pb-10 pt-5 sm:mx-0 sm:mt-0 sm:rounded-3xl sm:border-2 sm:border-slate-900 sm:px-6 sm:py-7",
      )}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Cabeçalho Promover 5.0 */}
        <header className="space-y-1.5 text-center sm:text-left">
          <div
            className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 px-3.5 py-1 text-xs font-black uppercase tracking-wide text-white shadow-[3px_3px_0px_var(--p-contrast)]"
            style={{ backgroundColor: "var(--p-dark)" }}
          >
            <span>{ROTULO_ETAPA[etapa]}</span>
            <span aria-hidden="true">·</span>
            <span>Matriz SAEB</span>
          </div>
          <h1 className="pt-1 text-2xl font-black uppercase tracking-tight text-slate-900 sm:text-3xl">
            Biblioteca de Conteúdos
          </h1>
          <p className="text-sm font-semibold" style={{ color: "var(--p-dark)" }}>
            Estude a teoria passo a passo, pratique e conquiste o Confere (✓) em cada tema.
          </p>
        </header>

        {erro && (
          <div role="alert">
            <Aviso tipo="erro">{erro}</Aviso>
          </div>
        )}

        {/* Seletor 2 abas estilo Promover 5.0 */}
        <div className="flex rounded-full border-2 border-slate-900 bg-white p-1 shadow-[3px_3px_0px_#0f172a] sm:inline-flex">
          {(
            [
              ["MATEMATICA", Calculator, "#155E75"],
              ["LINGUA_PORTUGUESA", BookOpen, "#4C1D95"],
            ] as const
          ).map(([d, Icone, corAtiva]) => {
            const ativa = d === disc;
            return (
              <Link
                key={d}
                href={`/aluno/biblioteca?d=${d}`}
                className={cx(
                  "flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-extrabold transition sm:flex-none",
                  ativa ? "text-white shadow-xs" : "text-slate-700 hover:bg-slate-50",
                )}
                style={ativa ? { backgroundColor: corAtiva } : undefined}
              >
                <Icone className="h-4 w-4" />
                {ROTULO_DISCIPLINA[d]}
              </Link>
            );
          })}
        </div>

        <ListaBiblioteca key={disc} disciplina={disc} itens={itens} />
      </div>
    </div>
  );
}
