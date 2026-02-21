import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { SessionRestorer } from "@/components/auth/session-restorer";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SkipLink } from "@/components/shared/skip-link";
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
                // Story 8.3: FOUT Prevention - Apply theme before first paint
                // Read theme from localStorage (Zustand persist key: 'puzzletrainer-settings')
                try {
                  const settingsJson = localStorage.getItem('puzzletrainer-settings');
                  const theme = settingsJson ? JSON.parse(settingsJson).state?.theme : 'dark';

                  if (theme === 'system') {
                    // Follow OS preference
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                    if (prefersDark) {
                      document.documentElement.classList.add('dark');
                    }
                  } else if (theme === 'dark') {
                    // Explicit dark mode
                    document.documentElement.classList.add('dark');
                  }
                  // theme === 'light': Do nothing (light is the default without 'dark' class)
                } catch (e) {
                  // Fallback to dark mode default if localStorage read fails
                  document.documentElement.classList.add('dark');
                }
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <SkipLink />
        <ThemeProvider>
          <SessionRestorer />
          {children}
          <Toaster position="bottom-center" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
