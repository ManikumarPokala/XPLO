import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "XPLO — AI Gaming Mentor & Learning Platform",
  description:
    "Your journey. Your game. Your next level. Personalized gaming learning roadmaps, lessons, quests, quizzes, and DeepSeek-powered AI mentoring.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0B0D14] font-sans text-slate-50 antialiased xplo-grid-bg">
        {children}
      </body>
    </html>
  );
}
