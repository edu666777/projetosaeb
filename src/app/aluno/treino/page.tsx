import { redirect } from "next/navigation";

export default async function RedirecionarParaBiblioteca({
  searchParams,
}: {
  searchParams: Promise<{ d?: string; erro?: string }>;
}) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  if (sp.d) qs.set("d", sp.d);
  if (sp.erro) qs.set("erro", sp.erro);
  const sufixo = qs.toString() ? `?${qs.toString()}` : "";
  redirect(`/aluno/biblioteca${sufixo}`);
}
