import type { RefObject } from "react";

/** Tangkapan tampilan 3D sebagai data URL JPEG; tanpa ukuran = potret 480×640 (keranjang dan email). */
export type PreviewCapture = (size?: { width: number; height: number; transparent?: boolean }) => string | undefined;
export type PreviewCaptureRef = RefObject<PreviewCapture | null>;
