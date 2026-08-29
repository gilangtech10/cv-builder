import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AiSettingsDialog } from "@/components/ai/ai-settings-dialog";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI CV Builder",
  description:
    "Build ATS-friendly, tailored CVs with AI assistance. Structured JSON resume data, multiple templates, live preview, ATS scoring, PDF/DOCX export.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
        <AiSettingsDialog />
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
