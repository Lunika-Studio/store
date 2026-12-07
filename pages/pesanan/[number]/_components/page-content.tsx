import Link from "next/link";
import { Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { formatCurrency } from "@/utils/number";
import { visibleOptions } from "@/utils/order-options";
import { formatCountdown, orderStatusLabel } from "@/utils/order";
import OrderProgress from "./order-progress";
import { usePageContext } from "../_context";

const date = (value: string) =>
  new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
const SERVICES: Record<string, string> = {
  REG: "Reguler",
  ECO: "Ekonomi",
  ND: "Next Day",
  SPS: "Super Speed",
  HALU: "Halu",
  BEST: "Best",
  REGPACK: "Reg Pack",
  BOSSPACK: "Boss Pack",
  JAGOPACK: "Jago Pack",
  ONEPACK: "One Pack",
};
const serviceName = (code: string) => {
  const label = SERVICES[code.toUpperCase()];
  return label ? `${label} (${code})` : code;
};
const COURIERS: Record<string, string> = {
  jne: "JNE",
  jnt: "J&T",
  sicepat: "SiCepat",
  anteraja: "AnterAja",
  lion: "Lion Parcel",
  ninja: "Ninja Xpress",
};

const PageContent = () => {
  const {
    order,
    loading,
    error,
    retry,
    seconds,
    busy,
    proofUrl,
    proofFile,
    proofPreview,
    chooseProof,
    submitPayment,
    copyLink,
  } = usePageContext();
  if (loading && !order)
    return (
      <p className="flex items-center gap-2 py-8" role="status">
        <Spinner className="size-5" />
        Memuat pesanan…
      </p>
    );
  if (!order)
    return (
      <section className="py-6">
        <h1 className="text-2xl font-bold">Pesanan belum bisa dibuka</h1>
        <p className="my-4 text-muted-foreground" role="alert">
          {error}
        </p>
        <Button onClick={retry}>Coba lagi</Button>
      </section>
    );
  const ended = order.status === "expired" || order.status === "cancelled";
  let statusMessage = "";
  if (order.status === "payment_verification")
    statusMessage =
      "Konfirmasi pembayaran diterima. Admin akan memeriksa pembayaran sebelum pesanan dikerjakan.";
  if (order.status === "in_production")
    statusMessage =
      "Pembayaran sudah diverifikasi. Pesananmu sedang dikerjakan.";
  if (order.status === "shipped")
    statusMessage =
      "Pesananmu sudah dikirim. Nomor resi ada di bagian pengiriman.";
  if (order.status === "completed")
    statusMessage = "Pesanan selesai. Terima kasih sudah memesan di Lunika.";
  if (order.status === "expired")
    statusMessage =
      "Batas waktu pembayaran sudah lewat. Pesanan ini tidak bisa dibayar lagi. Buat pesanan baru untuk melanjutkan.";
  if (order.status === "cancelled")
    statusMessage =
      "Pesanan ini dibatalkan. Jika sudah membayar, hubungi admin untuk pemeriksaan.";
  return (
    <div className="grid gap-5 pt-5 pb-8">
      <section className="rounded-md bg-secondary p-3">
        <p className="font-bold">Simpan tautan pesananmu</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Kamu memesan tanpa akun. Tautan ini memberi akses ke detail pesanan;
          simpan untuk mengecek progres nanti.
        </p>
        <Button className="mt-3 h-11" onClick={copyLink}>
          <Copy className="size-4" aria-hidden="true" />
          Salin tautan pesanan
        </Button>
      </section>
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight">
          {order.number}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Dipesan {date(order.createdAt)} WIB
        </p>
      </header>
      {error && (
        <div className="rounded-md border border-destructive p-3">
          <p role="alert" className="text-sm text-destructive">
            Status terbaru belum bisa dimuat. {error}
          </p>
          <Button className="mt-2" onClick={retry}>
            Coba lagi
          </Button>
        </div>
      )}
      {!ended && <OrderProgress order={order} />}
      {(order.status === "awaiting_payment" || ended) && (
        <Card className="gap-0 py-0 shadow-none">
          <CardContent className="p-4">
            <h2 className="text-lg font-bold">
              {orderStatusLabel(order.status)}
            </h2>
            {order.status === "awaiting_payment" && (
              <>
                <p className="mt-1 text-sm text-muted-foreground">
                  Pindai QRIS atau simpan gambarnya untuk dibuka dari aplikasi
                  pembayaran.
                </p>
                <p className="mt-4 text-center text-sm text-muted-foreground">
                  Total yang harus dibayar
                </p>
                <p className="text-center text-3xl font-extrabold">
                  {formatCurrency(order.total)}
                </p>
                <p className="mt-1 text-center text-sm text-muted-foreground">
                  Termasuk kode unik +Rp{" "}
                  {order.uniqueCode}. Bayar sesuai
                  total, jangan dibulatkan.
                </p>
                {seconds > 0 && (
                  <div className="my-4 grid justify-items-center gap-3">
                    <img
                      className="h-auto w-full max-w-64 rounded-md bg-white p-2"
                      src={order.qrisImagePath}
                      width={320}
                      height={320}
                      alt="QRIS pembayaran Lunika Studio"
                    />
                    <Button variant="secondary" className="h-11" asChild>
                      <a href={order.qrisImagePath} download="qris-lunika.png">
                        <Download className="size-4" aria-hidden="true" />
                        Simpan QRIS
                      </a>
                    </Button>
                  </div>
                )}
                <div className="mt-4 rounded-md bg-secondary p-3 text-center">
                  <p className="text-sm text-muted-foreground">
                    Sisa waktu pembayaran
                  </p>
                  <p
                    className="mt-1 text-3xl font-bold tabular-nums"
                    role="timer"
                    aria-label="Sisa waktu pembayaran"
                  >
                    {formatCountdown(seconds)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Sebelum {date(order.expiresAt)} WIB
                  </p>
                </div>
                <div className="mt-4 grid gap-2">
                  <Label htmlFor="payment-proof">
                    Bukti transfer <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="payment-proof"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={busy || seconds <= 0}
                    onChange={(event) =>
                      chooseProof(event.target.files?.[0] ?? null)
                    }
                  />
                  {proofPreview && (
                    <img
                      className="max-h-56 w-full rounded-md border object-contain"
                      src={proofPreview}
                      alt="Bukti transfer"
                    />
                  )}
                </div>
                <Button
                  className="mt-3 h-12 w-full"
                  onClick={submitPayment}
                  disabled={busy || seconds <= 0 || !proofFile}
                >
                  {busy ? "Mengirim bukti…" : "Kirim bukti pembayaran"}
                </Button>
                <p className="mt-2 text-xs text-muted-foreground">
                  Bayar dulu, lalu unggah screenshot bukti transfer. Pesanan
                  baru diproses setelah admin memeriksa pembayaran.
                </p>
              </>
            )}
            {statusMessage && (
              <p className="mt-2 text-sm text-muted-foreground" role="status">
                {statusMessage}
              </p>
            )}
            {ended && (
              <Button className="mt-4 h-11" asChild>
                <Link href="/">Lihat produk</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}
      {order.hasPaymentProof && order.status !== "awaiting_payment" && (
        <section>
          <h2 className="mb-2 font-bold">Bukti transfer</h2>
          {proofUrl ? (
            <a href={proofUrl} target="_blank" rel="noreferrer">
              <img
                className="max-h-72 w-full rounded-md border bg-white object-contain"
                src={proofUrl}
                alt="Bukti transfer pesanan"
              />
            </a>
          ) : (
            <p className="text-sm text-muted-foreground" role="status">
              Memuat bukti transfer…
            </p>
          )}
        </section>
      )}
      <section aria-labelledby="order-shipping">
        <h2 id="order-shipping" className="mb-2 font-bold">
          Pengiriman
        </h2>
        <div className="rounded-md border bg-card p-3 text-sm">
          <p className="font-bold">{order.customerName}</p>
          <p>{order.whatsapp}</p>
          <p className="mt-2 wrap-anywhere">{order.shippingAddress}</p>
          <dl className="mt-3 grid gap-1">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Ekspedisi</dt>
              <dd className="font-semibold">
                {COURIERS[order.courier] || order.courier.toUpperCase()}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Layanan</dt>
              <dd className="font-semibold">{serviceName(order.service)}</dd>
            </div>
          </dl>
          {order.trackingNumber && (
            <p className="mt-1 wrap-anywhere">
              Nomor resi: <strong>{order.trackingNumber}</strong>
            </p>
          )}
        </div>
      </section>
      <section aria-labelledby="order-items">
        <h2 id="order-items" className="mb-2 font-bold">
          Pesananmu
        </h2>
        <ul className="grid gap-2">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex gap-3 rounded-md border bg-card p-3 text-sm"
            >
              {item.image && (
                <img
                  className="h-28 w-21 shrink-0 rounded-md border bg-secondary object-cover"
                  src={item.image}
                  alt={`Desain ${item.name}`}
                  width={84}
                  height={112}
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3">
                  <p className="font-bold">{item.name}</p>
                  <p className="shrink-0 font-bold">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </p>
                </div>
                {item.summary && <p className="mt-1">{item.summary}</p>}
                <p className="text-muted-foreground">
                  {item.quantity} × {formatCurrency(item.unitPrice)}
                </p>
                <ul className="mt-2 text-muted-foreground">
                  {visibleOptions(item.options, item.customization).map((option) => (
                    <li key={option.label} className="flex items-center gap-2">
                      {option.color && (
                        <span
                          aria-hidden="true"
                          className="size-3 shrink-0 rounded-full border"
                          style={{ backgroundColor: option.color }}
                        />
                      )}
                      {option.label}: {option.value}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-md border bg-card p-3">
        <h2 className="mb-3 font-bold">Rincian pembayaran</h2>
        <dl className="grid gap-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt>Subtotal</dt>
            <dd>{formatCurrency(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Ongkir</dt>
            <dd>{formatCurrency(order.shippingCost)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Kode unik</dt>
            <dd>+ {formatCurrency(order.uniqueCode)}</dd>
          </div>
          <div className="flex justify-between gap-3 border-t pt-2 text-base font-bold">
            <dt>Total tagihan</dt>
            <dd>{formatCurrency(order.total)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
};
export default PageContent;
