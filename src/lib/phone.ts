/** Brazilian numbers accept DDD + number, or the same number prefixed with 55. */
export function normalizePhone(value: string): string | null {
  const digits = value.replace(/\D/g, "");
  if (!digits) return null;
  if (value.trim().startsWith("+") && !digits.startsWith("55")) {
    return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  }
  const hasCountryCode = digits.startsWith("55") && (value.trim().startsWith("+") || digits.length > 11);
  const local = hasCountryCode ? digits.slice(2) : digits;
  return /^[1-9]\d{9,10}$/.test(local) ? `+55${local}` : null;
}

export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  if (value.trim().startsWith("+") && !digits.startsWith("55")) return `+${digits}`;
  const hasCountryCode = digits.startsWith("55") && (value.trim().startsWith("+") || digits.length > 11);
  const local = hasCountryCode ? digits.slice(2) : digits;
  const prefix = hasCountryCode ? "+55 " : "";
  // Keep overlong input visible so validation rejects it rather than truncating it.
  if (local.length > 11) return value;
  if (!local) return prefix.trim();
  if (local.length <= 2) return `${prefix}(${local}`;
  const split = local.length > 10 ? 7 : 6;
  return `${prefix}(${local.slice(0, 2)}) ${local.slice(2, split)}${local.length > split ? `-${local.slice(split)}` : ""}`;
}