import type { NextApiRequest, NextApiResponse } from "next";
import Get from "api/get";
import Post from "api/post";
import { clientHeaders } from "api/client-headers";
import {
  cookieName,
  isOrderNumber,
  isOrderToken,
  sendOrderError,
  setOrderCookie,
  sameOrigin,
} from "./_session";

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "POST" && !sameOrigin(req)) {
    res.status(403).end();
    return;
  }
  const parts = req.query.path;
  if (!Array.isArray(parts) || parts.length > 2 || !isOrderNumber(parts[0])) {
    res.status(404).end();
    return;
  }
  const [number, action] = parts;
  const readOnly = !action || action === "proof";
  if ((readOnly && req.method !== "GET") || (!readOnly && req.method !== "POST")) {
    res.setHeader("Allow", readOnly ? "GET" : "POST");
    res.status(405).end();
    return;
  }
  if (action && !["payment-submission", "proof-upload", "proof", "session", "share"].includes(action)) {
    res.status(404).end();
    return;
  }
  const token =
    action === "session" ? req.body?.token : req.cookies[cookieName(number)];
  if (!isOrderToken(token)) {
    res
      .status(401)
      .json({
        error: {
          message:
            "Akses pesanan tidak tersedia di perangkat ini. Buka tautan pesanan lengkap yang kamu simpan.",
        },
      });
    return;
  }
  const endpoint = `/v1/orders/${number}`;
  const headers = { "X-Order-Token": token, ...clientHeaders(req) };
  try {
    if (action === "payment-submission") {
      res
        .status(200)
        .json(
          await Post({
            endpoint: `${endpoint}/payment-submission`,
            body: { path: req.body?.path },
            headers,
          }),
        );
      return;
    }
    if (action === "proof") {
      res.status(200).json(await Get({ endpoint: `${endpoint}/payment-proof`, headers }));
      return;
    }
    if (action === "proof-upload") {
      res
        .status(200)
        .json(
          await Post({
            endpoint: `${endpoint}/payment-proof/upload-url`,
            body: { contentType: req.body?.contentType },
            headers,
          }),
        );
      return;
    }
    const result = await Get({ endpoint, headers });
    if (action === "session") setOrderCookie(res, number, token);
    res.status(200).json(action === "share" ? { token } : result);
  } catch (error) {
    sendOrderError(res, error);
  }
};
export default handler;
