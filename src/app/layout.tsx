import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const text = Instrument_Sans({ variable: "--font-text", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "RSGrills | West African catering in Peterborough", template: "%s | RSGrills" },
  description: "Jollof, soups, grills and party trays, cooked in Peterborough for 10 to 200 guests. Order online for delivery or pickup.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
