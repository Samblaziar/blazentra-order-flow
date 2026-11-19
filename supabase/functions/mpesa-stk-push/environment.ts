export type MpesaEnvironment = "sandbox" | "production";

export function parseMpesaEnvironment(value: string | undefined): MpesaEnvironment {
  const normalized = (value ?? "sandbox").trim().toLowerCase();
  if (normalized !== "sandbox" && normalized !== "production") {
    throw new Error("Invalid MPESA_ENV. Set it to exactly 'sandbox' or 'production'.");
  }
  return normalized;
}