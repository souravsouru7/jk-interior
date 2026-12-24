import localFont from "next/font/local";
import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ScrollToTop from "../components/ScrollToTop";
import LeadPopup from "../components/LeadPopup";
import HideOnHome from "../components/HideOnHome";
import JsonLd from "../components/JsonLd";
import { COMPANY, SITE } from "../lib/company";
import { siteSchema } from "../lib/schema";

// Marcellus and Urbanist, kept in the project so they never depend on reaching Google Fonts.
const display = localFont({ src: "./fonts/marcellus.woff2", weight: "400", variable: "--font-display", display: "swap", adjustFontFallback: "Times New Roman" });
const body = localFont({ src: "./fonts/urbanist.woff2", weight: "400 500", variable: "--font-body", display: "swap" });

export const metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "JK Interiors - Premium Interior Design Services",
    template: "%s | JK Interiors",
  },
  description: COMPANY.summary,
  authors: [{ name: "JK Interiors" }],
  openGraph: {
    type: "website",
    siteName: "JK Interiors",
    locale: "en_IN",
    images: ["/og-image.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  // Codes from Google Search Console and Bing Webmaster Tools, set as environment variables.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/jk-icon-192.png", type: "image/png", sizes: "192x192" }],
    apple: "/jk-icon-192.png",
  },
  manifest: "/manifest.json",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable}`}>
      <body>
        <JsonLd data={siteSchema} />
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-bone">
          <HideOnHome>
            <Header />
          </HideOnHome>
          <main className="flex-grow">{children}</main>
          <HideOnHome>
            <Footer />
          </HideOnHome>
        </div>
        <HideOnHome>
          <LeadPopup />
        </HideOnHome>
      </body>
    </html>
  );
}
