import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { badgeUrl, fetchAllPages } from "./queries";

describe("badgeUrl", () => {
  const old = process.env.NEXT_PUBLIC_SUPABASE_URL;
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abc.supabase.co";
  });
  afterEach(() => {
    if (old === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = old;
  });

  it("retorna null para vazio", () => {
    expect(badgeUrl(null)).toBeNull();
    expect(badgeUrl("")).toBeNull();
  });
  it("monta a URL pública", () => {
    expect(badgeUrl("a/b.png")).toBe(
      "https://abc.supabase.co/storage/v1/object/public/badges/a/b.png",
    );
  });
});

describe("fetchAllPages", () => {
  const fake = (total: number) => {
    const calls: [number, number][] = [];
    const fn = async (from: number, to: number) => {
      calls.push([from, to]);
      const n = Math.max(0, Math.min(to + 1, total) - from);
      return { data: Array.from({ length: n }, (_, i) => from + i), error: null };
    };
    return { fn, calls };
  };

  it("junta 2500 linhas em 3 chamadas", async () => {
    const { fn, calls } = fake(2500);
    const rows = await fetchAllPages(fn, "x");
    expect(rows).toHaveLength(2500);
    expect(calls).toHaveLength(3);
    expect(rows[2499]).toBe(2499);
  });

  it("com exatamente 1000 linhas faz uma 2a chamada vazia", async () => {
    const { fn, calls } = fake(1000);
    expect(await fetchAllPages(fn, "x")).toHaveLength(1000);
    expect(calls).toEqual([[0, 999], [1000, 1999]]);
  });

  it("lança erro claro", async () => {
    await expect(
      fetchAllPages(async () => ({ data: null, error: { message: "boom" } }), "eventos"),
    ).rejects.toThrow("Erro ao buscar eventos: boom");
  });
});
