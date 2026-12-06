import type { NextApiRequest, NextApiResponse } from "next";
import Post from "api/post";
import { clientHeaders } from "api/client-headers";
import type { OrderDetail } from "@/types/order";
import {
  isOrderToken,
  sendOrderError,
  setOrderCookie,
  sameOrigin,
} from "./_session";

export const config = { api: { bodyParser: { sizeLimit: "1500kb" } } };

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).end();
    return;
  }
  if (!sameOrigin(req)) {
    res.status(403).end();
    return;
  }
  const token = req.headers["x-order-token"];
  const key = req.headers["idempotency-key"];
  const captcha = req.headers["x-turnstile-token"];
  if (
    !isOrderToken(token) ||
    typeof key !== "string" ||
    !/^[a-f0-9-]{36}$/i.test(key)
  ) {
    res
      .status(400)
      .json({ error: { message: "Permintaan pesanan tidak valid." } });
    return;
  }
  try {
    const result = await Post<{ order: OrderDetail }>({
      endpoint: "/v1/orders",
      body: req.body,
      headers: {
        "X-Order-Token": token,
        "Idempotency-Key": key,
        ...clientHeaders(req),
        ...(typeof captcha === "string" && captcha.length <= 2048
          ? { "X-Turnstile-Token": captcha }
          : {}),
      },
    });
    setOrderCookie(res, result.order.number, token);
    res.status(201).json(result);
  } catch (error) {
    sendOrderError(res, error);
  }
};
export default handler;
