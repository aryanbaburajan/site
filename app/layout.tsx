import "./globals.css";
import { satoshi } from "./fonts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.aryanbaburajan.com"),
  title: "Aryan Baburajan",
  description:
    "I'm a 19-year-old graphics / systems programmer. I have been programming since I was 9, with a deep passion for building complex systems from scratch and understanding their architecture",
  openGraph: {
    title: "Aryan Baburajan",
    description: "Graphics and systems programmer building software from scratch.",
    type: "website",
    images: [{ url: "/banner.png", width: 1672, height: 941, alt: "A plane wing against a starry sky" }],
  },
  twitter: { card: "summary_large_image", images: ["/banner.png"] },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`m-0 p-0 min-h-screen flex justify-center ${satoshi.className}`}>
        <div className="w-full max-w-xl px-6 mb-40">{children}</div>
      </body>
    </html>
  );
}
