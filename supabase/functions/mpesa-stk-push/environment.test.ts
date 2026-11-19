import { assertEquals, assertThrows } from "https://deno.land/std@0.190.0/testing/asserts.ts";
import { parseMpesaEnvironment } from "./environment.ts";

Deno.test("M-Pesa environment defaults safely to sandbox", () => {
  assertEquals(parseMpesaEnvironment(undefined), "sandbox");
});

Deno.test("M-Pesa environment accepts production explicitly", () => {
  assertEquals(parseMpesaEnvironment("production"), "production");
});

Deno.test("M-Pesa environment rejects credential-like or unknown values", () => {
  assertThrows(() => parseMpesaEnvironment("not-a-valid-environment"), Error, "Invalid MPESA_ENV");
});