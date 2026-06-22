import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aether AI",
  description: "The most powerful AI ever deployed in talent acquisition",
  icons: {
    icon: "/icon.svg",
  },
};

import "@fontsource/geist-sans";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased min-h-full flex flex-col bg-background text-foreground">
        <div className="relative z-10 flex flex-col flex-1">
          {children}
        </div>
      </body>
    </html>
  );
}
