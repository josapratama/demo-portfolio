import type { Metadata } from "next";
import "./globals.css";
import { ThemeLanguageProvider } from "@/context/ThemeLanguageContext";

export const metadata: Metadata = {
  title: "Demo Portfolio - Portfolio",
  description:
    "Portfolio Demo Portfolio - S1 Teknik Informatika Universitas Demo Nusantara",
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
              "name": "Demo Portfolio",
              "jobTitle": "Lulusan S1 Teknik Informatika",
              "alumniOf": {
                "@type": "CollegeOrUniversity",
                "name": "Universitas Demo Nusantara",
                "sameAs": "https://unsri.ac.id",
              },
              "url": "https://demo-portfolio.josapratama.com/",
              "email": "mailto:demo@example.com",
              "telephone": "081234567890",
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Jakarta",
                "addressRegion": "Sumatera Selatan",
                "addressCountry": "ID",
              },
              "knowsAbout": [
                "Teknik Informatika",
                "Microsoft Office",
                "Analisis Data",
                "Administrasi",
                "Google Workspace",
              ],
              "sameAs": [
                "https://facebook.com/Demo Portfolio",
                "https://instagram.com/demo_portfolio",
                "https://tiktok.com/@demoportfolio",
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
