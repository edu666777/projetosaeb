import { BarChart3, GraduationCap, ShieldCheck, Sparkles, Users } from "lucide-react";
import { redirect } from "next/navigation";
import { rotaInicial, usuarioAtual } from "@/lib/auth";
import { FormLogin } from "./FormLogin";

export const metadata = { title: "Entrar" };

const PILARES = [
  {
    icone: Sparkles,
    titulo: "Para estudantes (5º e 9º ano)",
    texto: "Aulas guiadas, caderno de erros com revisão espaçada, biblioteca com confere e simulados SAEB.",
  },
  {
    icone: Users,
    titulo: "Para professores",
    texto: "Foco sugerido para a próxima aula, mapa por descritor, diagnóstico individual e cartões de acesso.",
  },
  {
    icone: BarChart3,
    titulo: "Para secretarias municipais",
    texto: "Painel consolidado de proficiência estimada, engajamento por escola e relatórios prontos em CSV.",
  },
];

export default async function PaginaLogin() {
  const u = await usuarioAtual();
  if (u) redirect(rotaInicial(u.papel));

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Painel institucional (desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-marca-700 via-marca-600 to-slate-900 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cyan-300/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">Rumo ao SAEB</span>
        </div>

        <div className="relative space-y-8">
          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-balance">
              Preparação inteligente para o SAEB na rede municipal.
            </h1>
            <p className="max-w-md text-base text-cyan-50/90">
              Conectamos estudo guiado para os alunos com diagnóstico pedagógico em tempo real para professores e gestores.
            </p>
          </div>

          <ul className="space-y-4">
            {PILARES.map(({ icone: Icone, titulo, texto }) => (
              <li key={titulo} className="flex items-start gap-3.5 rounded-2xl bg-white/10 p-4 backdrop-blur-xs">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-cyan-100">
                  <Icone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-bold">{titulo}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-cyan-50/85">{texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative text-xs text-cyan-100/80">
          Alinhado à matriz SAEB e BNCC · Língua Portuguesa e Matemática
        </div>
      </aside>

      {/* Área de acesso */}
      <div className="relative flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center lg:text-left">
            <div className="mb-4 inline-flex items-center gap-2.5 lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-marca-600 to-marca-700 text-white shadow-xs">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-2xl font-extrabold tracking-tight text-slate-900">Rumo ao SAEB</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Entrar na plataforma</h2>
            <p className="mt-1 text-sm text-slate-500">Selecione seu perfil para ver a dica de acesso e entre com sua conta.</p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-7">
            <FormLogin />
          </div>

          <p className="flex items-start gap-2 rounded-2xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-500">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
            <span>
              Ambiente educacional exclusivo da rede municipal de ensino, em conformidade com a LGPD (Art. 14). Nenhum dado
              de estudantes é utilizado para publicidade ou compartilhado com terceiros.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
