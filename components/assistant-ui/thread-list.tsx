import type { FC } from "react";
import {
  ThreadListItemPrimitive,
  ThreadListPrimitive,
  useThread,
} from "@assistant-ui/react";
import { PlusIcon, MessageSquare, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TooltipIconButton } from "@/components/assistant-ui/tooltip-icon-button";

export const ThreadList: FC = () => {
  return (
    <ThreadListPrimitive.Root className="flex flex-col items-stretch gap-2">
      <ThreadListNew />
      <div className="px-2">
        <div className="text-xs font-medium text-muted-foreground mb-2 px-2">Recent Chats</div>
        <ThreadListItems />
      </div>
    </ThreadListPrimitive.Root>
  );
};

const ThreadListNew: FC = () => {
  return (
    <div className="p-2">
      <ThreadListPrimitive.New asChild>
        <Button
          className="w-full justify-start gap-3 h-11 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0 shadow-sm"
          variant="default"
        >
          <PlusIcon className="size-4" />
          New Chat
        </Button>
      </ThreadListPrimitive.New>
    </div>
  );
};

const ThreadListItems: FC = () => {
  return (
    <div className="space-y-1">
      <ThreadListPrimitive.Items components={{ ThreadListItem }} />
    </div>
  );
};

const ThreadListItem: FC = () => {
  return (
    <ThreadListItemPrimitive.Root className="group data-[active]:bg-accent/50 hover:bg-accent/30 focus-visible:bg-accent/50 focus-visible:ring-ring flex items-center gap-2 rounded-lg transition-all focus-visible:outline-none focus-visible:ring-1 border border-transparent data-[active]:border-accent/50">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <div className="flex-shrink-0 p-2">
          <MessageSquare className="size-4 text-muted-foreground" />
        </div>
        <ThreadListItemPrimitive.Trigger className="flex-grow min-w-0 py-2 text-start">
          <ThreadListItemTitle />
        </ThreadListItemPrimitive.Trigger>
      </div>
      <ThreadListItemArchive />
    </ThreadListItemPrimitive.Root>
  );
};

const ThreadListItemTitle: FC = () => {
  return (
    <p className="text-sm font-medium truncate">
      <CustomTitle />
    </p>
  );
};

const CustomTitle: FC = () => {
  try {
    const thread = useThread();
    const messages = thread.messages;

    // Find the first user message to use as title
    const firstUserMessage = messages.find(msg => msg.role === 'user');

    if (firstUserMessage && firstUserMessage.content && firstUserMessage.content.length > 0) {
      const content = firstUserMessage.content[0];
      if (content.type === 'text' && content.text) {
        // Truncate long messages and use as title
        const text = content.text.trim();
        if (text.length > 40) {
          return text.substring(0, 37) + "...";
        }
        return text || "New Chat";
      }
    }

    // Fallback to original title if available
    return <ThreadListItemPrimitive.Title fallback="New Chat" />;
  } catch {
    // If there's any error, fallback to default
    return "New Chat";
  }
};

const ThreadListItemArchive: FC = () => {
  return (
    <ThreadListItemPrimitive.Archive asChild>
      <TooltipIconButton
        className="opacity-0 group-hover:opacity-100 hover:text-destructive text-muted-foreground mr-2 size-6 p-1 transition-opacity"
        variant="ghost"
        tooltip="Delete chat"
      >
        <Trash2 className="size-3" />
      </TooltipIconButton>
    </ThreadListItemPrimitive.Archive>
  );
};
