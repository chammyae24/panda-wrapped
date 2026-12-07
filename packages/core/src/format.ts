export type Lang = "en" | "my";

const MY_DIGITS = "၀၁၂၃၄၅၆၇၈၉";
export const toMyDigits = (s: string) => s.replace(/\d/g, (d) => MY_DIGITS[Number(d)]!);

export function formatNumber(n: number, lang: Lang = "en"): string {
  const s = Math.round(n).toLocaleString("en-US");
  return lang === "my" ? toMyDigits(s) : s;
}

export function formatMMK(n: number, lang: Lang = "en"): string {
  return lang === "my" ? `${formatNumber(n, "my")} ကျပ်` : `${formatNumber(n)} Ks`;
}

export function hourLabel(h: number): string {
  const suffix = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12} ${suffix}`;
}
