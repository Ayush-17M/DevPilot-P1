"use client";

import { Plus } from "lucide-react";

import type { Repository } from "@/lib/api";
import { useChatSessions, useCreateChatSession } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";

export function ChatSidebar({
  repo,
  sessionId,
  onSelectSession,
}: {
  repo: Repository;
  sessionId: string | null;
  onSelectSession: (sessionId: string) => void;
}) {
  const sessionsQuery = useChatSessions(repo.id, repo.indexStatus === "READY");
  const createSession = useCreateChatSession(repo.id);

  return (
    <aside className="w-full border-b p-3 md:w-64 md:border-r md:border-b-0">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-medium">Chats</span>
        <Button
          size="icon-sm"
          variant="outline"
          onClick={() => createSession.mutate(undefined, {
            onSuccess: (session) => onSelectSession(session.id),
          })}
          disabled={createSession.isPending}
          aria-label="Create chat"
        >
          <Plus />
        </Button>
      </div>
      <div className="space-y-1">
        {sessionsQuery.data?.map((session) => (
          <button
            key={session.id}
            type="button"
            onClick={() => onSelectSession(session.id)}
            className={`w-full rounded-md px-3 py-2 text-left text-sm ${session.id === sessionId ? "bg-accent" : "hover:bg-muted"}`}
          >
            {session.title}
          </button>
        ))}
      </div>
    </aside>
  );
}
