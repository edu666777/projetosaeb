import "katex/dist/katex.min.css";
import { Shell } from "@/components/Shell";
import { exigirUsuario } from "@/lib/auth";

export default async function LayoutAluno({ children }: { children: React.ReactNode }) {
  const u = await exigirUsuario("ALUNO");
  return <Shell usuario={u}>{children}</Shell>;
}
