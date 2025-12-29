import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { SessionRestorer } from "@/components/auth/session-restorer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PuzzleTrainer",
  description: "Cognitive training for speed puzzlers",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "PuzzleTrainer",
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/icons/icon-192x192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                // Dark mode is default - apply it immediately to prevent flash
                // Check system preference and apply dark class
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

                // Default to dark mode unless user explicitly prefers light
                if (prefersLight && !prefersDark) {
                  // User prefers light mode - don't add dark class
                } else {
                  // Default to dark mode or user prefers dark
                  document.documentElement.classList.add('dark');
                }
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <SessionRestorer />
        {children}
        <Toaster position="bottom-center" richColors />
      </body>
    </html>
  );
}
