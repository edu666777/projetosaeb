"use client";

import { useActionState, useState } from "react";
import { Aviso, Campo, classeBotao, classeInput } from "@/components/ui";
import { acaoAlterarSenha } from "./actions";

export function FormAlterarSenha() {
  const [estado, acao, pendente] = useActionState(acaoAlterarSenha, {});
  const [mostrar, setMostrar] = useState(false);
  const tipo = mostrar ? "text" : "password";

  return (
    <form action={acao} className="space-y-4">
      <Campo rotulo="Senha atual">
        <input name="atual" type={tipo} autoComplete="current-password" required className={classeInput} />
      </Campo>
      <Campo rotulo="Nova senha (mínimo 8 caracteres)">
        <input name="nova" type={tipo} autoComplete="new-password" minLength={8} maxLength={128} required className={classeInput} />
      </Campo>
      <Campo rotulo="Confirmar nova senha">
        <input name="confirmar" type={tipo} autoComplete="new-password" minLength={8} maxLength={128} required className={classeInput} />
      </Campo>

      <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
        <input type="checkbox" checked={mostrar} onChange={(e) => setMostrar(e.target.checked)} />
        Mostrar senhas
      </label>

      {estado.erro && <Aviso tipo="erro">{estado.erro}</Aviso>}
      {estado.ok && <Aviso tipo="ok">{estado.ok}</Aviso>}

      <button disabled={pendente} className={classeBotao("primario", "w-full sm:w-auto")}>
        {pendente ? "Salvando..." : "Atualizar senha"}
      </button>
    </form>
  );
}
