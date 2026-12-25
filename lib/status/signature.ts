import { createHmac, timingSafeEqual } from "node:crypto";

export function sign(secret: string, body: string): string {
  return createHmac("sha256", secret).update(body).digest("hex");
}

export function verify(secret: string, body: string, signature: string): boolean {
  const want = Buffer.from(sign(secret, body));
  const got = Buffer.from(signature);
  return want.length === got.length && timingSafeEqual(want, got);
}
