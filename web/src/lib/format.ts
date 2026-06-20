export const money = (v: number | string | undefined | null, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(Number(v ?? 0));

export const dateFmt = (s: string | undefined | null) =>
  s ? new Date(s).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "";

export const dateShort = (s: string | undefined | null) =>
  s ? new Date(s).toLocaleDateString("en-US", { dateStyle: "medium" }) : "";
