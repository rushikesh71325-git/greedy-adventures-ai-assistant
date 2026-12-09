import type { Metadata } from "next";
import localFont from "next/font/local";
import { ChatFab } from "@/components/ChatFab";
import { ChatProvider } from "@/components/ChatProvider";
import { ChatWidget } from "@/components/ChatWidget";
import "./globals.css";

const inter = localFont({
  src: "../public/fonts/07c7676b89ed2778-s.p.45535valc9rzk.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const leagueGothic = localFont({
  src: "../public/fonts/288a0f1231bf1414-s.p.2kkly7f0zz5fa.woff2",
  variable: "--font-league-gothic",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Greedy Adventures — Find your kind of adventure",
  description: "Skydive around the world",
  // icons: {
  //   icon: "favicon.ico",
  // },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${leagueGothic.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <ChatProvider>
          {children}
          <ChatFab />
          <ChatWidget />
        </ChatProvider>
      </body>
    </html>
  );
}
