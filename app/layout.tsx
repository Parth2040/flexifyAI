import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PostHogProvider } from "./providers";
import Analytics from "@/components/Analytics";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fafafa",
};

const inter = Inter({
  variable: "--font-inter-var",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "flexify ai — Picture yourself anywhere. Generated in seconds.",
  description:
    "Upload a selfie and get back a realistic photo of yourself in front of landmarks, supercars, yachts, and private jets. No travel required.",
  keywords: [
    "AI image generation",
    "photo manipulation",
    "lifestyle photos",
    "AI selfie",
    "virtual travel",
    "AI photoshoot",
  ],
  openGraph: {
    title: "flexify ai — Picture yourself anywhere.",
    description:
      "Realistic AI lifestyle photos of you. Private jets, landmarks, supercars — your face, any backdrop.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "flexify ai — Picture yourself anywhere.",
    description:
      "Realistic AI lifestyle photos of you. Your face, any backdrop.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      // Browser extensions (e.g. ExamClutch) add attributes to <html>; ignore them.
      suppressHydrationWarning
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PostHogProvider>
          <Analytics />
          {children}
        </PostHogProvider>
      </body>
    </html>
  );
}
