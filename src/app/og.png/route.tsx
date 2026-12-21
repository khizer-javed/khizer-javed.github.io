import { readFileSync } from "node:fs";
import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";
import { hasHeadshot } from "@/lib/assets";

export const dynamic = "force-static";

// The home share image. A real file name, so GitHub Pages serves it as an image.
export function GET() {
  const photo = hasHeadshot && `data:image/jpeg;base64,${readFileSync("public/headshot.jpg", "base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1cbcb4", color: "#0b1f1e" }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "72px 0 72px 72px",
          }}
        >
          <div style={{ fontSize: 88, lineHeight: 1.02, letterSpacing: "-0.03em" }}>{profile.name}</div>
          <div style={{ fontSize: 38, lineHeight: 1.3 }}>{profile.headline}</div>
          <div style={{ fontSize: 30 }}>{profile.location}</div>
        </div>
        {photo && <img src={photo} alt="" width={630} height={630} />}
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
