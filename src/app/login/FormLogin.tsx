"use client";

import { Eye, EyeOff, GraduationCap, Users } from "lucide-react";
import { useActionState, useState } from "react";
import { Aviso, Campo, classeBotao, classeInput, cx } from "@/components/ui";
import { entrar } from "./actions";

export function FormLogin() {
  const [estado, acao, pendente] = useActionState(entrar, {});
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [modo, setModo] = useState<"ALUNO" | "EQUIPE">("ALUNO");

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1" role="tablist" aria-label="Tipo de acesso">
        <button
          type="button"
          role="tab"
          aria-selected={modo === "ALUNO"}
          onClick={() => setModo("ALUNO")}
          className={cx(
            "flex min-h-[40px] items-center justify-center gap-2 rounded-xl text-xs font-bold transition",
            modo === "ALUNO" ? "bg-white text-marca-700 shadow-2xs" : "text-slate-600 hover:text-slate-900",
          )}
        >
          <GraduationCap className="h-4 w-4" />
          Sou Estudante
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={modo === "EQUIPE"}
          onClick={() => setModo("EQUIPE")}
          className={cx(
            "flex min-h-[40px] items-center justify-center gap-2 rounded-xl text-xs font-bold transition",
            modo === "EQUIPE" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900",
          )}
        >
          <Users className="h-4 w-4" />
          Professor / Gestor
        </button>
      </div>

      <form action={acao} className="space-y-4">
        <Campo rotulo={modo === "ALUNO" ? "Seu usuário" : "Seu e-mail institucional"}>
          <input
            name="login"
            placeholder={modo === "ALUNO" ? "Ex.: ana.silva4821" : "Ex.: nome@municipio.gov.br"}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
            maxLength={120}
            required
            className={classeInput}
          />
        </Campo>

        <Campo rotulo="Senha">
          <div className="relative">
            <input
              name="senha"
              type={mostrarSenha ? "text" : "password"}
              placeholder={modo === "ALUNO" ? "Ex.: gato427" : "Digite sua senha"}
              autoComplete="current-password"
              maxLength={128}
              required
              className={`${classeInput} pr-12`}
            />
            <button
              type="button"
              onClick={() => setMostrarSenha((v) => !v)}
              aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              {mostrarSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Campo>

        {estado.erro && (
          <div role="alert">
            <Aviso tipo="erro">{estado.erro}</Aviso>
          </div>
        )}

        <button disabled={pendente} aria-busy={pendente} className={classeBotao("primario", "w-full py-3")}>
          {pendente ? "Entrando..." : "Entrar"}
        </button>

        <p className="text-center text-xs text-slate-400">
          {modo === "ALUNO"
            ? "Use o cartão de usuário e senha entregue pelo(a) professor(a)."
            : "Esqueceu a senha? Solicite redefinição ao gestor da secretaria."}
        </p>
      </form>
    </div>
  );
}
