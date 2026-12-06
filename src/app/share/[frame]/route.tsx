import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { preview } from "@/content/site";
import { brandAccent, brandBackground, CameraReticle } from "@/lib/brand-image";
import { routes } from "@/lib/seo";

export function generateStaticParams() {
  return routes.map(({ frame }) => ({ frame }));
}

export async function GET(_request: Request, { params }: RouteContext<"/share/[frame]">) {
  const { frame } = await params;
  const page = routes.find((item) => item.frame === frame);
  if (!page) return new Response(null, { status: 404 });

  const font = await readFile(join(process.cwd(), "src/assets/Fraunces.ttf"));
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "center",
      width: "100%", height: "100%", padding: 84, background: brandBackground, color: "#EFEBE3", fontFamily: "Fraunces",
    }}>
      <div style={{ position: "absolute", top: 71, right: 76, display: "flex" }}>
        <CameraReticle size={84} />
      </div>
      <div style={{ color: brandAccent, fontSize: 28, marginBottom: 28 }}>{preview.label}</div>
      <div style={{ maxWidth: 960, fontSize: 82, lineHeight: 1.06 }}>{page.title}</div>
      <div style={{ maxWidth: 925, color: "#C5C0B7", fontSize: 34, lineHeight: 1.28, marginTop: 28 }}>{page.description}</div>
    </div>,
    {
      width: 1200, height: 630,
      fonts: [{ name: "Fraunces", data: font, style: "normal", weight: 400 }],
    },
  );
}
