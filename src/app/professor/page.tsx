import { eq, inArray } from "drizzle-orm";
import { Activity, BookOpen, Clock, Users } from "lucide-react";
import { Numero, Titulo, Vazio } from "@/components/ui";
import { db } from "@/db";
import { escolas, turmas } from "@/db/schema";
import { exigirUsuario } from "@/lib/auth";
import { uuidValido } from "@/lib/constantes-saeb";
import { pct } from "@/lib/consultas";
import { resumoTurmasProfessor } from "@/lib/consultas-professor";
import { idsTurmasDoProfessor } from "@/lib/permissoes";
import { ListaTurmasProfessor, type TurmaResumoItem } from "./ListaTurmasProfessor";

export const metadata = { title: "Minhas turmas" };

export default async function PaginaProfessor({
  searchParams,
}: {
  searchParams: Promise<{ redeId?: string }>;
}) {
  const sp = await searchParams;
  const u = await exigirUsuario("PROFESSOR", "GESTOR", "ADMIN");

  let listaTurmas: { id: string; nome: string; etapa: "EF_5_ANO" | "EF_9_ANO"; anoLetivo: number; escolaNome: string }[] = [];

  if (u.papel === "PROFESSOR") {
    const ids = await idsTurmasDoProfessor(u.id);
    if (ids.length) {
      listaTurmas = await db
        .select({ id: turmas.id, nome: turmas.nome, etapa: turmas.etapa, anoLetivo: turmas.anoLetivo, escolaNome: escolas.nome })
        .from(turmas)
        .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
        .where(inArray(turmas.id, ids))
        .orderBy(escolas.nome, turmas.nome);
    }
  } else if (u.papel === "GESTOR") {
    // Fail-closed: gestor sem redeId nunca visualiza turmas de outros municípios
    if (u.redeId) {
      listaTurmas = await db
        .select({ id: turmas.id, nome: turmas.nome, etapa: turmas.etapa, anoLetivo: turmas.anoLetivo, escolaNome: escolas.nome })
        .from(turmas)
        .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
        .where(eq(escolas.redeId, u.redeId))
        .orderBy(escolas.nome, turmas.nome);
    }
  } else if (u.papel === "ADMIN") {
    const redeFiltro = sp.redeId && uuidValido(sp.redeId) ? sp.redeId : u.redeId;
    listaTurmas = await db
      .select({ id: turmas.id, nome: turmas.nome, etapa: turmas.etapa, anoLetivo: turmas.anoLetivo, escolaNome: escolas.nome })
      .from(turmas)
      .innerJoin(escolas, eq(escolas.id, turmas.escolaId))
      .where(redeFiltro ? eq(escolas.redeId, redeFiltro) : undefined)
      .orderBy(escolas.nome, turmas.nome);
  }

  const resumos = await resumoTurmasProfessor(listaTurmas);

  const itens: TurmaResumoItem[] = listaTurmas.map((t) => {
    const r = resumos.get(t.id);
    return {
      ...t,
      qtdAlunos: r?.qtdAlunos ?? 0,
      ativos7d: r?.ativos7d ?? 0,
      inativos7d: r?.inativos7d ?? 0,
      totalRespostas: r?.totalRespostas ?? 0,
      acertos: r?.acertos ?? 0,
      pctAcerto: pct(r?.acertos ?? 0, r?.totalRespostas ?? 0),
      errosPendentes: r?.errosPendentes ?? 0,
      prioridade: r?.prioridade ?? null,
    };
  });

  const totalAlunos = itens.reduce((acc, t) => acc + t.qtdAlunos, 0);
  const totalAtivos7d = itens.reduce((acc, t) => acc + t.ativos7d, 0);
  const totalInativos7d = itens.reduce((acc, t) => acc + t.inativos7d, 0);
  const totalErrosPendentes = itens.reduce((acc, t) => acc + t.errosPendentes, 0);
  const primeiroNome = u.nome.trim().split(/\s+/).slice(0, 2).join(" ");

  return (
    <div className="space-y-6">
      <Titulo
        sub="Acompanhe engajamento semanal, identifique descritores prioritários para a próxima aula e gerencie os acessos dos alunos."
      >
        <span className="text-balance">
          {u.papel === "PROFESSOR" ? `Turmas de ${primeiroNome}` : "Turmas da rede"}
        </span>
      </Titulo>

      {itens.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
          <Numero
            rotulo="Alunos ativos"
            valor={totalAlunos}
            dica={`${itens.length} ${itens.length === 1 ? "turma vinculada" : "turmas vinculadas"}`}
            icone={<Users className="h-4 w-4" aria-hidden="true" />}
            destaque="bg-teal-50 text-teal-700"
          />
          <Numero
            rotulo="Praticaram (7 dias)"
            valor={`${totalAtivos7d}/${totalAlunos}`}
            dica={`${pct(totalAtivos7d, totalAlunos)}% de engajamento semanal`}
            icone={<Activity className="h-4 w-4" aria-hidden="true" />}
            destaque="bg-emerald-50 text-emerald-700"
          />
          <Numero
            rotulo="Sem acesso há 7+ dias"
            valor={totalInativos7d}
            dica={totalInativos7d > 0 ? "Vale lembrar em sala ou no grupo" : "Todos acessaram na última semana"}
            icone={<Clock className="h-4 w-4" aria-hidden="true" />}
            destaque={totalInativos7d > 0 ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-600"}
          />
          <Numero
            rotulo="Erros em revisão"
            valor={totalErrosPendentes}
            dica="Itens ativos no caderno de erros dos alunos"
            icone={<BookOpen className="h-4 w-4" aria-hidden="true" />}
            destaque="bg-amber-50 text-amber-700"
          />
        </div>
      )}

      {itens.length === 0 ? (
        <Vazio>
          Você ainda não está vinculado a nenhuma turma. Peça ao gestor da secretaria para vincular suas turmas em{" "}
          <strong>Escolas e equipe</strong>.
        </Vazio>
      ) : (
        <ListaTurmasProfessor turmas={itens} />
      )}
    </div>
  );
}
