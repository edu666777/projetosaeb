/**
 * Lista todos os itens sinalizados com `imagemPendente: true` e seus respectivos
 * briefings visuais para produção futura de ilustrações/artes reais (ex.: tirinhas, charges, cartazes).
 */
import { carregarConteudo } from "./_conteudo";

const { lotes } = carregarConteudo();
const pendentes = lotes.flatMap((l) => l.itens).filter((it) => it.imagemPendente);

if (!pendentes.length) {
  console.log("✔ Nenhum item pendente de imagem real no momento.");
  process.exit(0);
}

console.log(`=== FILA DE IMAGENS REAIS PENDENTES (${pendentes.length} itens) ===\n`);
for (const it of pendentes) {
  const principal = it.habilidades.find((h) => h.ehPrincipal);
  console.log(`[${it.codigoExterno}] ${it.etapa} · ${it.disciplina} · ${principal?.codigo ?? "?"} (${it.papelPedagogico} / ${it.nivelDificuldade})`);
  console.log(`  Arquivo sugerido : /imagens/itens/${it.codigoExterno.toLowerCase()}.png`);
  console.log(`  Briefing visual  : ${it.briefingImagem}`);
  console.log(`  Comando          : ${it.comando}\n`);
}
