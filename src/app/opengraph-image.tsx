import { ImageResponse } from "next/og";

export const alt = "Vauclère, perfumería mineral de Grasse";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "80px 96px",
          background: "#d8ddd9",
          color: "#1c2627",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, letterSpacing: -2 }}>Vauclère</div>
          <div style={{ fontSize: 40, marginTop: 24, color: "#48564b" }}>La piedra también tiene perfume.</div>
        </div>
        <svg width="220" height="300" viewBox="0 0 22 30">
          <polygon points="7,3 11,1 15,3 15,7 7,7" fill="#6f6c66" />
          <rect x="9" y="7" width="4" height="3" fill="#8d9590" />
          <polygon points="4,10 18,10 19,29 3,29" fill="#1c2627" />
          <polygon points="5,16 17,16 17.6,27 4.4,27" fill="#7a2333" />
        </svg>
      </div>
    ),
    size,
  );
}
