"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cx } from "./ui";

function copiarFallbackLegado(texto: string): boolean {
  const focoAnterior = document.activeElement as HTMLElement | null;
  const area = document.createElement("textarea");
  area.value = texto;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(area);
  area.select();
  try {
    return document.execCommand("copy");
  } finally {
    area.remove();
    focoAnterior?.focus({ preventScroll: true });
  }
}

let ultimaMensagemStatus = "";

export function BotaoCopiar({
  texto,
  rotulo,
  rotuloCopiado = "Copiado",
  ariaLabel,
  compacto = false,
  className,
}: {
  texto: string;
  rotulo?: string;
  rotuloCopiado?: string;
  ariaLabel?: string;
  compacto?: boolean;
  className?: string;
}) {
  const [estado, setEstado] = useState<"idle" | "copiado" | "erro">("idle");
  const [mensagemSr, setMensagemSr] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function copiar() {
    if (!texto) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    let ok = false;
    try {
      await navigator.clipboard.writeText(texto);
      ok = true;
    } catch {
      ok = copiarFallbackLegado(texto);
    }

    setEstado(ok ? "copiado" : "erro");
    let msg = ok ? rotuloCopiado : "Falha ao copiar";
    if (msg === ultimaMensagemStatus) msg += "\u00A0";
    ultimaMensagemStatus = msg;
    setMensagemSr(msg);

    timerRef.current = setTimeout(() => {
      setEstado("idle");
      setMensagemSr("");
    }, 2200);
  }

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={copiar}
        aria-label={!rotulo ? (ariaLabel ?? "Copiar") : undefined}
        data-copied={estado === "copiado" ? "" : undefined}
        data-failed={estado === "erro" ? "" : undefined}
        className={cx(
          "inline-flex items-center justify-center gap-1.5 rounded-lg border font-semibold transition-colors",
          compacto ? "min-h-[32px] min-w-[32px] px-2 text-xs" : "min-h-[38px] px-3 py-1.5 text-xs",
          estado === "copiado"
            ? "border-emerald-300 bg-emerald-50 text-emerald-800"
            : estado === "erro"
              ? "border-rose-300 bg-rose-50 text-rose-800"
              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
          className,
        )}
      >
        {estado === "copiado" ? (
          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
        )}
        {rotulo && (
          <span>
            {estado === "copiado" ? rotuloCopiado : estado === "erro" ? "Não foi possível copiar" : rotulo}
          </span>
        )}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {mensagemSr}
      </span>
    </span>
  );
}
