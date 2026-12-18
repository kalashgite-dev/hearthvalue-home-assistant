import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Bricolage_Grotesque, DM_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});
const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dmmono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HearthValue — House Price Prediction by Kalash Gite",
  description:
    "Estimate the worth of any home from location and property features using a tuned Gradient Boosting model. Python · NumPy · Pandas · Scikit-learn · Matplotlib.",
  authors: [{ name: "Kalash Gite" }],
  creator: "Kalash Gite",
  publisher: "Kalash Gite",
  other: { copyright: "© 2026 Kalash Gite. All rights reserved." },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${dmMono.variable}`}>
      <body className="min-h-screen">
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
