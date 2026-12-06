import { useCallback, useRef } from "react";
import type { PreviewCapture } from "@/types/preview";

export const usePreviewSnapshot = () => {
  const captureRef = useRef<PreviewCapture | null>(null);
  const remembered = useRef<string | undefined>(undefined);
  const rememberPreview = useCallback(() => {
    remembered.current = captureRef.current?.();
  }, []);
  const getPreviewImage = useCallback((mode: "custom" | "photos") => {
    if (mode === "photos") return remembered.current;
    return captureRef.current?.();
  }, []);
  return { captureRef, rememberPreview, getPreviewImage };
};
