import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { useRouter } from "next/router";
import {
  getOrder,
  restoreOrderSession,
  submitOrderPayment,
  requestProofUpload,
  getOrderProof,
  uploadProofFile,
  getOrderShareToken,
} from "@/services/order";
import type { OrderDetail } from "@/types/order";
import { compressProof } from "@/utils/image";

const MAX_PROOF_BYTES = 3145728;

interface OrderContextValue {
  order: OrderDetail | null;
  loading: boolean;
  error: string;
  seconds: number;
  busy: boolean;
  retry: () => void;
  proofUrl: string;
  proofFile: File | null;
  proofPreview: string;
  chooseProof: (file: File | null) => void;
  submitPayment: () => Promise<void>;
  copyLink: () => Promise<void>;
}
const PageContext = createContext<OrderContextValue | null>(null);
const PageContextProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const number =
    typeof router.query.number === "string" ? router.query.number : "";
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const locked = useRef(false);
  const accessToken = useRef("");
  const clock = useRef({ remaining: 0, received: 0 });
  const generation = useRef(0);
  const expiryChecked = useRef("");

  const accept = useCallback((next: OrderDetail) => {
    clock.current = {
      remaining: Math.max(
        0,
        Date.parse(next.expiresAt) - Date.parse(next.serverTime),
      ),
      received: performance.now(),
    };
    setSeconds(Math.ceil(clock.current.remaining / 1000));
    setOrder(next);
    setError("");
  }, []);
  const load = useCallback(
    async (initial = false) => {
      if (!/^LN\d{11,}$/.test(number)) {
        if (number) {
          setError("Nomor pesanan tidak valid.");
          setLoading(false);
        }
        return;
      }
      const current = ++generation.current;
      if (initial) setLoading(true);
      const result = accessToken.current
        ? await restoreOrderSession(number, accessToken.current)
        : await getOrder(number);
      if (current !== generation.current) return;
      setLoading(false);
      if (!result.status || !result.data) {
        setError(result.message);
        return;
      }
      accessToken.current = "";
      accept(result.data.order);
    },
    [number, accept],
  );
  useEffect(() => {
    if (!router.isReady) return;
    const fragment = window.location.hash.slice(1);
    if (/^[a-f0-9]{64}$/.test(fragment)) accessToken.current = fragment;
    if (window.location.hash)
      window.history.replaceState(null, "", window.location.pathname);
    void load(true);
    const poll = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 30000);
    const visible = () => {
      if (document.visibilityState === "visible") void load();
    };
    window.addEventListener("focus", visible);
    document.addEventListener("visibilitychange", visible);
    return () => {
      generation.current++;
      clearInterval(poll);
      window.removeEventListener("focus", visible);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [router.isReady, load]);
  useEffect(() => {
    if (!order || order.status !== "awaiting_payment") return;
    const tick = () =>
      setSeconds(
        Math.ceil(
          Math.max(
            0,
            clock.current.remaining -
              (performance.now() - clock.current.received),
          ) / 1000,
        ),
      );
    const timer = window.setInterval(tick, 1000);
    tick();
    return () => clearInterval(timer);
  }, [order]);
  useEffect(() => {
    if (
      order?.status === "awaiting_payment" &&
      seconds === 0 &&
      expiryChecked.current !== order.number
    ) {
      expiryChecked.current = order.number;
      void load();
    }
  }, [seconds, order, load]);
  const hasProof = order?.hasPaymentProof ?? false;
  useEffect(() => {
    if (!hasProof || !number) {
      setProofUrl("");
      return;
    }
    let active = true;
    void getOrderProof(number).then((result) => {
      if (active) setProofUrl(result.status && result.data ? result.data.url : "");
    });
    return () => {
      active = false;
    };
  }, [hasProof, number]);
  const chooseProof = useCallback((file: File | null) => {
    setProofPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return file ? URL.createObjectURL(file) : "";
    });
    setProofFile(file);
  }, []);
  const submitPayment = useCallback(async () => {
    if (
      !proofFile ||
      !order ||
      order.status !== "awaiting_payment" ||
      seconds <= 0 ||
      locked.current
    )
      return;
    locked.current = true;
    setBusy(true);
    try {
      if (!/^image\//.test(proofFile.type)) {
        toast.error("Pilih bukti pembayaran berupa gambar (JPG, PNG, atau WebP).");
        return;
      }
      const file = await compressProof(proofFile);
      if (file.size > MAX_PROOF_BYTES) {
        toast.error("Ukuran bukti pembayaran maksimal 3 MB.");
        return;
      }
      const target = await requestProofUpload(number, file.type);
      if (!target.status || !target.data?.uploadUrl) {
        toast.error(target.message || "Bukti bayar belum bisa diunggah. Coba lagi sebentar.");
        await load();
        return;
      }
      if (!(await uploadProofFile(target.data.uploadUrl, file))) {
        toast.error("Bukti pembayaran gagal diunggah. Periksa koneksi lalu coba lagi.");
        return;
      }
      const result = await submitOrderPayment(number, target.data.path);
      if (!result.status || !result.data) {
        toast.error(result.message);
        await load();
        return;
      }
      accept(result.data.order);
      chooseProof(null);
      toast.success("Bukti pembayaran diterima. Admin akan memeriksanya.");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }, [number, order, seconds, load, accept, proofFile, chooseProof]);
  const copyLink = useCallback(async () => {
    const result = await getOrderShareToken(number);
    if (!result.status || !result.data) {
      toast.error(result.message);
      return;
    }
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/pesanan/${number}#${result.data.token}`,
      );
      toast.success(
        "Tautan pesanan disalin. Simpan dan jangan bagikan ke orang lain.",
      );
    } catch {
      toast.error(
        "Tautan belum bisa disalin. Coba lagi dari browser yang mendukung clipboard.",
      );
    }
  }, [number]);
  return (
    <PageContext.Provider
      value={{
        order,
        loading,
        error,
        seconds,
        busy,
        retry: () => void load(true),
        proofUrl,
        proofFile,
        proofPreview,
        chooseProof,
        submitPayment,
        copyLink,
      }}
    >
      {children}
    </PageContext.Provider>
  );
};
export const usePageContext = () => {
  const value = useContext(PageContext);
  if (!value) throw new Error("Order provider required");
  return value;
};
export default PageContextProvider;
