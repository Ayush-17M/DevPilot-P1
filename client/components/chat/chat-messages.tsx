"use client";

import { useState } from "react";
import { Send, Square } from "lucide-react";

import type { ChatMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ChatMarkdown } from "@/components/chat/chat-markdown";

export function ChatMessages({
  messages,
  streamText,
  streaming,
  onSend,
  onStop,
}: {
  messages: ChatMessage[];
  streamText: string;
  streaming: boolean;
  onSend: (content: string) => Promise<void>;
  onStop: () => void;
}) {
  const [content, setContent] = useState("");

  const submit = () => {
    const value = content.trim();
    if (!value || streaming) return;
    setContent("");
    void onSend(value);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((message) => {
          const isUser = message.role === "USER";

          return (
            <div key={message.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl border px-4 py-3 ${
                  isUser
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-muted text-foreground"
                }`}
              >
                <p className="mb-1 text-xs font-semibold opacity-70">
                  {isUser ? "You" : "DevPilot"}
                </p>
                {isUser ? message.content : <ChatMarkdown content={message.content} />}
              </div>
            </div>
          );
        })}
        {streaming ? (
          <div className="flex justify-start">
            <div className="max-w-[80%] whitespace-pre-wrap break-words rounded-2xl border border-border bg-muted px-4 py-3 text-foreground">
              <p className="mb-1 text-xs font-semibold opacity-70">DevPilot</p>
              {streamText ? <ChatMarkdown content={streamText} /> : "Thinking..."}
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex gap-2 border-t p-3">
        <Textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
          placeholder="Ask about this repository..."
          className="min-h-12"
        />
        {streaming ? (
          <Button size="icon" variant="outline" onClick={onStop} aria-label="Stop response">
            <Square />
          </Button>
        ) : (
          <Button size="icon" onClick={submit} disabled={!content.trim()} aria-label="Send message">
            <Send />
          </Button>
        )}
      </div>
    </div>
  );
}
