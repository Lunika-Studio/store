import type { CreateOrderInput, OrderStatus } from "@/types/order";

const ATTEMPT_KEY = "lunika-order-attempt-v1";
export const ORDER_STEPS = [
  { status: "awaiting_payment", label: "Menunggu Pembayaran" },
  { status: "payment_verification", label: "Verifikasi Pembayaran" },
  { status: "in_production", label: "Proses Pengerjaan" },
  { status: "shipped", label: "Dikirim" },
  { status: "completed", label: "Selesai" },
] as const;
export const orderStatusLabel = (status: OrderStatus) =>
  ORDER_STEPS.find((step) => step.status === status)?.label ||
  (status === "expired" ? "Kedaluwarsa" : "Dibatalkan");
/** Total panjang snapshot yang dikirim per pesanan; sisanya dilewati (pesanan tetap dibuat, gambar barang memakai foto produk). */
const PREVIEW_BUDGET = 900_000;
const PREVIEW_MAX = 200_000;
export const withPreviews = <T extends { previewImage?: string }>(items: T[]) => {
  let used = 0;
  return items.map(item => {
    const image = item.previewImage;
    if (!image || image.length > PREVIEW_MAX || used + image.length > PREVIEW_BUDGET) return null;
    used += image.length;
    return image;
  });
};
export const checkoutAttempt = async (
  input: CreateOrderInput,
): Promise<{ key: string; token: string; signature: string }> => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify(input)),
  );
  const signature = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  try {
    const saved = JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) || "null");
    if (
      saved?.signature === signature &&
      typeof saved.key === "string" &&
      /^[a-f0-9-]{36}$/i.test(saved.key) &&
      typeof saved.token === "string" &&
      /^[a-f0-9]{64}$/.test(saved.token)
    )
      return saved;
  } catch {
    /* Permintaan baru menggantikan data percobaan yang tidak terbaca. */
  }
  const attempt = {
    key: crypto.randomUUID(),
    token: Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join(""),
    signature,
  };
  sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt));
  return attempt;
};
export const clearCheckoutAttempt = () => {
  try {
    sessionStorage.removeItem(ATTEMPT_KEY);
  } catch {}
};
export const formatCountdown = (seconds: number) => {
  const value = Math.max(0, Math.floor(seconds));
  return [Math.floor(value / 3600), Math.floor((value % 3600) / 60), value % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
};
