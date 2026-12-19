"use client";

export default function ErroGlobal({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          backgroundColor: "#f8fafc",
          color: "#1e293b",
          fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "420px",
            borderRadius: "16px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
            padding: "32px",
            textAlign: "center",
            boxShadow: "0 4px 20px rgba(15, 23, 42, 0.06)",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#0f172a" }}>
            Falha inesperada
          </h1>
          <p style={{ marginTop: "8px", fontSize: "14px", lineHeight: 1.5, color: "#64748b" }}>
            Não foi possível exibir a página. Tente recarregar em alguns instantes.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: "24px",
              minHeight: "44px",
              padding: "10px 20px",
              borderRadius: "12px",
              border: "none",
              backgroundColor: "#0e7490",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Recarregar
          </button>
        </div>
      </body>
    </html>
  );
}
