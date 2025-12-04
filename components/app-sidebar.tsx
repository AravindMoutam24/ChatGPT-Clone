import * as React from "react"
import { MessagesSquare, ExternalLink } from "lucide-react"
import Link from "next/link"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarGroup,
  SidebarGroupContent,
} from "@/components/ui/sidebar"
import { CustomThreadList } from "./custom-thread-list"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar {...props} className="border-r border-border/40">
      <SidebarHeader className="border-b border-border/40 p-4">
        <div className="flex items-center gap-2">
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-white">
            <MessagesSquare className="size-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-lg">ChatAI</span>
            <span className="text-xs text-muted-foreground">AI Assistant</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <CustomThreadList />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border/40 p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="https://github.com/Mohammed-Rafeeq13" target="_blank" className="w-full">
                <div className="flex items-center gap-3 w-full">
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-muted">
                    <ExternalLink className="size-4" />
                  </div>
                  <div className="flex flex-col flex-1 text-left">
                    <span className="font-medium text-sm">GitHub Profile</span>
                    <span className="text-xs text-muted-foreground">@Mohammed-Rafeeq13</span>
                  </div>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
