import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "SENTRA - Sistem Elektronik Pelayanan Pelanggaran dan Penyelesaian Sengketa | Bawaslu Kota Pasuruan",
  description:
    "Portal internal petugas Bawaslu Kota Pasuruan untuk pencatatan laporan, " +
    "registrasi sengketa, serta pengelolaan arsip dokumen secara terstruktur.",
  applicationName: "SENTRA Bawaslu Kota Pasuruan",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <head>
        {/* Font & ikon dipakai di seluruh antarmuka */}
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
      </head>
      <body className="antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('sentra_theme')==='dark')document.body.classList.add('theme-dark');}catch(e){}",
          }}
        />
        {children}
      </body>
    </html>
  );
}
