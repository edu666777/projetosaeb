import { LogOut, School } from "lucide-react";
import { redirect } from "next/navigation";
import { sair } from "@/app/login/actions";
import { Cartao, classeBotao } from "@/components/ui";
import { rotaInicial, usuarioAtual } from "@/lib/auth";

export const metadata = { title: "Turma não vinculada" };

export default async function PaginaSemTurma() {
  const u = await usuarioAtual();
  if (!u) redirect("/login");
  if (u.papel !== "ALUNO" || u.turmaId) redirect(rotaInicial(u.papel));

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50 px-4">
      <Cartao className="max-w-md space-y-4 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <School className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-extrabold text-slate-900">Conta sem turma vinculada</h1>
        <p className="text-sm text-slate-600">
          Olá, <strong>{u.nome}</strong>. Sua conta ainda não está ligada a uma turma ativa. Peça ao seu professor ou à
          secretaria da escola para concluir o vínculo.
        </p>
        <form action={sair} className="pt-2">
          <button type="submit" className={classeBotao("primario", "w-full")}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sair desta conta
          </button>
        </form>
      </Cartao>
    </div>
  );
}
