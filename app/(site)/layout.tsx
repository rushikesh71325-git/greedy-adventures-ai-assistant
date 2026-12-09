import type { ReactNode } from "react";
import { ChatFab } from "@/components/ChatFab";
import { ChatProvider } from "@/components/ChatProvider";
import { ChatWidget } from "@/components/ChatWidget";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <ChatProvider>
      {children}
      <ChatFab />
      <ChatWidget />
    </ChatProvider>
  );
}
