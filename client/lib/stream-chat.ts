
import { getApiBaseUrl, ApiError, type ChatMessage } from "@/lib/api";

export type StreamChatHandlers = {
    onUserMessage?: (message: ChatMessage) => void;
    onToken?: (token: string) => void;
    onAssistantMessage?: (message: ChatMessage) => void;
    onDone?: () => void;
    onError?: (error: Error) => void;
    signal?: AbortSignal;
};

function parseJson<T>(data: string): T {
    return JSON.parse(data) as T;
}

function getErrorMessage(data: string): string {
    try {
        const parsed = JSON.parse(data);
        return parsed.message ?? parsed.error ?? data;
    } catch {
        return data || "Chat response failed";
    }
}

export async function streamChatMessages(
    sessionId: string,
    content: string,
    handlers: StreamChatHandlers = {}
): Promise<void> {
    const res = await fetch(
        `${getApiBaseUrl()}/api/chat/sessions/${sessionId}/messages`,
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "Accept": "text/event-stream",
            },
            body: JSON.stringify({ content }),
            signal: handlers.signal,
        }
    );

    if (!res.ok) {
        let message = res.statusText;

        try {
            const data = await res.json();
            message = data.message ?? data.error ?? res.statusText;
        } catch {
            // Response was not JSON
        }

        throw new ApiError(res.status, message);
    }

    if (!res.body) {
        throw new Error("No response body received from the server.");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";
    let terminalEventReceived = false;

    const processEvent = (eventBlock: string) => {
        if (!eventBlock.trim()) return;

        let event = "message";
        const dataLines: string[] = [];

        for (const line of eventBlock.split("\n")) {
            if (line.startsWith(":")) continue;

            if (line.startsWith("event:")) {
                event = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
                dataLines.push(line.slice(5).replace(/^ /, ""));
            }
        }

        const data = dataLines.join("\n");

        try {
            switch (event) {
                case "token": {
                    if (!data) return;

                    let token = data;

                    try {
                        const parsed = JSON.parse(data);
                        if (typeof parsed === "string") {
                            token = parsed;
                        }
                    } catch {
                        // Token is plain text
                    }

                    handlers.onToken?.(token);
                    break;
                }

                case "user_message":
                    if (data) {
                        handlers.onUserMessage?.(
                            parseJson<ChatMessage>(data)
                        );
                    }
                    break;

                case "assistant_message":
                    if (data) {
                        handlers.onAssistantMessage?.(
                            parseJson<ChatMessage>(data)
                        );
                    }
                    break;

                case "done":
                    terminalEventReceived = true;
                    handlers.onDone?.();
                    break;

                case "error":
                    terminalEventReceived = true;
                    handlers.onError?.(
                        new Error(getErrorMessage(data))
                    );
                    break;
            }
        } catch (err) {
            handlers.onError?.(
                err instanceof Error
                    ? err
                    : new Error("Failed to process server event")
            );
        }
    };

    try {
        while (true) {
            const { done, value } = await reader.read();

            if (done) {
                buffer += decoder.decode();
                break;
            }

            buffer += decoder.decode(value, { stream: true });

            // Handle both LF and CRLF SSE event separators.
            const events = buffer.split(/\r?\n\r?\n/);
            buffer = events.pop() ?? "";

            for (const eventBlock of events) {
                processEvent(eventBlock);
            }

            if (terminalEventReceived) {
                await reader.cancel();
                break;
            }
        }

        // Process a final event if the stream ends without a blank line.
        if (!terminalEventReceived && buffer.trim()) {
            processEvent(buffer);
        }

        if (!terminalEventReceived) {
            handlers.onError?.(
                new Error(
                    "Chat stream ended before the assistant response completed."
                )
            );
        }
    } catch (err) {
        if (handlers.signal?.aborted) {
            return;
        }

        const error =
            err instanceof Error
                ? err
                : new Error("Chat streaming failed");

        handlers.onError?.(error);
        throw error;
    } finally {
        reader.releaseLock();
    }
}
