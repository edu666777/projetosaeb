import Link from "next/link";
import { classeBotao } from "@/components/ui";

export default function PaginaNaoEncontrada() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="text-4xl font-extrabold text-marca-600">404</div>
        <h1 className="mt-2 text-xl font-bold text-slate-900">Página não encontrada</h1>
        <p className="mt-2 text-sm text-slate-500">
          O endereço que você tentou acessar não existe ou você não tem permissão para visualizá-lo.
        </p>
        <div className="mt-6">
          <Link href="/" className={classeBotao("primario")}>
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}
