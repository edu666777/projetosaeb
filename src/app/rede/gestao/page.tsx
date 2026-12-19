import { and, asc, eq, inArray } from "drizzle-orm";
import { BotaoLink, Titulo, Vazio } from "@/components/ui";
import { db } from "@/db";
import { escolas, professorTurmas, usuarios } from "@/db/schema";
import { exigirUsuario } from "@/lib/auth";
import { agruparPor } from "@/lib/constantes-saeb";
import { turmasDaRede } from "@/lib/permissoes";
import { resolverRede } from "@/lib/rede";
import { GestaoRede } from "./GestaoRede";

export const metadata = { title: "Escolas e equipe" };

export default async function PaginaGestaoRede({ searchParams }: { searchParams: Promise<{ redeId?: string }> }) {
  const sp = await searchParams;
  const u = await exigirUsuario("GESTOR", "ADMIN");
  const { rede } = await resolverRede(u, sp.redeId);

  if (!rede) {
    return (
      <>
        <Titulo>Escolas e equipe</Titulo>
        <Vazio>Nenhuma rede cadastrada.</Vazio>
      </>
    );
  }

  const [listaEscolas, listaTurmas, profs] = await Promise.all([
    db.select().from(escolas).where(eq(escolas.redeId, rede.id)).orderBy(asc(escolas.nome)),
    turmasDaRede(rede.id),
    db
      .select({ id: usuarios.id, nome: usuarios.nome, login: usuarios.login, ativo: usuarios.ativo })
      .from(usuarios)
      .where(and(eq(usuarios.redeId, rede.id), eq(usuarios.papel, "PROFESSOR")))
      .orderBy(asc(usuarios.nome)),
  ]);

  const profIds = profs.map((p) => p.id);
  const vinculos = profIds.length
    ? await db.select().from(professorTurmas).where(inArray(professorTurmas.professorId, profIds))
    : [];
  const porProf = agruparPor(vinculos, (v) => v.professorId);
  const anoPadrao = Number(
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric" }).format(new Date()),
  );

  return (
    <>
      <Titulo
        sub={`${rede.nome} · ${rede.municipio} - ${rede.uf}`}
        acao={
          <BotaoLink href={u.papel === "ADMIN" ? `/rede?redeId=${rede.id}` : "/rede"} variante="secundario">
            ← Painel da rede
          </BotaoLink>
        }
      >
        Escolas e equipe
      </Titulo>

      <GestaoRede
        redeId={rede.id}
        anoPadrao={anoPadrao}
        escolas={listaEscolas}
        turmas={listaTurmas}
        professores={profs.map((p) => ({ ...p, turmaIds: (porProf.get(p.id) ?? []).map((v) => v.turmaId) }))}
      />
    </>
  );
}
