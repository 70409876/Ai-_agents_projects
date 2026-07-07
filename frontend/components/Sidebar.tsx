"use client";

import { Button } from "./ui/button";
import { Plus, ChevronLeft, ChevronRight, Trash2, Edit3 } from "lucide-react";
import type { ChatThread } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SidebarProps {
  threads: ChatThread[];
  currentThreadId: string | null;
  isCollapsed: boolean;
  onSelectThread: (threadId: string) => void;
  onToggleCollapse: () => void;
  onNewChat: () => void;
  onDeleteThread: (threadId: string) => void;
  onRenameThread: (threadId: string) => void;
}

export const Sidebar = ({
  threads,
  currentThreadId,
  isCollapsed,
  onSelectThread,
  onToggleCollapse,
  onNewChat,
  onDeleteThread,
  onRenameThread,
}: SidebarProps) => {
  return (
    <aside
      className={cn(
        "flex flex-col border-r border-white/10 backdrop-blur-md bg-gradient-to-b from-slate-900/60 to-navy-900/60 transition-all duration-300",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      <div className="p-4 border-b border-white/10">
        <div className={cn("flex items-center gap-2 mb-4", isCollapsed && "flex-col")}>
          {!isCollapsed ? (
            <Button
              onClick={onNewChat}
              className="flex-1 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/50"
              aria-label="New analysis"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Analysis
            </Button>
          ) : (
            <Button
              onClick={onNewChat}
              size="icon"
              className="rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/50 w-full"
              aria-label="New analysis"
            >
              <Plus className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4 text-white/80" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-white/80" />
            )}
          </Button>
        </div>
        {!isCollapsed && (
          <p className="text-xs text-white/40 uppercase tracking-wider font-semibold">
            Recent Chats
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {threads.map((thread) => (
          <div
            key={thread.id}
            onClick={() => onSelectThread(thread.id)}
            className={cn(
              "w-full text-left p-3 rounded-lg mb-2 transition-all cursor-pointer",
              "bg-white/5 hover:bg-white/10 border border-white/10",
              "backdrop-blur-sm",
              currentThreadId === thread.id &&
                "bg-white/15 border-blue-500/50 shadow-lg shadow-blue-500/20",
              isCollapsed && "p-2"
            )}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectThread(thread.id);
              }
            }}
            aria-label={`Select chat: ${thread.title}`}
          >
            {!isCollapsed ? (
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-white text-sm mb-1">
                    {thread.title}
                  </div>
                  <div className="text-xs text-white/60">{thread.subtitle}</div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-white/70 hover:text-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRenameThread(thread.id);
                    }}
                    aria-label={`Edit chat ${thread.title}`}
                  >
                    <Edit3 className="w-3 h-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-red-400 hover:text-red-300"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteThread(thread.id);
                    }}
                    aria-label={`Delete chat ${thread.title}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="w-2 h-2 rounded-full bg-blue-500 mx-auto" />
            )}
          </div>
        ))}
      </div>
    </aside>
  );
};
