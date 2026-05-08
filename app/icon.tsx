import { ImageResponse } from "next/og"

export const size = {
  width: 64,
  height: 64
}

export const contentType = "image/png"

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          height: "100%",
          width: "100%",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 18,
          background: "linear-gradient(180deg, #111827 0%, #0f172a 100%)",
          boxSizing: "border-box",
          border: "3px solid rgba(251, 176, 64, 0.28)",
          color: "#fbb040",
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: -2,
          fontFamily: "Arial, sans-serif"
        }}
      >
        UT
      </div>
    ),
    size
  )
}
