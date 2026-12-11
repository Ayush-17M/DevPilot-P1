"use client";

import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";

import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-key";
import { streamChatMessages } from "@/lib/stream-chat";
import { toast } from "@/components/ui/toast";
import type { ChatMessage, ChatSession } from "@/lib/api";

export function useChatSessions(repositoryId: string, enabled = true) {
    return useQuery({
        queryKey: queryKeys.chat.sessions(repositoryId),
        queryFn: () => api.listSessions(repositoryId),
        enabled: Boolean(repositoryId) && enabled,
    });
}

export function useChatMessages(sessionId: string | null) {
    return useQuery({
        queryKey: queryKeys.chat.messages(sessionId ?? ""),
        queryFn: () => api.getMessages(sessionId!),
        enabled: Boolean(sessionId),
    });
}

export function useCreateChatSession(repositoryId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (title?: string) => api.createSession(repositoryId, title),
        onSuccess: (session) => {
            queryClient.setQueryData<ChatSession[]>(
                queryKeys.chat.sessions(repositoryId),
                (current) => [session, ...(current ?? [])]
            );
        },
        onError: (error: unknown) => {
            toast.add({
                title: "Could not create chat",
                description: error instanceof Error ? error.message : "Unknown error",
                type: "error",
            });
        },
    });
}

export function useStreamChat(sessionId: string | null) {
    const [streamText, setStreamText] = useState("");
    const [streaming, setStreaming] = useState(false);
    const controllerRef = useRef<AbortController | null>(null);
    const queryClient = useQueryClient();

    const send = useCallback(async (content: string) => {
        if (!sessionId || !content.trim()) return;

        const controller = new AbortController();
        controllerRef.current = controller;
        setStreaming(true);
        setStreamText("");

        try {
            await streamChatMessages(sessionId, content.trim(), {
                signal: controller.signal,
                onToken: (token) => setStreamText((current) => current + token),
                onUserMessage: (message) => {
                    queryClient.setQueryData<ChatMessage[]>(
                        queryKeys.chat.messages(sessionId),
                        (current) => [...(current ?? []), message]
                    );
                },
                onAssistantMessage: (message) => {
                    queryClient.setQueryData<ChatMessage[]>(
                        queryKeys.chat.messages(sessionId),
                        (current) => [...(current ?? []), message]
                    );
                },
                onDone: () => {
                    setStreaming(false);
                    setStreamText("");
                },
                onError: (error) => {
                    setStreaming(false);
                    setStreamText("");
                    toast.add({
                        title: "Chat stream failed",
                        description: error.message,
                        type: "error",
                    });
                },
            });
        } catch (error) {
            if (controller.signal.aborted) return;
            setStreaming(false);
            setStreamText("");
            toast.add({
                title: "Chat stream failed",
                description: error instanceof Error ? error.message : "Unknown error",
                type: "error",
            });
        }
    }, [queryClient, sessionId]);

    const stop = useCallback(() => {
        controllerRef.current?.abort();
        controllerRef.current = null;
        setStreaming(false);
        setStreamText("");
    }, []);

    return { send, stop, streaming, streamText };
}