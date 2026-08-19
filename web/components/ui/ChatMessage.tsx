import { cn } from "@/lib/cn";
import type { ChatMessage } from "@/lib/types";

interface ChatMessageRowProps {
  message: ChatMessage;
}

export function ChatMessageRow({ message }: ChatMessageRowProps) {
  return (
    <div className="flex gap-2 text-sm leading-snug">
      <span
        className="mt-0.5 size-6 shrink-0 rounded-full"
        style={{ backgroundColor: message.avatarColor }}
        aria-hidden
      />
      <p className="min-w-0">
        <span className="font-semibold text-text">{message.handle}</span>{" "}
        <span
          className={cn(
            message.kind === "win" && "text-dolphin-teal",
            message.kind === "system" && "text-text-muted italic",
            message.kind === "chat" && "text-text-muted",
          )}
        >
          {message.body}
        </span>
      </p>
    </div>
  );
}
