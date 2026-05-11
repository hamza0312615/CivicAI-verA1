import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CivicAI | City Complaint Management",
  description: "AI-powered city complaint management system.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen flex flex-col bg-background text-foreground`}>
        <ThemeProvider defaultTheme="system" storageKey="civicai-theme">
          <header className="border-b border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-black/50 backdrop-blur-md sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
              <div className="font-bold text-xl tracking-tight">
                <a href="/" className="flex items-center gap-2">
                  <span className="text-blue-600 dark:text-blue-400">Civic</span>AI
                </a>
              </div>
              <nav className="hidden md:flex gap-6 items-center">
                <a href="/submit" className="text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Submit Issue</a>
                <a href="/track" className="text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Track</a>
                <a href="/admin" className="text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Admin Panel</a>
              </nav>
              <div className="flex items-center gap-2">
                <ThemeToggle />
              </div>
            </div>
          </header>
          <main className="flex-1 container mx-auto px-4 py-8">
            {children}
          </main>
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
