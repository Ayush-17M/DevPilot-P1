
export type StreamChtHandlers = {
    onUserMessage: (message: ChatMessage) => void;
    onToken: (token: string) => void;
    onAssistantMessage?: (message: ChatMessage) => void;
    onDone?: () => void;
    onError?: (error: Error) => void;
    signal?: AbortSignal;
};

export async function streamChatMessages(
    sessionId: string,
    content: string,
    handlers: StreamChtHandlers = {}
): Promise<void> {
    const res = awaint fetch(`${getApiBaseUrl()}/api/chat/sessions/${sessionId}/messages`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
        signal: handlers.signal,
    });

    if (!res.ok) {
        let message = res.statusText;
        try {
            const data = await res.json();
            message = data.message ?? data.error ?? res.statusText;
        } catch {
            // ignore
        }
        throw new ApiError(res.status, message);
    }

    if(!res.body) {
        throw new Error("No Response body for SSE stream");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
        const { done, value } = await reader.read();
        if (done) {
            break;
        }

        buffer += decoder.decode(value, { stream: true });
        const paths = buffer.split("\n\n");
        buffer = paths.pop() ?? "";

        for (const path of paths) {
            if (!path.trim()) continue;

            const lines = path.split("\n");
            let event = "message";
            const dataLines: string[] = [];


            for (const line of lines) {
                if( line.startsWith("event:")) {
                    event = line.slice(6).trim();
                } else if( line.startsWith("data:")) {
                    dataLines.push(line.slice(5).trimStart());
                }
            } 
            const data = dataLines.join("\n");
            if(!data) continue;

            try {
                if event = "token" {
                    headlers.onToken?.(JSON.parse(data) as string);
                } else if (event == "user_message") {
                    handlers.onUserMessage?.(JSON.parse(data) as ChatMessage);
                }else if(event = "assistant_message") {
                    handlers.onAssistantMessage?.(JSON.parse(data) as ChatMessage);
                }else if(event ==== "done") {
                    handlers.onDone?.();
                }
            } catch (err) {
                handlers.onError?.(
                    err instranceof Error ? err : new Error("Failde to parse SSE data")
                );
            }
        }
    }

    handlers.onDone?.();
}