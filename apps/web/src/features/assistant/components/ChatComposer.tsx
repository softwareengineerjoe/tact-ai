import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { useSession } from "@/app/auth/useSession";
import { Button } from "@/components/ui";
import { useHasPermission } from "@/hooks/usePermissions";

interface ChatComposerProps {
  onSend: (content: string) => void;
  /** True while a reply is streaming: sending is paused, typing is not. */
  isSending?: boolean;
  /**
   * Offered once a conversation exists: pressing Esc twice (within 1.5s) in
   * the message box starts over. The first Esc only shows a hint, so it does
   * not also close the side panel.
   */
  onStartOver?: () => void;
}

const DOUBLE_ESCAPE_MS = 1500;

/** Topics for the prompt hint; only names topics the role can actually ask about. */
function useComposerTopics(): string {
  const has = useHasPermission();
  const { employee } = useSession();
  if (employee) return "your tickets and projects";
  if (has("people.view")) {
    return has("tickets.view")
      ? "projects, people, or tickets"
      : "projects and people";
  }
  return has("tickets.view") ? "projects and tickets" : "projects and reports";
}

/** Message composer. Submits non-empty text and clears itself. */
export function ChatComposer({ onSend, isSending = false, onStartOver }: ChatComposerProps) {
  const [value, setValue] = useState("");
  const [escapeArmed, setEscapeArmed] = useState(false);
  const escapeTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(escapeTimer.current), []);
  const disarmEscape = () => {
    window.clearTimeout(escapeTimer.current);
    setEscapeArmed(false);
  };
  const topics = useComposerTopics();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSend = value.trim() !== "" && !isSending;

  // Auto-grow up to the CSS max-height. Re-measure when the width changes too
  // (the panel slides in, phones rotate), so a wrapped placeholder is never cut.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    let width = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      fit();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  const submit = () => {
    const trimmed = value.trim();
    if (trimmed === "" || isSending) return;
    onSend(trimmed);
    setValue("");
  };

  return (
    <div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex items-end gap-2 rounded-xl border border-border-strong bg-surface p-2 pl-4 shadow-sm focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary"
      >
        <label htmlFor="assistant-input" className="sr-only">
          Ask Tia about {topics}
        </label>
        <textarea
          ref={textareaRef}
          id="assistant-input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit();
            } else if (event.key === "Escape" && onStartOver) {
              // Keep Escape inside the composer (the side panel would close).
              event.preventDefault();
              event.stopPropagation();
              if (escapeArmed) {
                disarmEscape();
                setValue("");
                onStartOver();
              } else {
                setEscapeArmed(true);
                escapeTimer.current = window.setTimeout(
                  () => setEscapeArmed(false),
                  DOUBLE_ESCAPE_MS,
                );
              }
            } else if (escapeArmed) {
              disarmEscape();
            }
          }}
          rows={1}
          placeholder={`Ask about ${topics}`}
          // The wrapper draws the focus ring (focus-within), so the bare
          // textarea outline is suppressed here on purpose.
          className="max-h-40 min-h-[2.5rem] flex-1 resize-none bg-transparent py-2 text-base text-fg-body placeholder:text-fg-muted focus:outline-none focus-visible:outline-none"
        />
        <Button
          type="submit"
          variant="primary"
          iconOnly
          aria-label="Send message"
          disabled={!canSend}
          icon={<SendIcon />}
          className="shrink-0"
        />
      </form>
      <p
        aria-live="polite"
        className={
          escapeArmed
            ? "mt-2 text-center text-caption font-medium text-fg"
            : "mt-2 hidden text-center text-caption font-normal text-fg-subtle sm:block"
        }
      >
        {escapeArmed ? (
          "Press Esc again to start over"
        ) : (
          <>
            Enter to send &middot; Shift+Enter for a new line
            {onStartOver ? <> &middot; Esc twice to start over</> : null}
          </>
        )}
      </p>
    </div>
  );
}

function SendIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}
