export type PesapalEnvironment = "sandbox" | "live";

export function parsePesapalEnvironment(value: string | undefined): PesapalEnvironment {
  const normalized = (value ?? "sandbox").trim().toLowerCase();
  if (normalized !== "sandbox" && normalized !== "live") {
    throw new Error("Invalid PESAPAL_ENV. Set it to exactly 'sandbox' or 'live'.");
  }
  return normalized;
}