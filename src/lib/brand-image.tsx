import { ImageResponse } from "next/og";

export const brandBackground = "#0B0B0C";
export const brandAccent = "#E8B04A";

export function CameraReticle({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <path d="M9 23V9h14m18 0h14v14m0 18v14H41m-18 0H9V41" stroke={brandAccent} strokeWidth="3" />
      <circle cx="32" cy="32" r="2.5" fill={brandAccent} />
    </svg>
  );
}

export function reticleIcon(size: { width: number; height: number }) {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: brandBackground }}>
      <CameraReticle size={Math.round(size.width * 0.85)} />
    </div>,
    size,
  );
}
