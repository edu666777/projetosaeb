import { carregarConteudo } from "./_conteudo";

const { lotes, arquivosItens, erros, avisos, habilidades } = carregarConteudo();
const total = lotes.reduce((s, l) => s + l.itens.length, 0);
console.log(`Arquivos de itens: ${arquivosItens.join(", ")}`);
console.log(`Habilidades: ${habilidades.habilidades.length} | Itens: ${total}`);
for (const a of avisos) console.log(`⚠ ${a}`);
for (const e of erros) console.log(`✖ ${e}`);
if (erros.length) {
  console.log(`\n${erros.length} erro(s). Corrija antes de importar.`);
  process.exit(1);
}
console.log("\n✔ Conteúdo válido");
