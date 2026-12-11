"use client"

import { use } from "react";
import {ChatView}  from "@/components/chat/chat-view";
import { RequireAuth } from "@/components/providers/require-auth";

export default function ChatPage ({
    params,
}: {
    params: Promise<{ repoId?: string; repoid?: string }>;
}) {
    const resolvedParams = use(params);
    const repoId = resolvedParams.repoId ?? resolvedParams.repoid;

    return (
        <RequireAuth>
            <ChatView repoId={repoId ?? ""} />
        </RequireAuth>
    )
}