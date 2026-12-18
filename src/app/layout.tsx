import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppNavigation } from "@/components/AppNavigation";
import { ClubhouseSymbols } from "@/components/ClubhouseArt";
import { NavigationContext } from "@/components/NavigationContext";
import { historicalLeagueData } from "@/lib/data/historicalLeagueData";
import { navigationIndex } from "@/lib/clubhouseNavigation";
import "./globals.css";
import "./clubhouse.css";

const index = navigationIndex(historicalLeagueData);

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "League Vault | Fantasy League History",
  description: "Historical records dashboard for a fantasy football league.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClubhouseSymbols />
        <NavigationContext index={index}>
          <AppNavigation index={index} />
          {children}
        </NavigationContext>
      </body>
    </html>
  );
}
