import type { RefObject } from "react";

export type PreviewCapture = () => string | undefined;
export type PreviewCaptureRef = RefObject<PreviewCapture | null>;
