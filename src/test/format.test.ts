import { describe, expect, it } from "vitest";

import {
  buildTelUrl,
  buildWhatsAppUrl,
  pickFloatingWhatsAppNumber,
  formatPrice,
  parseDecimalInput,
  productWhatsAppMessage,
  slugify,
} from "@/lib/format";

describe("price per box", () => {
  it("shows the price in euro with two decimals", () => {
    expect(formatPrice(85)).toBe("€ 85,00");
    expect(formatPrice(1250.5)).toBe("€ 1.250,50");
  });

  it("shows nothing when no price is registered", () => {
    expect(formatPrice(null)).toBeNull();
  });

  it("reads prices typed with comma or dot", () => {
    expect(parseDecimalInput("85,50")).toBe(85.5);
    expect(parseDecimalInput("0.80")).toBe(0.8);
    expect(parseDecimalInput("")).toBeNull();
    expect(parseDecimalInput("abc")).toBeNaN();
  });
});

describe("WhatsApp contact", () => {
  it("writes the product name and reference code in the message", () => {
    expect(productWhatsAppMessage("Sevilla", "NL-001")).toBe(
      "Olá! Tenho interesse no mosaico Sevilla, referência NL-001. Gostaria de obter mais informações.",
    );
  });

  it("opens a chat with the configured number and the encoded message", () => {
    const url = buildWhatsAppUrl("+351 912 345 678", productWhatsAppMessage("Sevilla", "NL-001"));
    expect(url).toBe(
      `https://wa.me/351912345678?text=${encodeURIComponent(
        "Olá! Tenho interesse no mosaico Sevilla, referência NL-001. Gostaria de obter mais informações.",
      )}`,
    );
  });

  it("has no link while no number is configured", () => {
    expect(buildWhatsAppUrl("", "Olá")).toBeNull();
    expect(buildTelUrl("")).toBeNull();
  });

  it("builds a phone link from the configured number", () => {
    expect(buildTelUrl("+351 912 345 678")).toBe("tel:+351912345678");
  });
});

describe("friendly addresses", () => {
  it("turns a product name into a clean address", () => {
    expect(slugify("Mosaico Áreas Externas — Modelo A")).toBe("mosaico-areas-externas-modelo-a");
  });
});

describe("floating WhatsApp rotation", () => {
  it("splits clicks 50/50 between the two numbers", () => {
    expect(pickFloatingWhatsAppNumber(0)).toBe("244929819770");
    expect(pickFloatingWhatsAppNumber(0.49)).toBe("244929819770");
    expect(pickFloatingWhatsAppNumber(0.5)).toBe("244929836105");
    expect(pickFloatingWhatsAppNumber(0.99)).toBe("244929836105");
  });
});
