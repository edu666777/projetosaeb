"use client";

import { useFormStatus } from "react-dom";
import { classeBotao } from "./ui";

export function BotaoSubmit({
  children,
  carregando = "Carregando...",
  variante = "primario",
  className,
}: {
  children: React.ReactNode;
  carregando?: string;
  variante?: "primario" | "secundario" | "perigo";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={classeBotao(variante, className)}>
      {pending ? carregando : children}
    </button>
  );
}
