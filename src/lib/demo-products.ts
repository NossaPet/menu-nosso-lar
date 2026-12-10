// DADOS DE DEMONSTRAÇÃO — NÃO SÃO PRODUTOS REAIS.
// Usados apenas na homepage enquanto o catálogo não tiver produtos publicados.
// Não são gravados na base de dados nem aparecem no painel administrativo.
export interface DemoProduct {
  id: string;
  name: string;
  reference: string;
  /** Padrão desenhado em CSS com os tokens da marca (não é fotografia). */
  pattern: { backgroundImage: string; backgroundSize: string; backgroundColor: string };
}

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: "demo-andaluz",
    name: "Mosaico Andaluz",
    reference: "DEMO-001",
    pattern: {
      backgroundColor: "var(--background)",
      backgroundImage: "repeating-conic-gradient(var(--ink) 0 25%, transparent 0 50%)",
      backgroundSize: "64px 64px",
    },
  },
  {
    id: "demo-sevilla",
    name: "Mosaico Sevilla",
    reference: "DEMO-002",
    pattern: {
      backgroundColor: "var(--ink)",
      backgroundImage:
        "radial-gradient(circle at 50% 50%, var(--brand) 0 26%, transparent 27%), radial-gradient(circle at 0 0, var(--background) 0 18%, transparent 19%), radial-gradient(circle at 100% 100%, var(--background) 0 18%, transparent 19%)",
      backgroundSize: "72px 72px",
    },
  },
  {
    id: "demo-granada",
    name: "Mosaico Granada",
    reference: "DEMO-003",
    pattern: {
      backgroundColor: "var(--background)",
      backgroundImage:
        "linear-gradient(45deg, var(--brand-deep) 25%, transparent 25%, transparent 75%, var(--brand-deep) 75%), linear-gradient(45deg, var(--brand-deep) 25%, transparent 25%, transparent 75%, var(--brand-deep) 75%)",
      backgroundSize: "56px 56px",
    },
  },
  {
    id: "demo-cordoba",
    name: "Mosaico Córdoba",
    reference: "DEMO-004",
    pattern: {
      backgroundColor: "var(--brand)",
      backgroundImage: "repeating-conic-gradient(var(--ink) 0 12.5%, transparent 0 25%)",
      backgroundSize: "80px 80px",
    },
  },
];
