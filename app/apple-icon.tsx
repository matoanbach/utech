import { ImageResponse } from "next/og"

export const size = {
  width: 180,
  height: 180
}

export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          height: "100%",
          width: "100%",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 42,
          background: "linear-gradient(180deg, #111827 0%, #0f172a 100%)",
          boxSizing: "border-box",
          border: "8px solid rgba(251, 176, 64, 0.28)",
          color: "#fbb040",
          fontSize: 82,
          fontWeight: 800,
          letterSpacing: -6,
          fontFamily: "Arial, sans-serif"
        }}
      >
        UT
      </div>
    ),
    size
  )
}
