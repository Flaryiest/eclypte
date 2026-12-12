import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from 'next-themes'
import { ClerkProvider } from '@clerk/nextjs'
import "./globals.css";

const neueMontreal = localFont({
  src: [
    { path: "../../public/fonts/PPNeueMontreal-Thin.otf", weight: "100" },
    { path: "../../public/fonts/PPNeueMontreal-Book.otf", weight: "400" },
    { path: "../../public/fonts/PPNeueMontreal-Italic.otf", weight: "400", style: "italic" },
    { path: "../../public/fonts/PPNeueMontreal-Medium.otf", weight: "500" },
    { path: "../../public/fonts/PPNeueMontreal-SemiBolditalic.otf", weight: "600", style: "italic" },
    { path: "../../public/fonts/PPNeueMontreal-Bold.otf", weight: "700" },
  ],
  variable: "--font-neue",
});

export const metadata: Metadata = {
  title: "Eclypte",
  description: "An AMV creator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning lang="en">
      <body className={neueMontreal.variable}>
        <ClerkProvider>
          <ThemeProvider attribute="data-theme" defaultTheme="dark" enableSystem={false}>
              {children}
          </ThemeProvider>     
        </ClerkProvider> 
        
      </body>
    </html>
  );
}
