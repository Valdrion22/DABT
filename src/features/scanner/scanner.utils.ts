import type { ParsedQrCode } from "./scanner.types";

const CARD_PREFIX = "DABT:CARD:";

export function parseQrCode(raw: string): ParsedQrCode {
  const value = raw.trim();

  if (value.startsWith(CARD_PREFIX)) {
    return {
      raw: value,
      cardId: value.slice(CARD_PREFIX.length),
      token: value,
    };
  }

  return {
    raw: value,
    cardId: null,
    token: value || null,
  };
}

export function isUuid(value: string | null | undefined): value is string {
  return Boolean(
    value &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value),
  );
}
