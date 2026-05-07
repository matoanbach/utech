import type { Metadata } from "next"

import "@/app/globals.css"

export const metadata: Metadata = {
  title: "U Technology Document Automation Prototype",
  description: "Frontend-only prototype for automated product spec sheets and approval drawings."
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
