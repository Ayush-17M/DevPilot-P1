"use client";

import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import { userCallback, useRef, useState } from "react";

import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-key";
import { streamChatMessages } from "@/lib/stream-chat";
import { toast } from "@/components/toast";

export function useChatMessages(reposiotory: string, enabled: true) {
    return useQuery({
        queryKey: queryKeys.chat.session(reposiotryId),
        queryFn: () => api.listSessions(reposiotoryId),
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