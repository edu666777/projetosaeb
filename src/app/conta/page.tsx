import { Shell } from "@/components/Shell";
import { BotaoLink, Cartao, Titulo } from "@/components/ui";
import { exigirUsuario, rotaInicial } from "@/lib/auth";
import { FormAlterarSenha } from "./FormAlterarSenha";

export const metadata = { title: "Minha conta" };

const ROTULO_PAPEL = {
  ADMIN: "Administrador",
  GESTOR: "Gestor da Secretaria",
  PROFESSOR: "Professor(a)",
  ALUNO: "Aluno(a)",
} as const;

export default async function PaginaConta() {
  const u = await exigirUsuario("PROFESSOR", "GESTOR", "ADMIN");
  return (
    <Shell usuario={u}>
      <div className="mx-auto max-w-xl space-y-6">
        <Titulo
          sub="Gerencie sua senha de acesso à plataforma."
          acao={
            <BotaoLink href={rotaInicial(u.papel)} variante="secundario">
              ← Voltar
            </BotaoLink>
          }
        >
          Minha conta
        </Titulo>

        <Cartao className="space-y-1 text-sm">
          <div>
            <span className="text-slate-500">Nome:</span> <strong className="text-slate-900">{u.nome}</strong>
          </div>
          <div>
            <span className="text-slate-500">Login:</span> <code className="font-mono text-slate-800">{u.login}</code>
          </div>
          <div>
            <span className="text-slate-500">Perfil:</span> <span>{ROTULO_PAPEL[u.papel]}</span>
          </div>
        </Cartao>

        <Cartao>
          <h2 className="mb-4 text-base font-bold text-slate-900">Alterar senha</h2>
          <FormAlterarSenha />
        </Cartao>
      </div>
    </Shell>
  );
}
