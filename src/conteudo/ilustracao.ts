/**
 * Esquema Zod e tipos das 15 ilustrações SVG paramétricas renderizadas em tempo real
 * para questões do SAEB (Matemática e Língua Portuguesa).
 */
import { z } from "zod";

const corSemantica = z.enum(["primaria", "secundaria", "destaque", "neutra"]).default("primaria");

export const retaNumericaSpec = z.object({
  tipo: z.literal("RETA_NUMERICA"),
  descricaoAlt: z.string().min(5),
  inicio: z.number(),
  fim: z.number(),
  passo: z.number().positive(),
  subdivisoes: z.number().int().min(1).max(10).optional().default(1),
  pontos: z
    .array(
      z.object({
        valor: z.number(),
        rotulo: z.string().min(1).max(12),
        destaque: z.boolean().optional().default(true),
      }),
    )
    .default([]),
  ocultarRotulosValores: z.array(z.number()).optional().default([]),
});

export const malhaQuadriculadaSpec = z.object({
  tipo: z.literal("MALHA_QUADRICULADA"),
  descricaoAlt: z.string().min(5),
  colunas: z.number().int().min(2).max(16),
  linhas: z.number().int().min(2).max(12),
  escalaTexto: z.string().optional(),
  rotulosColunas: z.array(z.string()).optional(),
  rotulosLinhas: z.array(z.string()).optional(),
  poligonos: z
    .array(
      z.object({
        vertices: z.array(z.tuple([z.number(), z.number()])).min(3),
        cor: corSemantica.optional().default("primaria"),
        rotulo: z.string().optional(),
      }),
    )
    .optional()
    .default([]),
  pontos: z
    .array(
      z.object({
        x: z.number(),
        y: z.number(),
        rotulo: z.string().min(1).max(18),
      }),
    )
    .optional()
    .default([]),
  setas: z
    .array(
      z.object({
        de: z.tuple([z.number(), z.number()]),
        para: z.tuple([z.number(), z.number()]),
        rotulo: z.string().optional(),
      }),
    )
    .optional()
    .default([]),
});

export const planoCartesianoSpec = z.object({
  tipo: z.literal("PLANO_CARTESIANO"),
  descricaoAlt: z.string().min(5),
  xMin: z.number(),
  xMax: z.number(),
  yMin: z.number(),
  yMax: z.number(),
  passo: z.number().positive().optional().default(1),
  pontos: z
    .array(
      z.object({
        x: z.number(),
        y: z.number(),
        rotulo: z.string().min(1).max(14),
      }),
    )
    .optional()
    .default([]),
  retas: z
    .array(
      z.object({
        /** y = a*x + b */
        a: z.number(),
        b: z.number(),
        rotulo: z.string().optional(),
        cor: corSemantica.optional().default("primaria"),
      }),
    )
    .optional()
    .default([]),
  poligonos: z
    .array(
      z.object({
        vertices: z.array(z.tuple([z.number(), z.number()])).min(3),
        cor: corSemantica.optional().default("secundaria"),
      }),
    )
    .optional()
    .default([]),
});

export const figuraGeometricaSpec = z.object({
  tipo: z.literal("FIGURA_GEOMETRICA"),
  descricaoAlt: z.string().min(5),
  variante: z.enum([
    "TRIANGULO_RETANGULO",
    "TRIANGULO",
    "RETANGULO",
    "QUADRADO",
    "TRAPEZIO",
    "LOSANGO",
    "PARALELOGRAMO",
    "CIRCUNFERENCIA",
    "PARALELAS_TRANSVERSAL",
    "POLIGONO_REGULAR",
    "ANGULO_GIRO",
  ]),
  medidas: z
    .object({
      base: z.string().optional(),
      baseMenor: z.string().optional(),
      altura: z.string().optional(),
      lado: z.string().optional(),
      ladoA: z.string().optional(),
      ladoB: z.string().optional(),
      ladoC: z.string().optional(),
      hipotenusa: z.string().optional(),
      diagonalMaior: z.string().optional(),
      diagonalMenor: z.string().optional(),
      raio: z.string().optional(),
      diametro: z.string().optional(),
      angulo1: z.string().optional(),
      angulo2: z.string().optional(),
      angulo3: z.string().optional(),
      graus: z.number().min(10).max(350).optional(),
      ladosN: z.number().int().min(3).max(10).optional(),
      rotulo: z.string().optional(),
    })
    .optional()
    .default({}),
});

export const solidoPlanificacaoSpec = z.object({
  tipo: z.literal("SOLIDO_PLANIFICACAO"),
  descricaoAlt: z.string().min(5),
  solido: z.enum([
    "CUBO",
    "PARALELEPIPEDO",
    "PRISMA_TRIANGULAR",
    "PIRAMIDE_QUADRANGULAR",
    "CILINDRO",
    "CONE",
    "PILHA_CUBOS",
  ]),
  mostrarPlanificacao: z.boolean().optional().default(false),
  dimensoes: z
    .object({
      comprimento: z.string().optional(),
      largura: z.string().optional(),
      altura: z.string().optional(),
      raio: z.string().optional(),
      aresta: z.string().optional(),
    })
    .optional()
    .default({}),
  /** Para PILHA_CUBOS: [largura, profundidade, altura] ou camadas [[c, l], ...] */
  camadasCubos: z.array(z.tuple([z.number().int().min(1).max(6), z.number().int().min(1).max(6)])).optional(),
});

export const relogioAnalogicoSpec = z.object({
  tipo: z.literal("RELOGIO_ANALOGICO"),
  descricaoAlt: z.string().min(5),
  relogios: z
    .array(
      z.object({
        hora: z.number().int().min(0).max(23),
        minuto: z.number().int().min(0).max(59),
        legenda: z.string().optional(),
      }),
    )
    .min(1)
    .max(2),
});

export const graficoColunasSpec = z.object({
  tipo: z.literal("GRAFICO_COLUNAS"),
  descricaoAlt: z.string().min(5),
  titulo: z.string().min(1),
  eixoY: z.string().optional(),
  categorias: z.array(z.string()).min(2).max(8),
  series: z
    .array(
      z.object({
        nome: z.string(),
        valores: z.array(z.number().nonnegative()).min(2).max(8),
      }),
    )
    .min(1)
    .max(2),
  valorMax: z.number().positive().optional(),
});

export const graficoLinhasSpec = z.object({
  tipo: z.literal("GRAFICO_LINHAS"),
  descricaoAlt: z.string().min(5),
  titulo: z.string().min(1),
  eixoY: z.string().optional(),
  categorias: z.array(z.string()).min(2).max(10),
  series: z
    .array(
      z.object({
        nome: z.string(),
        valores: z.array(z.number()).min(2).max(10),
      }),
    )
    .min(1)
    .max(2),
});

export const graficoSetoresSpec = z.object({
  tipo: z.literal("GRAFICO_SETORES"),
  descricaoAlt: z.string().min(5),
  titulo: z.string().min(1),
  fatias: z
    .array(
      z.object({
        rotulo: z.string().min(1),
        valor: z.number().positive(),
        exibirPct: z.boolean().optional().default(true),
      }),
    )
    .min(2)
    .max(6),
});

export const graficoPictoricoSpec = z.object({
  tipo: z.literal("GRAFICO_PICTORICO"),
  descricaoAlt: z.string().min(5),
  titulo: z.string().min(1),
  icone: z.enum(["ESTRELA", "CIRCULO", "LIVRO", "ARVORE", "PESSOA"]).default("ESTRELA"),
  valorPorIcone: z.number().positive(),
  unidade: z.string().min(1),
  linhas: z
    .array(
      z.object({
        rotulo: z.string().min(1),
        icones: z.number().min(0.5).max(10),
      }),
    )
    .min(2)
    .max(6),
});

export const fracaoVisualSpec = z.object({
  tipo: z.literal("FRACAO_VISUAL"),
  descricaoAlt: z.string().min(5),
  formato: z.enum(["BARRA", "PIZZA"]).default("BARRA"),
  figuras: z
    .array(
      z.object({
        denominador: z.number().int().min(2).max(16),
        numerador: z.number().int().min(0).max(16),
        legenda: z.string().optional(),
      }),
    )
    .min(1)
    .max(3),
});

export const cedulasMoedasSpec = z.object({
  tipo: z.literal("CEDULAS_MOEDAS"),
  descricaoAlt: z.string().min(5),
  itens: z
    .array(
      z.object({
        valor: z.number().positive(),
        quantidade: z.number().int().min(1).max(10),
        tipo: z.enum(["CEDULA", "MOEDA"]),
      }),
    )
    .min(1)
    .max(8),
});

export const sequenciaFigurasSpec = z.object({
  tipo: z.literal("SEQUENCIA_FIGURAS"),
  descricaoAlt: z.string().min(5),
  forma: z.enum(["QUADRADO", "CIRCULO", "TRIANGULO"]).default("QUADRADO"),
  estagios: z
    .array(
      z.object({
        rotulo: z.string().min(1),
        colunas: z.number().int().min(1).max(8),
        linhas: z.number().int().min(1).max(6),
        total: z.number().int().min(1).max(48),
      }),
    )
    .min(2)
    .max(5),
});

export const instrumentoMedidaSpec = z.object({
  tipo: z.literal("INSTRUMENTO_MEDIDA"),
  descricaoAlt: z.string().min(5),
  instrumento: z.enum(["REGUA", "TERMOMETRO", "BALANCA"]),
  inicio: z.number().optional().default(0),
  fim: z.number().optional().default(15),
  valor: z.number().optional().default(5),
  unidade: z.string().optional().default("cm"),
  rotuloObjeto: z.string().optional(),
  ladoEsquerdo: z.string().optional(),
  ladoDireito: z.string().optional(),
});

export const cartazGraficoSpec = z.object({
  tipo: z.literal("CARTAZ_GRAFICO"),
  descricaoAlt: z.string().min(5),
  selo: z.string().optional(),
  titulo: z.string().min(1),
  subtitulo: z.string().optional(),
  destaques: z.array(z.string()).min(1).max(5),
  rodape: z.string().optional(),
});

export const ilustracaoSpecSchema = z.discriminatedUnion("tipo", [
  retaNumericaSpec,
  malhaQuadriculadaSpec,
  planoCartesianoSpec,
  figuraGeometricaSpec,
  solidoPlanificacaoSpec,
  relogioAnalogicoSpec,
  graficoColunasSpec,
  graficoLinhasSpec,
  graficoSetoresSpec,
  graficoPictoricoSpec,
  fracaoVisualSpec,
  cedulasMoedasSpec,
  sequenciaFigurasSpec,
  instrumentoMedidaSpec,
  cartazGraficoSpec,
]);

export type IlustracaoSpec = z.infer<typeof ilustracaoSpecSchema>;
