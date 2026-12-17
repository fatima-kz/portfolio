import React from "react";
import type { Metadata } from "next";
import "@fontsource-variable/work-sans";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import VoiceAgent from "./components/VoiceAgent";
import GlassHand from "./components/glass/GlassHand";

export const metadata: Metadata = {
  title: "Fatima Khalid | Software Developer",
  description: "Professional portfolio showcasing software development projects, skills, and experience in web development and AI integration.",
  keywords: ["software developer", "web developer", "portfolio", "MERN stack", "AI integration", "Next.js", "React"],
  authors: [{ name: "Fatima Khalid" }],
  creator: "Fatima Khalid",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="font-sans antialiased text-ink">
        {/* The pane of satin glass, with someone standing behind it */}
        <div aria-hidden className="glass-backdrop" />
        <GlassHand />
        <div aria-hidden className="glass-sheen" />

        <Navbar />
        <main className="relative z-10">{children}</main>
        <Footer />
        <VoiceAgent />

        <div aria-hidden className="glass-grain" />
      </body>
    </html>
  );
}
