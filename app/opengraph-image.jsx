import { ImageResponse } from "next/og";

export const alt = "Krishi Nepal: agriculture guide to all 77 districts of Nepal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 90,
          background: "linear-gradient(135deg, #0b0717 0%, #2a1a5e 100%)",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 700 }}>Krishi Nepal</div>
        <div style={{ fontSize: 44, marginTop: 24, color: "#c4b5fd" }}>
          Crops, climate, soil and prices across 77 districts
        </div>
      </div>
    ),
    size
  );
}
