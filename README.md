# Rumo ao SAEB (MVP)

Plataforma SaaS voltada a **redes municipais de ensino** para preparação dos alunos do **5º e 9º ano** para o SAEB (Língua Portuguesa e Matemática), com foco em treino adaptativo, simulados no formato oficial e painéis de diagnóstico pedagógico para professores e secretarias de educação.

## O que este MVP entrega

- **Multi-tenant por prefeitura:** `Rede (Prefeitura) → Escola → Turma → Aluno`, com isolamento de dados por papel (`ADMIN`, `GESTOR`, `PROFESSOR`, `ALUNO`).
- **Área do Aluno (`/aluno`):**
  - **Treino adaptativo** (misto ou focado em um descritor): seleciona itens próximos à proficiência estimada do aluno, com correção imediata, diagnóstico específico do distrator marcado e resolução comentada.
  - **Simulado cronometrado** no formato SAEB (11 questões/25 min no 5º ano; 13 questões/25 min no 9º ano), com revisão completa ao final.
  - **Meu desempenho:** proficiência estimada na escala SAEB (TRI 3PL / EAP), nível INEP, prioridades de revisão por habilidade e tipos de erro mais frequentes.
- **Painel do Professor (`/professor`):**
  - Diagnóstico da turma por habilidade (ordenado da menor para a maior taxa de acerto), com **erro típico** e **sugestão de intervenção didática** da matriz.
  - Distribuição da turma nos 4 padrões SAEB (*Insuficiente, Básico, Proficiente, Avançado*) e padrões de erro mais frequentes.
  - Cadastro de alunos em lote (1 nome por linha) com geração de **usuários e senhas simples** (sem exigir e-mail) + **cartões de acesso prontos para imprimir**.
- **Painel da Secretaria Municipal (`/rede`):**
  - Visão executiva consolidada por etapa (5º e 9º ano), engajamento semanal, desempenho por escola e habilidades críticas do município.
  - Gestão de escolas, turmas e professores (com vinculação às turmas e geração de senhas temporárias).

## Como rodar localmente

Requer apenas **Node.js 20+** (não precisa instalar PostgreSQL — em desenvolvimento o projeto usa PostgreSQL embutido via PGlite).

```bash
npm install
npm run db:setup
npm run dev
```

Acesse **http://localhost:3000**.

### Contas de demonstração (criadas por `npm run db:demo`)

| Perfil | Usuário / E-mail | Senha |
| :--- | :--- | :--- |
| Gestor da Secretaria | `gestor@exemplo.gov.br` | `demo1234` |
| Professora | `prof@exemplo.gov.br` | `demo1234` |
| Aluno 5º ano | `aluno5` | `sol123` |
| Aluno 9º ano | `aluno9` | `mar123` |

## Comandos úteis

| Comando | O que faz |
| :--- | :--- |
| `npm run dev` | Sobe o servidor de desenvolvimento |
| `npm run build` / `npm start` | Compila e inicia em modo produção |
| `npm run typecheck` | Verifica tipos TypeScript |
| `npm test` | Roda os testes automatizados (Vitest) |
| `npm run db:migrate` | Aplica as migrations SQL |
| `npm run db:seed` | Importa/atualiza o conteúdo de `/conteudo` (idempotente) |
| `npm run db:demo` | Popula a rede municipal de demonstração (idempotente) |
| `npm run conteudo:validar` | Valida schema e regras de consistência dos JSONs em `/conteudo` |
| `npm run rede:criar -- ...` | Cadastra uma nova prefeitura + gestor inicial |

### Cadastrar uma nova prefeitura

```bash
npm run rede:criar -- --nome "Secretaria de Educação de Quixadá" --municipio "Quixadá" --uf CE --gestor "Maria Silva" --email "maria@quixada.ce.gov.br"
```

### Adicionar novos lotes de questões

1. Coloque o novo arquivo JSON na pasta `conteudo/` seguindo o contrato `versaoContrato: "1.0"` (nome contendo `itens`, ex.: `05_itens_matematica_lote2.json`).
2. Valide antes de subir: `npm run conteudo:validar`.
3. Importe no banco: `npm run db:seed` (faz upsert sem duplicar itens existentes).

## Próximos passos antes de vender para uma prefeitura

1. **Banco de questões (prioridade nº 1):** o banco atual possui **118 itens** (~1 por descritor), suficiente para demonstração e piloto curto. Para uso contínuo no ano letivo, recomenda-se **10+ itens por descritor** revisados por professores/pedagogos e ilustrações reais nos itens de tirinha/charge/malha (hoje há descrição textual).
2. **PostgreSQL gerenciado em produção:** troque `DATABASE_URL` no `.env` para um PostgreSQL real (Neon, Supabase, RDS etc.) e rode `npm run db:migrate && npm run db:seed`.
3. **LGPD e operação:** definir termo de uso/contrato com o município (tratamento de dados de menores), política de backups automáticos no PostgreSQL e rate limit distribuído (Redis) se rodar em múltiplas instâncias.
4. **Calibração das notas:** as notas na escala SAEB são **estimativas pedagógicas** baseadas em parâmetros estimados (`a, b, c`) — mantenha esse aviso visível até calibrar os itens empiricamente.
