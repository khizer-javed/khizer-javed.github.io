import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const dynamic = "force-static";

// The home share image. A real file name, so GitHub Pages serves it as an image.
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0b5a43",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 84, lineHeight: 1.05, letterSpacing: "-0.03em" }}>{profile.name}</div>
        <div style={{ fontSize: 46, lineHeight: 1.3, maxWidth: 900 }}>{profile.headline}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: "#cfe8de" }}>
          <div>{profile.availability}</div>
          <div>{profile.location}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
