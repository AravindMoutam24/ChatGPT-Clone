"use client";

import { CustomAssistant } from "@/components/custom-assistant";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";

export const Assistant = () => {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 px-4 bg-white">
          <div className="flex items-center gap-3">
            <SidebarTrigger className="hover:bg-gray-100 p-2 rounded-lg" />
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">AI</span>
              </div>
              <h1 className="font-semibold text-lg text-gray-900">ChatAI</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 hidden md:block">AI Assistant</span>
          </div>
        </header>
        <CustomAssistant />
      </SidebarInset>
    </SidebarProvider>
  );
};
