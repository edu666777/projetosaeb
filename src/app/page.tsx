import { redirect } from "next/navigation";
import { rotaInicial, usuarioAtual } from "@/lib/auth";

export default async function Inicio() {
  const u = await usuarioAtual();
  redirect(u ? rotaInicial(u.papel) : "/login");
}
