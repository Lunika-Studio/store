import type { ServiceResult } from "@/types/api";
import type { CreateOrderInput, OrderDetail } from "@/types/order";

const request = async <T,>(
  url: string,
  init?: RequestInit,
): Promise<ServiceResult<T>> => {
  try {
    const response = await fetch(url, {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
    const body = await response.json();
    if (!response.ok)
      return {
        status: false,
        data: null,
        message:
          body.error?.message ||
          "Pesanan belum bisa diproses. Coba lagi sebentar.",
      };
    return { status: true, data: body as T, message: "" };
  } catch {
    return {
      status: false,
      data: null,
      message: "Pesanan belum bisa diproses. Periksa koneksi dan coba lagi.",
    };
  }
};
export const createOrder = (
  input: CreateOrderInput,
  key: string,
  token: string,
  captchaToken?: string | null,
) =>
  request<{ order: OrderDetail }>("/api/orders", {
    method: "POST",
    body: JSON.stringify(input),
    headers: {
      "Idempotency-Key": key,
      "X-Order-Token": token,
      ...(captchaToken ? { "X-Turnstile-Token": captchaToken } : {}),
    },
  });
export const getOrder = (number: string) =>
  request<{ order: OrderDetail }>(`/api/orders/${number}`);
export const restoreOrderSession = (number: string, token: string) =>
  request<{ order: OrderDetail }>(`/api/orders/${number}/session`, {
    method: "POST",
    body: JSON.stringify({ token }),
  });
export const requestProofUpload = (number: string, contentType: string) =>
  request<{ path: string; uploadUrl: string | null }>(
    `/api/orders/${number}/proof-upload`,
    { method: "POST", body: JSON.stringify({ contentType }) },
  );
export const submitOrderPayment = (number: string, path: string) =>
  request<{ order: OrderDetail }>(`/api/orders/${number}/payment-submission`, {
    method: "POST",
    body: JSON.stringify({ path }),
  });
export const uploadProofFile = async (uploadUrl: string, file: File) => {
  const form = new FormData();
  form.append("cacheControl", "3600");
  form.append("", file);
  try {
    const response = await fetch(uploadUrl, { method: "PUT", body: form });
    return response.ok;
  } catch {
    return false;
  }
};
export const getOrderProof = (number: string) =>
  request<{ url: string }>(`/api/orders/${number}/proof`);
export const getOrderShareToken = (number: string) =>
  request<{ token: string }>(`/api/orders/${number}/share`, {
    method: "POST",
    body: "{}",
  });
