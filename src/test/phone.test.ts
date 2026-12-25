import { formatPhone, normalizePhone } from "@/lib/phone";

describe("telefone do cliente", () => {
  test.each(["5535988183184", "+5535988183184", "35988183184", "(35) 98818-3184", "+55 (35) 98818-3184"])("aceita %s com ou sem 55", (input) => {
    expect(normalizePhone(input)).toBe("+5535988183184");
    expect(formatPhone(input)).toBe(input.replace(/\D/g, "").length > 11 ? "+55 (35) 98818-3184" : "(35) 98818-3184");
  });
  test("aceita telefone fixo com DDD", () => {
    expect(normalizePhone("3532183184")).toBe("+553532183184");
    expect(formatPhone("3532183184")).toBe("(35) 3218-3184");
  });
  test("não confunde DDD 55 com o código do país", () => {
    expect(normalizePhone("55988183184")).toBe("+5555988183184");
  });
  test.each(["", "35", "3598818", "03598818318", "553598818318400"])("rejeita número incompleto ou inválido %s", (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
  test("preserva números internacionais explícitos", () => {
    expect(normalizePhone("+1 (202) 555-0123")).toBe("+12025550123");
    expect(formatPhone("+1 (202) 555-0123")).toBe("+12025550123");
  });
  test("mantém o código 55 ao digitar progressivamente", () => {
    let value = "";
    for (const digit of "5535988183184") value = formatPhone(value + digit);
    expect(value).toBe("+55 (35) 98818-3184");
    expect(normalizePhone(value)).toBe("+5535988183184");
    expect(normalizePhone("+55 (35) 98818-31")).toBeNull();
  });
});