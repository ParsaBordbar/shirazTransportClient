import type { LineId } from "../types/type";
import { toPersianDigits } from "./toPersianDigits";

export function getLineFaLabel(lineId: LineId, persianDigits = true): string {
  const match = /^line\s*(\d+)$/i.exec(String(lineId).trim());
  const number = match ? match[1] : lineId;

  return `خط ${persianDigits ? toPersianDigits(number) : number}`;
}
