import type { NextApiRequest, NextApiResponse } from "next";
import axios from "axios";

export const isOrderNumber = (number: string) =>
  /^LN\d{11,}$/.test(number);
export const isOrderToken = (token: unknown): token is string =>
  typeof token === "string" && /^[a-f0-9]{64}$/.test(token);
export const cookieName = (number: string) => `lunika-order-${number}`;
export const sameOrigin = (req: NextApiRequest) => {
  if (!req.headers.origin) return true;
  try {
    return new URL(req.headers.origin).host === req.headers.host;
  } catch {
    return false;
  }
};
export const setOrderCookie = (
  res: NextApiResponse,
  number: string,
  token: string,
) => {
  res.setHeader(
    "Set-Cookie",
    `${cookieName(number)}=${token}; Path=/api/orders/${number}; HttpOnly; SameSite=Lax; Max-Age=31536000${process.env.NODE_ENV === "production" ? "; Secure" : ""}`,
  );
};
export const sendOrderError = (res: NextApiResponse, error: unknown) => {
  if (axios.isAxiosError(error) && error.response) {
    res.status(error.response.status).json(error.response.data);
    return;
  }
  res
    .status(502)
    .json({
      error: { message: "Pesanan belum bisa diproses. Coba lagi sebentar." },
    });
};
