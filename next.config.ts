import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // reactStrictMode dimatikan karena aplikasi ini memakai banyak manipulasi DOM
  // imperatif (lembar kerja F4, preview cetak, upload bukti) yang tidak idempotent.
  reactStrictMode: false,
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          // SAMEORIGIN, bukan DENY: editor PSPP memakai iframe same-origin.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;

// Aktifkan binding Cloudflare (D1, R2) saat `next dev` lokal.
// Baris di bawah butuh `wrangler` terpasang dan hanya jalan di dev.
if (process.env.NODE_ENV === "development") {
  import("@opennextjs/cloudflare").then(({ initOpenNextCloudflareForDev }) => {
    initOpenNextCloudflareForDev();
  });
}
