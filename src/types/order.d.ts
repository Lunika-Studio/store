import type { CheckoutAddress } from "./shipping";

export type OrderCustomization =
  | {
      kind: "clicker";
      text: string;
      keyFilamentId: string;
      housingFilamentId: string;
      letterFilamentId: string;
    }
  | {
      kind: "name";
      text: string;
      fontKey: "fredoka" | "pacifico" | "lobster" | "anton" | "bangers";
      bodyFilamentId: string;
      fontFilamentId: string;
    }
  | {
      kind: "character";
      text: string;
      characterKey: string;
      characterLabel: string;
      /** Warna ikut karakter (heksadesimal huruf kecil), bukan filament. */
      colors: { house: string; keycap: string; letter: string };
    };
export type OrderStatus =
  | "awaiting_payment"
  | "payment_verification"
  | "in_production"
  | "shipped"
  | "completed"
  | "expired"
  | "cancelled";
export interface OrderItem {
  id: string;
  productSlug: string;
  name: string;
  summary: string;
  options: { label: string; value: string; color?: string }[];
  customization: OrderCustomization | null;
  unitPrice: number;
  quantity: number;
  image: string | null;
}
export interface OrderDetail {
  number: string;
  status: OrderStatus;
  createdAt: string;
  expiresAt: string;
  serverTime: string;
  customerName: string;
  whatsapp: string;
  email: string | null;
  shippingAddress: string;
  destination: CheckoutAddress["destination"];
  location: CheckoutAddress["location"] | null;
  courier: string;
  service: string;
  trackingNumber: string | null;
  subtotal: number;
  shippingCost: number;
  uniqueCode: number;
  total: number;
  qrisImagePath: string;
  hasPaymentProof: boolean;
  paymentSubmittedAt: string | null;
  paidAt: string | null;
  items: OrderItem[];
  history: { status: OrderStatus; createdAt: string; note: string }[];
}
export interface CreateOrderInput {
  address: CheckoutAddress;
  items: {
    slug: string;
    quantity: number;
    customization: OrderCustomization | null;
    /** Snapshot desain (data URL gambar) dari keranjang; server menyimpannya sebagai gambar barang di pesanan dan email. */
    previewImage?: string;
  }[];
  shipping: { courierCode: string; service: string };
  expectedTotal: number;
}
