"use client";

import {
  BarChart3,
  BookMarked,
  BookOpen,
  Building2,
  CalendarCheck2,
  GraduationCap,
  KeyRound,
  LogOut,
  Menu,
  NotebookPen,
  Trophy,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { sair } from "@/app/login/actions";
import type { Papel } from "@/db/schema";
import { cx } from "./ui";

export type IconeMenu = "home" | "biblioteca" | "erros" | "desempenho" | "turmas" | "painel" | "escolas";
export type ItemMenu = { href: string; rotulo: string; rotuloCurto?: string; icone: IconeMenu; exato?: boolean };

const ICONES: Record<IconeMenu, React.ComponentType<{ className?: string }>> = {
  home: CalendarCheck2,
  biblioteca: BookOpen,
  erros: NotebookPen,
  desempenho: Trophy,
  turmas: Users,
  painel: BarChart3,
  escolas: Building2,
};

const SELO_PERFIL: Record<Papel, { rotulo: string; estilo: string }> = {
  ALUNO: { rotulo: "Estudante", estilo: "bg-marca-50 text-marca-700" },
  PROFESSOR: { rotulo: "Professor(a)", estilo: "bg-emerald-50 text-emerald-700" },
  GESTOR: { rotulo: "Secretaria Municipal", estilo: "bg-white/15 text-sky-200" },
  ADMIN: { rotulo: "Administração", estilo: "bg-white/15 text-sky-200" },
};

export function Navegacao({
  links,
  nome,
  papel,
}: {
  links: ItemMenu[];
  nome: string;
  papel: Papel;
}) {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);

  const executivo = papel === "GESTOR" || papel === "ADMIN";
  const ehAluno = papel === "ALUNO";
  const podeTrocarSenha = papel !== "ALUNO";
  const emAtividade =
    (pathname.startsWith("/aluno/atividade/") && !pathname.endsWith("/resultado")) ||
    pathname.startsWith("/aluno/estudar/");
  const mostrarBarraInferior = links.length >= 2 && !emAtividade;
  const selo = SELO_PERFIL[papel];

  const ativo = (l: ItemMenu) =>
    l.exato ? pathname === l.href : pathname === l.href || pathname.startsWith(`${l.href}/`);

  return (
    <>
      <header
        className={cx(
          "nao-imprimir sticky top-0 z-30 backdrop-blur",
          executivo
            ? "border-b border-slate-800 bg-slate-900/95 text-white"
            : ehAluno
              ? "border-b-2 border-slate-900 bg-white/98"
              : "header-suave border-b",
        )}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5">
          <div className="flex items-center gap-5">
            <Link href="/" className="flex items-center gap-2.5">
              <span
                className={cx(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  executivo
                    ? "bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-xs"
                    : ehAluno
                      ? "border-2 border-slate-900 bg-[#155E75] text-white shadow-[3px_3px_0px_#C2410C]"
                      : "bg-gradient-to-br from-teal-600 to-cyan-700 text-white shadow-xs",
                )}
              >
                {ehAluno ? <BookMarked className="h-5 w-5" /> : <GraduationCap className="h-5 w-5" />}
              </span>
              <div className="leading-tight">
                <div
                  className={cx(
                    "text-sm tracking-tight sm:text-base",
                    executivo
                      ? "font-extrabold text-white"
                      : ehAluno
                        ? "font-black uppercase text-slate-900"
                        : "font-extrabold text-slate-900",
                  )}
                >
                  Rumo ao SAEB
                </div>
                <span
                  className={cx(
                    "inline-block rounded-full px-2 text-[10px]",
                    ehAluno
                      ? "border border-slate-900 bg-[#CFFAFE] font-extrabold text-[#155E75]"
                      : cx("font-semibold", selo.estilo),
                  )}
                >
                  {selo.rotulo}
                </span>
              </div>
            </Link>

            <nav aria-label="Navegação principal" className="hidden items-center gap-1.5 md:flex">
              {links.map((l) => {
                const Icone = ICONES[l.icone];
                const isAtivo = ativo(l);
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    aria-current={isAtivo ? "page" : undefined}
                    className={cx(
                      "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm transition",
                      executivo
                        ? isAtivo
                          ? "bg-white/15 font-semibold text-white"
                          : "font-medium text-slate-300 hover:bg-white/10 hover:text-white"
                        : ehAluno
                          ? isAtivo
                            ? "border-2 border-slate-900 bg-[#155E75] font-extrabold text-white shadow-[2px_2px_0px_#C2410C]"
                            : "border-2 border-transparent font-bold text-slate-700 hover:border-slate-900 hover:bg-[#ECFEFF] hover:text-[#155E75]"
                          : isAtivo
                            ? "bg-emerald-50 font-semibold text-emerald-800"
                            : "font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                    )}
                  >
                    <Icone className="h-4 w-4" />
                    {l.rotulo}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Controles desktop */}
          <div className="hidden items-center gap-2.5 text-sm md:flex">
            <span
              className={cx("max-w-[160px] truncate text-xs font-medium", executivo ? "text-slate-300" : "text-slate-600")}
              title={nome}
            >
              {nome}
            </span>
            {podeTrocarSenha && (
              <Link
                href="/conta"
                aria-current={pathname === "/conta" ? "page" : undefined}
                className={cx(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
                  executivo
                    ? pathname === "/conta"
                      ? "bg-white/15 text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                    : pathname === "/conta"
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-800",
                )}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Senha
              </Link>
            )}
            <form action={sair}>
              <button
                className={cx(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
                  executivo
                    ? "text-slate-300 hover:bg-white/10 hover:text-white"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                <LogOut className="h-3.5 w-3.5" />
                Sair
              </button>
            </form>
          </div>

          {/* Controles mobile */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={() => setAberto((v) => !v)}
              aria-expanded={aberto}
              aria-controls="menu-mobile"
              aria-label={aberto ? "Fechar menu" : "Abrir menu"}
              className={cx(
                "flex h-9 w-9 items-center justify-center rounded-xl",
                executivo
                  ? "border border-slate-700 text-white hover:bg-slate-800"
                  : ehAluno
                    ? "border-2 border-slate-900 bg-white text-slate-900 shadow-[2px_2px_0px_#0f172a]"
                    : "superficie border hover:bg-slate-50",
              )}
            >
              {aberto ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {aberto && (
          <div
            id="menu-mobile"
            className={cx(
              "border-t px-4 pb-4 pt-3 md:hidden",
              executivo ? "border-slate-800 bg-slate-900 text-white" : "superficie",
            )}
          >
            <nav aria-label="Navegação móvel" className="flex flex-col gap-1">
              {links.map((l) => {
                const Icone = ICONES[l.icone];
                const isAtivo = ativo(l);
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setAberto(false)}
                    aria-current={isAtivo ? "page" : undefined}
                    className={cx(
                      "flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-sm font-medium",
                      executivo
                        ? isAtivo
                          ? "bg-white/15 font-semibold text-white"
                          : "text-slate-200 hover:bg-white/10"
                        : ehAluno
                          ? isAtivo
                            ? "border-2 border-slate-900 bg-[#155E75] font-extrabold text-white shadow-[2px_2px_0px_#C2410C]"
                            : "font-bold text-slate-700 hover:bg-[#ECFEFF] hover:text-[#155E75]"
                          : isAtivo
                            ? "bg-marca-50 font-semibold text-marca-700"
                            : "text-slate-700 hover:bg-slate-50",
                    )}
                  >
                    <Icone className="h-4 w-4" />
                    {l.rotulo}
                  </Link>
                );
              })}
              {podeTrocarSenha && (
                <Link
                  href="/conta"
                  onClick={() => setAberto(false)}
                  aria-current={pathname === "/conta" ? "page" : undefined}
                  className={cx(
                    "flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-sm font-medium",
                    executivo ? "text-slate-200 hover:bg-white/10" : "text-slate-700 hover:bg-slate-50",
                  )}
                >
                  <KeyRound className="h-4 w-4" />
                  Minha conta (senha)
                </Link>
              )}
            </nav>

            <div
              className={cx(
                "mt-3 flex items-center justify-between border-t pt-3 text-sm",
                executivo ? "border-slate-800" : "border-slate-100",
              )}
            >
              <span className={cx("truncate text-xs", executivo ? "text-slate-400" : "text-slate-500")}>{nome}</span>
              <form action={sair}>
                <button
                  className={cx(
                    "inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold",
                    executivo
                      ? "border-slate-700 text-slate-200 hover:bg-slate-800"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50",
                  )}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sair
                </button>
              </form>
            </div>
          </div>
        )}
      </header>

      {/* Barra de navegação inferior nativa para celular (zona do polegar + safe-area iOS/Android) */}
      {mostrarBarraInferior && (
        <nav
          aria-label="Atalhos inferiores"
          className={cx(
            "nao-imprimir fixed inset-x-0 bottom-0 z-30 backdrop-blur md:hidden",
            executivo
              ? "border-t border-slate-800 bg-slate-900/95 text-white"
              : ehAluno
                ? "border-t-2 border-slate-900 bg-white"
                : "header-suave border-t shadow-[0_-4px_16px_rgba(15,23,42,0.06)]",
          )}
          style={{ paddingBottom: "max(0.35rem, env(safe-area-inset-bottom))" }}
        >
          <div className="mx-auto grid max-w-md" style={{ gridTemplateColumns: `repeat(${links.length}, minmax(0, 1fr))` }}>
            {links.map((l) => {
              const Icone = ICONES[l.icone];
              const isAtivo = ativo(l);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={isAtivo ? "page" : undefined}
                  className={cx(
                    "flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-2 pt-1.5 text-[11px] transition",
                    executivo
                      ? isAtivo
                        ? "font-semibold text-sky-300"
                        : "font-semibold text-slate-400"
                      : ehAluno
                        ? isAtivo
                          ? "font-extrabold text-[#155E75]"
                          : "font-bold text-slate-500"
                        : isAtivo
                          ? "font-semibold text-marca-600"
                          : "font-semibold text-slate-500",
                  )}
                >
                  <span
                    className={cx(
                      "flex h-7 w-12 items-center justify-center rounded-full transition",
                      isAtivo &&
                        (executivo
                          ? "bg-white/15"
                          : ehAluno
                            ? "border-2 border-slate-900 bg-[#CFFAFE] text-[#155E75] shadow-[2px_2px_0px_#0f172a]"
                            : "bg-marca-50"),
                    )}
                  >
                    <Icone className="h-4.5 w-4.5" />
                  </span>
                  <span className="truncate">{l.rotuloCurto ?? l.rotulo}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
