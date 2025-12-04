import type { FC } from "react";
import { PlusIcon, MessageSquare, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TooltipIconButton } from "@/components/assistant-ui/tooltip-icon-button";
import { useThreadStore } from "@/lib/thread-manager";
import { cn } from "@/lib/utils";

export const CustomThreadList: FC = () => {
  return (
    <div className="flex flex-col items-stretch gap-2">
      <CustomThreadListNew />
      <div className="px-2">
        <div className="text-xs font-medium text-muted-foreground mb-2 px-2">Recent Chats</div>
        <CustomThreadListItems />
      </div>
    </div>
  );
};

const CustomThreadListNew: FC = () => {
  const createThread = useThreadStore((state) => state.createThread);

  const handleNewChat = () => {
    createThread();
  };

  return (
    <div className="p-2">
      <Button
        onClick={handleNewChat}
        className="w-full justify-start gap-3 h-11 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0 shadow-sm"
        variant="default"
      >
        <PlusIcon className="size-4" />
        New Chat
      </Button>
    </div>
  );
};

const CustomThreadListItems: FC = () => {
  const threads = useThreadStore((state) => state.threads);

  return (
    <div className="space-y-1">
      {threads.map((thread) => (
        <CustomThreadListItem key={thread.id} threadId={thread.id} />
      ))}
    </div>
  );
};

interface CustomThreadListItemProps {
  threadId: string;
}

const CustomThreadListItem: FC<CustomThreadListItemProps> = ({ threadId }) => {
  const thread = useThreadStore((state) => state.getThread(threadId));
  const activeThreadId = useThreadStore((state) => state.activeThreadId);
  const setActiveThread = useThreadStore((state) => state.setActiveThread);
  const deleteThread = useThreadStore((state) => state.deleteThread);

  if (!thread) return null;

  const isActive = activeThreadId === threadId;

  const handleClick = () => {
    setActiveThread(threadId);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteThread(threadId);
  };

  return (
    <div 
      className={cn(
        "group flex items-center gap-2 rounded-lg transition-all cursor-pointer border border-transparent",
        isActive 
          ? "bg-accent/50 border-accent/50" 
          : "hover:bg-accent/30 focus-visible:bg-accent/50 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-1"
      )}
      onClick={handleClick}
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <div className="flex-shrink-0 p-2">
          <MessageSquare className="size-4 text-muted-foreground" />
        </div>
        <div className="flex-grow min-w-0 py-2 text-start">
          <p className="text-sm font-medium truncate">
            {thread.title}
          </p>
        </div>
      </div>
      <TooltipIconButton
        onClick={handleDelete}
        className="opacity-0 group-hover:opacity-100 hover:text-destructive text-muted-foreground mr-2 size-6 p-1 transition-opacity"
        variant="ghost"
        tooltip="Delete chat"
      >
        <Trash2 className="size-3" />
      </TooltipIconButton>
    </div>
  );
};
