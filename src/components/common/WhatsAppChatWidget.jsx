import { useEffect, useMemo, useRef, useState } from "react";

const THREADS_STORAGE_KEY = "shopper-agent-chat-threads";
const ACTIVE_THREAD_STORAGE_KEY = "shopper-agent-active-thread-id";
const MAX_THREADS = 12;
const FIRST_REPLY =
  "Hi, I am your Shopper AI assistant. I can help you with products, pricing, checkout, and order support. Tell me what you need.";

function CartSIcon({ className = "h-6 w-6" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M3.5 5h2l1.6 9.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L19 8H7.3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="18.3" r="1.2" fill="currentColor" />
      <circle cx="16.5" cy="18.3" r="1.2" fill="currentColor" />
      <text x="12.1" y="13.1" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="currentColor">
        S
      </text>
    </svg>
  );
}

function HistoryIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M4 12a8 8 0 1 0 2.3-5.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M4 4.5v3.7h3.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 8.5v4.2l3 1.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function TrashIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M5 7h14M9 7V5.5c0-.55.45-1 1-1h4c.55 0 1 .45 1 1V7m-8 0v11c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M10 11v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14 11v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function createThread(threadId) {
  return {
    id: threadId,
    title: "New conversation",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [{ role: "assistant", content: FIRST_REPLY }],
  };
}

function loadThreads() {
  try {
    const raw = window.localStorage.getItem(THREADS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadActiveThreadId() {
  try {
    return window.localStorage.getItem(ACTIVE_THREAD_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function shortTitleFromMessage(message) {
  const trimmed = String(message || "").trim();
  return trimmed.length > 36 ? `${trimmed.slice(0, 36)}...` : trimmed || "Conversation";
}

export default function WhatsAppChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [threads, setThreads] = useState(() => {
    if (typeof window === "undefined") return [];
    return loadThreads();
  });
  const [activeThreadId, setActiveThreadId] = useState(() => {
    if (typeof window === "undefined") return "";
    return loadActiveThreadId();
  });
  const messageBoxRef = useRef(null);

  useEffect(() => {
    if (threads.length === 0) {
      const firstThread = createThread(`thread_${Date.now()}`);
      setThreads([firstThread]);
      setActiveThreadId(firstThread.id);
    }
  }, [threads.length]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads.slice(0, MAX_THREADS)));
      if (activeThreadId) {
        window.localStorage.setItem(ACTIVE_THREAD_STORAGE_KEY, activeThreadId);
      }
    } catch {
      // Ignore browser storage limits.
    }
  }, [threads, activeThreadId]);

  const activeThread = useMemo(
    () => threads.find((thread) => thread.id === activeThreadId) || threads[0] || null,
    [threads, activeThreadId],
  );

  useEffect(() => {
    if (messageBoxRef.current) {
      messageBoxRef.current.scrollTop = messageBoxRef.current.scrollHeight;
    }
  }, [activeThread?.messages, isOpen]);

  const updateActiveThreadMessages = (nextMessages, titleSeed) => {
    if (!activeThread) return;
    setThreads((currentThreads) =>
      currentThreads.map((thread) =>
        thread.id === activeThread.id
          ? {
              ...thread,
              title: thread.title === "New conversation" ? shortTitleFromMessage(titleSeed) : thread.title,
              updatedAt: new Date().toISOString(),
              messages: nextMessages,
            }
          : thread,
      ),
    );
  };

  const handleNewChat = () => {
    const thread = createThread(`thread_${Date.now()}`);
    setThreads((current) => [thread, ...current].slice(0, MAX_THREADS));
    setActiveThreadId(thread.id);
    setHistoryOpen(false);
    setInput("");
    setError("");
  };

  const handleClearHistory = () => {
    if (!window.confirm("Delete all AI chat history?")) return;
    const thread = createThread(`thread_${Date.now()}`);
    setThreads([thread]);
    setActiveThreadId(thread.id);
    setHistoryOpen(false);
    setInput("");
    setError("");
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isSending || !activeThread) return;

    const userMessage = { role: "user", content: text };
    const nextMessages = [...activeThread.messages, userMessage];
    updateActiveThreadMessages(nextMessages, text);
    setInput("");
    setIsSending(true);
    setError("");

    try {
      const response = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: nextMessages.slice(-12),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || "Agent is unavailable right now.");
      }

      const assistantMessage = {
        role: "assistant",
        content: data?.reply || "I could not reply right now.",
      };

      updateActiveThreadMessages([...nextMessages, assistantMessage], text);
    } catch (sendError) {
      setError(sendError.message || "Agent is unavailable right now.");
    } finally {
      setIsSending(false);
    }
  };

  const handleSendOnEnter = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[70]">
      <div
        className={`absolute bottom-full right-0 mb-3 w-[360px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-3xl border border-[#ffc89d] bg-white shadow-2xl transition-all duration-300 ease-out transform origin-bottom-right ${
          isOpen ? "opacity-100 translate-y-0 visible" : "pointer-events-none opacity-0 translate-y-2 invisible"
        }`}
        aria-hidden={!isOpen}
      >
        <div className="bg-gradient-to-r from-[#f08a24] to-[#f2a317] px-4 py-3 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Shopper AI Agent</p>
              <p className="text-xs text-white/90">Smart shopping support and product guidance</p>
            </div>
            <button
              type="button"
              onClick={() => setHistoryOpen((current) => !current)}
              className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold"
              title="Chat history"
            >
              <HistoryIcon className="h-3.5 w-3.5" />
              History
            </button>
          </div>
        </div>

        {historyOpen ? (
          <div className="border-b border-stone-200 bg-[#fff8f2] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleNewChat}
                className="rounded-xl bg-[#f08a24] px-3 py-2 text-xs font-semibold text-white hover:bg-[#de7c1e]"
              >
                Start New Chat
              </button>
              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                title="Delete all chat history"
              >
                <TrashIcon className="h-4 w-4" />
                Clear history
              </button>
            </div>
            <div className="max-h-36 space-y-1 overflow-y-auto">
              {threads.map((thread) => (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => {
                    setActiveThreadId(thread.id);
                    setHistoryOpen(false);
                  }}
                  className={`w-full rounded-xl px-3 py-2 text-left text-xs ${
                    activeThreadId === thread.id
                      ? "bg-[#fde6cf] text-[#8b4a0d]"
                      : "bg-white text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  <p className="font-semibold">{thread.title}</p>
                  <p className="mt-0.5 text-[11px] text-stone-500">
                    {new Date(thread.updatedAt).toLocaleString()}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div ref={messageBoxRef} className="max-h-64 space-y-2 overflow-y-auto bg-stone-50 p-3">
          {activeThread?.messages?.length ? (
            activeThread.messages.map((msg, index) => (
              <div
                key={`${activeThread.id}-${msg.role}-${index}`}
                className={`max-w-[88%] rounded-2xl px-3 py-2 text-xs leading-5 ${
                  msg.role === "user"
                    ? "ml-auto bg-[#f08a24] text-white"
                    : "bg-white text-stone-700"
                }`}
              >
                {msg.content}
              </div>
            ))
          ) : (
            <p className="text-xs text-stone-500">Loading conversation...</p>
          )}
        </div>

        <div className="space-y-2 p-3">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleSendOnEnter}
            rows={3}
            className="w-full resize-none rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-[#f08a24]"
            placeholder="Type your message..."
          />
          {error ? <p className="text-xs text-red-600">{error}</p> : null}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-1/2 rounded-full border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-600"
            >
              Close
            </button>
            <button
              type="button"
              disabled={isSending}
              onClick={handleSend}
              className="w-1/2 rounded-full bg-[#f08a24] px-3 py-2 text-xs font-semibold text-white hover:bg-[#de7c1e] disabled:opacity-70"
            >
              {isSending ? "Sending..." : "Send"}
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f08a24] text-white shadow-xl transition hover:scale-105 hover:bg-[#de7c1e]"
        aria-label="Open AI support chat"
      >
        <img src="/ailogo.png" alt="AI agent" className="h-7 w-7 object-contain" />
      </button>
    </div>
  );
}
