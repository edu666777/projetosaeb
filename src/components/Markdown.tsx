import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

/**
 * Protege valores monetários brasileiros (ex.: "R$ 50,00 ... R$ 18,50") para que o parser
 * de LaTeX ($...$) não interprete dois "R$" na mesma frase como fórmula matemática.
 */
function protegerMoedaBrasileira(texto: string): string {
  return texto.replace(/(?<!\\)R\$(?=\s?\d)/g, "R\\$");
}

/** Renderiza Markdown + fórmulas matemáticas (KaTeX) dos itens e micro-aulas com segurança (sem HTML bruto). */
export function Markdown({ children }: { children: string | null | undefined }) {
  if (!children) return null;
  const seguro = protegerMoedaBrasileira(children);
  return (
    <div className="conteudo-item">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[
          [rehypeKatex, { strict: false, throwOnError: false, trust: false, maxSize: 10, maxExpand: 100 }],
        ]}
        components={{
          a: ({ children: linkChildren, href, ...props }) => (
            <a {...props} href={href} rel="noopener noreferrer" target="_blank">
              {linkChildren}
            </a>
          ),
        }}
        skipHtml
      >
        {seguro}
      </ReactMarkdown>
    </div>
  );
}
