import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "ASTra",
  description: "AST-Based JavaScript Plagiarism Detection",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-gray-200 antialiased min-h-screen flex flex-col items-stretch">
        <Navbar />
        <div className="flex flex-1 w-full relative">
          <Sidebar />
          <main className="flex-1 container mx-auto px-4 py-4 md:px-8 w-full max-w-full lg:max-w-[calc(100%-16rem)]">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
