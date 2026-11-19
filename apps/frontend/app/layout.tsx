import type { Metadata } from "next";
import "./globals.css";
import { ThemeLanguageProvider } from "@/context/ThemeLanguageContext";

export const metadata: Metadata = {
  title: "Irma Iryani - Portfolio",
  description:
    "Portfolio Irma Iryani - S1 Pendidikan Kimia Universitas Sriwijaya",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        {/* Prevent dark mode flash — apply saved theme before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var t = localStorage.getItem('theme');
                if (t === 'dark') document.documentElement.classList.add('dark');
              } catch(e) {}
              if ('scrollRestoration' in history) {
                history.scrollRestoration = 'manual';
              }
              window.scrollTo(0, 0);
            `,
          }}
        />
        {/* Structured Data: JSON-LD for Automated CV & Profile Extraction */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              "name": "Irma Iryani",
              "jobTitle": "Lulusan S1 Pendidikan Kimia",
              "alumniOf": {
                "@type": "CollegeOrUniversity",
                "name": "Universitas Sriwijaya",
                "sameAs": "https://unsri.ac.id",
              },
              "url": "https://irma-iryani.josapratama.com/",
              "email": "mailto:irmairyani698@gmail.com",
              "telephone": "0887437204107",
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Prabumulih",
                "addressRegion": "Sumatera Selatan",
                "addressCountry": "ID",
              },
              "knowsAbout": [
                "Pendidikan Kimia",
                "Microsoft Office",
                "Analisis Data",
                "Administrasi",
                "Google Workspace",
              ],
              "sameAs": [
                "https://facebook.com/Irma Iryani",
                "https://instagram.com/ynii_ir2",
                "https://tiktok.com/@lynne_29",
              ],
            }),
          }}
        />
      </head>
      <body>
        <ThemeLanguageProvider>{children}</ThemeLanguageProvider>
      </body>
    </html>
  );
}
