import { Shell } from "@/components/Shell";
import { exigirUsuario } from "@/lib/auth";

export default async function LayoutRede({ children }: { children: React.ReactNode }) {
  const u = await exigirUsuario("GESTOR", "ADMIN");
  return <Shell usuario={u}>{children}</Shell>;
}
