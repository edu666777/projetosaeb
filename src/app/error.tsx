"use client";

import Link from "next/link";
import { useEffect } from "react";
import { classeBotao } from "@/components/ui";

export default function ErroAplicacao({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Algo deu errado</h1>
        <p className="mt-2 text-sm text-slate-500">
          Ocorreu uma falha inesperada ao carregar esta tela. Você pode tentar novamente agora.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => retry()} className={classeBotao("primario")}>
            Tentar novamente
          </button>
          <Link href="/" className={classeBotao("secundario")}>
            Ir para o início
          </Link>
        </div>
      </div>
    </div>
  );
}
