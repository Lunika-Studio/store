import { useCallback, useRef, useState } from "react";
import type { PreviewCapture } from "@/types/preview";

// Gambar untuk dibagikan: lanskap 4:3 dengan latar transparan (PNG) agar menyatu dengan latar kartu pratinjau tautan.
const WIDE_SIZE = { width: 800, height: 600, transparent: true };

export const usePreviewSnapshot = () => {
  const captureRef = useRef<PreviewCapture | null>(null);
  const remembered = useRef<string | undefined>(undefined);
  const rememberedWide = useRef<string | undefined>(undefined);
  // Salinan state dari snapshot terakhir agar thumbnail "3D" di mode foto bisa menampilkan desain.
  const [rememberedImage, setRememberedImage] = useState<string | undefined>(undefined);
  const rememberPreview = useCallback(() => {
    remembered.current = captureRef.current?.();
    rememberedWide.current = captureRef.current?.(WIDE_SIZE);
    setRememberedImage(remembered.current);
  }, []);
  const getPreviewImage = useCallback((mode: "custom" | "photos") => {
    if (mode === "photos") return remembered.current;
    return captureRef.current?.();
  }, []);
  const getShareImage = useCallback((mode: "custom" | "photos") => {
    if (mode === "photos") return rememberedWide.current;
    return captureRef.current?.(WIDE_SIZE);
  }, []);
  return { captureRef, rememberPreview, getPreviewImage, getShareImage, rememberedImage };
};
