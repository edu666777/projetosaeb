import { Shell } from "@/components/Shell";
import { exigirUsuario } from "@/lib/auth";

export default async function LayoutProfessor({ children }: { children: React.ReactNode }) {
  const u = await exigirUsuario("PROFESSOR", "GESTOR", "ADMIN");
  return <Shell usuario={u}>{children}</Shell>;
}
