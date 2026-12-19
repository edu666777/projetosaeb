# Especificação — Expansão do Banco de Questões SAEB (Fixação + Exercícios Propostos + Ilustrações SVG e Fila de Imagens)

**Data:** 2026-12-19  
**Escopo aprovado:** Opção A (imagens reais pendentes ocultas em `EM_REVISAO`, mantendo 15 itens jogáveis por habilidade) + Caminho 1 (infraestrutura técnica + Prompt Mestre + geração validada em lotes).

---

## 1. Objetivo e Diagnóstico Inicial

Na auditoria de `conteudo/*.json`, o banco inicial possuía **118 itens** distribuídos entre **117 habilidades ativas** (112 com apenas 1 item, 4 com 2 itens e 1 — `BNCC-LP5-3` — com 0 itens) e **0 ilustrações renderizadas** nas questões.

### Meta de cobertura por habilidade ativa
Cada uma das **117 habilidades ativas** passa a oferecer **no mínimo 15 itens ativos (`status: "APROVADO"`)**:

| Camada pedagógica | Quantidade mínima | Distribuição de dificuldade | Papel no produto |
|---|---:|---|---|
| **Fixação** (`papelPedagogico: "FIXACAO"`) | **5 questões** | 3 `FACIL` + 2 `MEDIO` | Prática imediata logo após a aba **Teoria**, consolidando o conceito com feedback detalhado |
| **Exercícios Propostos** (`papelPedagogico: "PROPOSTO"`) | **10 questões** | 2 `FACIL` + 5 `MEDIO` + 3 `DIFICIL` | Prática autônoma fiel à prova do SAEB + alimentação principal do **Simulado SAEB** e **Mini Simulado Diário** |

- **Volume alvo total:** `117 × 15 = 1.755 itens aprovados` (~1.637 novos itens), distribuídos em:
  - Lote 1: **5º ano · Matemática** (`32` habilidades → `480` itens)
  - Lote 2: **5º ano · Língua Portuguesa** (`18` habilidades → `270` itens)
  - Lote 3: **9º ano · Matemática** (`42` habilidades → `630` itens)
  - Lote 4: **9º ano · Língua Portuguesa** (`25` habilidades → `375` itens)

---

## 2. Calibração TRI fiel ao SAEB

Todos os itens seguem a escala oficial de proficiência do INEP (0–500) respeitando a faixa `[faixaSaebMin, faixaSaebMax]` de cada habilidade em `conteudo/02_habilidades_matrizes.json`:

| Etapa | `FACIL` (`bSaeb`) | `MEDIO` (`bSaeb`) | `DIFICIL` (`bSaeb`) | `aParam` | `cParam` |
|---|---|---|---|---|---|
| **5º ano** (`EF_5_ANO`) | 145 – 195 | 200 – 250 | 255 – 305 | 0.9 – 1.5 | 0.20 – 0.25 |
| **9º ano** (`EF_9_ANO`) | 200 – 255 | 260 – 315 | 320 – 380 | 1.0 – 1.6 | 0.20 – 0.25 |

---

## 3. Estratégia Visual em 2 Camadas

### Camada 1 — Motor de Ilustrações SVG Paramétricas (`ilustracaoSpec`)
Em vez de texto descrevendo figuras ou PNGs pesados, itens que exigem suporte visual técnico armazenam um objeto JSON validado por Zod (`ilustracaoSpec`), renderizado em SVG vetorial limpo e acessível (`role="img"`, `aria-label`, paleta Promover 5.0):

1. `RETA_NUMERICA` — naturais, inteiros, decimais, frações/irracionais (`MT5 D14, D22; MT9 D16, D17, BNCC-MT9-N`)
2. `MALHA_QUADRICULADA` — localização, mapas alfanuméricos, perímetro, área, ampliação/redução (`MT5 D1, D5, D11, D12; MT9 D1, D5, D7, D12, D13`)
3. `PLANO_CARTESIANO` — 1º ou 4 quadrantes, pontos, polígonos, função afim e sistemas lineares (`MT5 BNCC-MT5-GM; MT9 D9, D35, BNCC-MT9-A`)
4. `FIGURA_GEOMETRICA` — triângulos (com ângulo reto/catetos/hipotenusa), quadriláteros, polígonos regulares, circunferência (raio/diâmetro/corda), retas paralelas + transversal (`MT5 D3, D4; MT9 D3, D4, D6, D7, D8, D10, D11, D12, D13, BNCC-MT9-G`)
5. `SOLIDO_PLANIFICACAO` — cubo, paralelepípedo, prisma triangular, pirâmide, cilindro, cone, planificações e empilhamento de cubos unitários (`MT5 D2, BNCC-MT5-GM; MT9 D2, D14, BNCC-MT9-M`)
6. `RELOGIO_ANALOGICO` — 1 ou 2 relógios lado a lado (`Início` → `Término`) (`MT5 D8, D9`)
7. `GRAFICO_COLUNAS` — colunas simples ou duplas com valores e legenda (`MT5 D28; MT9 D36, D37, BNCC-MT9-E`)
8. `GRAFICO_LINHAS` — série temporal/evolutiva (`MT9 D36, D37, BNCC-MT9-E`)
9. `GRAFICO_SETORES` — gráfico de pizza com percentuais e legenda (`MT5 D26, D28; MT9 D28, D36, D37`)
10. `GRAFICO_PICTORICO` — ícones vetoriais com legenda de escala (`MT5 D28; MT9 D36`)
11. `FRACAO_VISUAL` — barra ou pizza dividida em partes iguais, com comparação de frações equivalentes (`MT5 D21, D24, D26, BNCC-MT5-N; MT9 D21, D22, D23`)
12. `CEDULAS_MOEDAS` — agrupamento vetorial de cédulas e moedas do Real (`MT5 D10, D23`)
13. `SEQUENCIA_FIGURAS` — padrões visuais em 3 a 5 estágios (`MT5 BNCC-MT5-A; MT9 D32`)
14. `INSTRUMENTO_MEDIDA` — régua graduada, termômetro (°C, inclusive negativos) ou balança de dois pratos (`MT5 D6, D7, BNCC-MT5-A, BNCC-MT5-GM; MT9 D15, D33`)
15. `CARTAZ_GRAFICO` — cartaz/aviso/rótulo tipográfico estilizado para interpretação verbo-visual imediata (`LP5 D5, D9, BNCC-LP5-1; LP9 D5, D12`)

### Camada 2 — Sinalização de Imagem Real Futura (`imagemPendente` + `briefingImagem`)
Para questões que **realmente precisam de arte ilustrativa ou fotografia** (tirinhas em quadrinhos com expressões faciais, charges políticas/sociais, memes fotográficos, capas/anúncios ilustrados, infográficos ricos — principalmente em **LP5 D5**, **LP9 D5**, **BNCC-LP5-1**, **BNCC-LP9-3** e extras de **LP5 D13 / LP9 D16 / BNCC-LP9-4**):

- O item é salvo com `imagemPendente: true`, `briefingImagem: "<descrição detalhada da cena, personagens, balões e objetivo pedagógico>"` e `status: "EM_REVISAO"`.
- **Regra de validação (Opção A):** o validador (`npm run conteudo:validar`) **bloqueia** qualquer item com `imagemPendente: true` que não tenha `briefingImagem` ou que esteja marcado como `APROVADO` sem `suporteImagemUrl`.
- Assim, o aluno nunca vê uma questão sem imagem em produção; quando a arte for produzida e colocada em `public/imagens/itens/<codigo>.png`, basta preencher `suporteImagemUrl`, mudar `imagemPendente: false` e `status: "APROVADO"`, e rodar `npm run db:seed`.
- O comando `npm run conteudo:imagens-pendentes` lista todos os briefings pendentes agrupados por etapa/habilidade, prontos para produção com ilustrador ou Nano Banana 2.

---

## 4. Mudanças no Banco de Dados e Interface

### Banco de dados (Migração `0004_fixacao_propostos_ilustracoes.sql`)
- Novo enum `papel_pedagogico`: `'FIXACAO' | 'PROPOSTO'`.
- Em `itens`:
  - `papel_pedagogico` (`NOT NULL DEFAULT 'PROPOSTO'`)
  - `ilustracao_spec` (`jsonb`)
  - `imagem_pendente` (`boolean NOT NULL DEFAULT false`)
  - `briefing_imagem` (`text`)
- Em `atividades`:
  - `papel_estudo` (`papel_pedagogico`, opcional — permite ter 1 sessão `ESTUDO` aberta para `FIXACAO` e 1 sessão `ESTUDO` aberta para `PROPOSTO` na mesma habilidade sem conflito!).
- Atualização do índice único parcial `atividades_estudo_aberto_uq` para `(aluno_id, habilidade_id, COALESCE(papel_estudo::text, 'TODOS'))`.

### Tela `/aluno/estudar/[habilidadeId]`
- Passa de 2 para **3 abas** no padrão visual **Promover 5.0**:
  1. **Teoria**
  2. **Fixação (`N`)** — carrega os itens `papelPedagogico = "FIXACAO"` ordenados do mais fácil ao mais difícil (idealmente 5).
  3. **Propostos (`M`)** — carrega os itens `papelPedagogico = "PROPOSTO"` ordenados progressivamente (`FACIL` → `MEDIO` → `DIFICIL`, idealmente 10).
- Cada aba mantém seu próprio mapa horizontal de questões, progresso e relatório final independente, com botão **"Ir para Exercícios Propostos →"** ao finalizar a Fixação!
- Renderização da ilustração SVG funciona automaticamente em **todas** as telas que exibem questões: `/aluno/estudar/[habilidadeId]`, `/aluno/atividade/[id]`, `/aluno/erros` e `/aluno/atividade/[id]/resultado`.

### Organização modular dos arquivos JSON de conteúdo
`scripts/_conteudo.ts` passa a carregar automaticamente **todos** os arquivos JSON válidos em `conteudo/` (ex.: `03_itens_matematica.json`, `04_itens_lingua_portuguesa.json`, `lotes/mt5_*.json`, `lotes/lp5_*.json`, `lotes/mt9_*.json`, `lotes/lp9_*.json`), evitando arquivos gigantes de 5 MB impossíveis de revisar.
