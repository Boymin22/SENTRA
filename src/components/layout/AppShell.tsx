import type { ReactNode } from "react";
import type { SessionUser } from "@/types/api";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: ReactNode;
}) {
  return (
    <div className="flex h-dvh overflow-hidden bg-slate-100">
      <Sidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:pl-16">
        <Header user={user} />
        <main data-testid="app-main" className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">{children}</main>
      </div>
      <div
        id="toastNotification"
        className="hidden fixed bottom-5 right-5 z-[60] max-w-sm rounded-md bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-xl"
      >
        <span id="toastMessageText" />
      </div>
    </div>
  );
}
