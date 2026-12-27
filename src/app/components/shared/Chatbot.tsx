
"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  X,
  Send,
  MessageCircle,
  Heart,
  Minimize2,
  LoaderCircle,
  Sparkles,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const suggestions = [
  "Who can donate blood?",
  "How should I prepare for donation?",
  "What happens during blood donation?",
  "What should I do after donating?",
];

export default function Chatbot() {
  const { data: session } = authClient.useSession();

  const userName = session?.user?.name?.trim();
  const welcomeMessage = userName
    ? `Hello, ${userName}! 👋 Welcome back to BloodLink. I'm your blood donation assistant. Ask me anything about blood donation. ❤️`
    : "Hello! 👋 Welcome to BloodLink. I'm your blood donation assistant. Ask me anything about blood donation. ❤️";

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [messages, isLoading, isOpen]);

  const handleSend = async (question?: string) => {
    const userQuestion = (question ?? input).trim();

    if (!userQuestion || isLoading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: userQuestion },
    ]);

    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/chatbot`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: userQuestion,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (error) {
      console.error("Chatbot Error:", error);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "Sorry! I'm having trouble connecting right now. Please try again in a moment. ❤️",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestion = (question: string) => {
    handleSend(question);
  };

  return (
    <>
      {/* Floating Chatbot Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open BloodLink chatbot"
          className="group fixed bottom-6 right-6 z-100 flex h-16 w-16 items-center justify-center rounded-full border border-rose-300/30 bg-linear-to-br from-[#A71942] via-[#800F35] to-[#4B0B25] text-white shadow-[0_10px_40px_rgba(128,15,53,0.45)] transition-all duration-300 hover:scale-110 hover:shadow-[0_12px_45px_rgba(190,24,93,0.55)]"
        >
          <MessageCircle
            size={28}
            className="transition-transform duration-300 group-hover:rotate-12"
          />

          <span className="absolute right-0 top-0 h-4 w-4 rounded-full border-2 border-[#16080D] bg-emerald-400" />

          <span className="absolute -bottom-1 -right-1 rounded-full bg-white px-1.5 py-0.5 text-[9px] font-bold text-[#800F35] shadow">
            AI
          </span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed inset-0 z-100 flex flex-col overflow-hidden border border-rose-200/10 bg-[#170911] text-white shadow-[0_20px_100px_rgba(0,0,0,0.5)] sm:inset-auto sm:bottom-6 sm:right-6 sm:h-150 sm:max-h-[calc(100vh-48px)] sm:w-100 sm:rounded-3xl">

          {/* Header */}
          <div className="relative shrink-0 overflow-hidden border-b border-white/10 bg-linear-to-br from-[#A71942] via-[#78102F] to-[#3B0B20] px-5 py-5">
            <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-rose-400/10 blur-2xl" />
            <div className="absolute -bottom-16 left-20 h-32 w-32 rounded-full bg-pink-400/10 blur-2xl" />

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-inner backdrop-blur-md">
                  <Heart size={24} fill="white" />
                </div>

                <div>
                  <h2 className="font-bold tracking-wide text-white">
                    BloodLink Assistant
                  </h2>

                  <p className="mt-1 flex items-center gap-1.5 text-xs text-rose-100">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                    AI Blood Donation Helper
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Minimize chatbot"
                  className="rounded-xl p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
                >
                  <Minimize2 size={19} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chatbot"
                  className="rounded-xl p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
                >
                  <X size={21} />
                </button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto bg-[radial-gradient(ellipse_at_top,#35101F_0%,#1B0B13_48%,#16080D_100%)] p-4">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/15 bg-rose-400/10 px-3 py-1.5 text-[11px] font-medium text-rose-200">
                <Sparkles size={12} />
                Welcome to BloodLink
                <Heart size={11} fill="currentColor" />
              </span>
            </div>

            {/* Personalized Welcome */}
            {messages.length === 0 && (
              <div className="flex justify-start">
                <div className="mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-300/15 bg-rose-500/15 text-rose-300">
                  <Bot size={19} />
                </div>

                <div className="max-w-[82%] rounded-2xl rounded-bl-sm border border-rose-200/10 bg-white/6 px-4 py-3 text-sm leading-6 text-rose-50/90 shadow-lg backdrop-blur-md">
                  {welcomeMessage}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-300/15 bg-rose-500/15 text-rose-300">
                    <Bot size={19} />
                  </div>
                )}

                <div
                  className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                    message.role === "user"
                      ? "rounded-br-sm border border-rose-300/20 bg-linear-to-br from-[#A71942] to-[#70102F] text-white shadow-[0_5px_20px_rgba(167,25,66,0.2)]"
                      : "rounded-bl-sm border border-rose-200/10 bg-white/6 text-rose-50/90 shadow-lg backdrop-blur-md"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {/* Loading */}
            {isLoading && (
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-300/15 bg-rose-500/15 text-rose-300">
                  <Bot size={19} />
                </div>

                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-rose-200/10 bg-white/6 px-4 py-3 text-sm text-rose-200/60">
                  <LoaderCircle
                    size={16}
                    className="animate-spin text-rose-400"
                  />
                  Thinking...
                </div>
              </div>
            )}

            {/* Suggestions */}
            {messages.length === 0 && !isLoading && (
              <div className="space-y-3 pl-11">
                <p className="text-xs font-semibold uppercase tracking-wider text-rose-200/50">
                  Suggested Questions
                </p>

                {suggestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => handleSuggestion(question)}
                    className="block w-full rounded-xl border border-rose-300/15 bg-white/5 px-3 py-2.5 text-left text-xs font-medium text-rose-100/80 transition hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-white"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Medical Disclaimer */}
          <div className="shrink-0 border-t border-rose-200/10 bg-[#1C0B13] px-4 py-3">
            <p className="text-center text-[10px] leading-4 text-rose-100/45">
              General information only. For personal medical advice,
              please consult a healthcare professional.
            </p>
          </div>

          {/* Input */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleSend();
            }}
            className="flex shrink-0 items-center gap-2 border-t border-rose-200/10 bg-[#200C16] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about blood donation..."
              disabled={isLoading}
              className="min-w-0 flex-1 rounded-full border border-rose-200/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-rose-100/30 focus:border-rose-400/50 focus:bg-white/8 focus:ring-2 focus:ring-rose-500/10 disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#C02755] to-[#801037] text-white shadow-lg shadow-rose-950/30 transition hover:scale-105 hover:from-[#D83265] hover:to-[#A71942] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
