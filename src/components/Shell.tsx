import type { UsuarioSessao } from "@/lib/auth";
import { type ItemMenu, Navegacao } from "./Navegacao";

const LINKS: Record<UsuarioSessao["papel"], ItemMenu[]> = {
  ALUNO: [
    { href: "/aluno", rotulo: "Hoje", icone: "home", exato: true },
    { href: "/aluno/biblioteca", rotulo: "Biblioteca", icone: "biblioteca" },
    { href: "/aluno/erros", rotulo: "Caderno de erros", rotuloCurto: "Erros", icone: "erros" },
    { href: "/aluno/desempenho", rotulo: "Progresso", icone: "desempenho" },
  ],
  PROFESSOR: [{ href: "/professor", rotulo: "Minhas turmas", icone: "turmas" }],
  GESTOR: [
    { href: "/rede", rotulo: "Painel da rede", rotuloCurto: "Painel", icone: "painel", exato: true },
    { href: "/rede/gestao", rotulo: "Escolas e equipe", rotuloCurto: "Gestão", icone: "escolas" },
  ],
  ADMIN: [
    { href: "/rede", rotulo: "Painel da rede", rotuloCurto: "Painel", icone: "painel", exato: true },
    { href: "/rede/gestao", rotulo: "Escolas e equipe", rotuloCurto: "Gestão", icone: "escolas" },
  ],
};

export function Shell({ usuario, children }: { usuario: UsuarioSessao; children: React.ReactNode }) {
  const ehAluno = usuario.papel === "ALUNO";
  return (
    <div className={ehAluno ? "promover-misto promover-canvas min-h-dvh" : "min-h-dvh"}>
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-marca-600 focus:px-4 focus:py-2 text-sm font-semibold text-white shadow-lg"
      >
        Pular para o conteúdo
      </a>
      <Navegacao links={LINKS[usuario.papel]} nome={usuario.nome} papel={usuario.papel} />
      <main id="conteudo-principal" className="mx-auto max-w-6xl px-3.5 pb-24 pt-5 sm:px-4 sm:py-8 md:pb-10">
        {children}
      </main>
    </div>
  );
}
