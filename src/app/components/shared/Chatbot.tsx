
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
} from "lucide-react";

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
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! 👋 Welcome to BloodLink. I'm your blood donation assistant. Ask me anything about blood donation. ❤️",
    },
  ]);

  // Automatically scroll to the latest message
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
        "http://localhost:5000/api/chatbot",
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
        throw new Error(
          data.message || "Something went wrong."
        );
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
          className="fixed bottom-6 right-6 z-100 flex h-16 w-16 items-center justify-center rounded-full bg-linear-to-br from-red-500 to-red-700 text-white shadow-[0_8px_30px_rgba(220,38,38,0.4)] transition duration-300 hover:scale-110 hover:shadow-red-500/40"
        >
          <MessageCircle size={28} />
          <span className="absolute right-0 top-0 h-4 w-4 rounded-full border-2 border-white bg-green-400" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed inset-0 z-100 flex flex-col bg-white sm:inset-auto sm:bottom-6 sm:right-6 sm:h-150 sm:max-h-[calc(100vh-48px)] sm:w-100 sm:overflow-hidden sm:rounded-3xl sm:border sm:border-slate-200 sm:shadow-[0_20px_80px_rgba(15,23,42,0.25)]">

          {/* Header */}
          <div className="flex shrink-0 items-center justify-between bg-linear-to-r from-red-600 to-rose-600 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/15">
                <Heart size={23} fill="white" />
              </div>

              <div>
                <h2 className="font-bold">BloodLink Assistant</h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-red-100">
                  <span className="h-2 w-2 rounded-full bg-green-400" />
                  AI Blood Donation Helper
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize chatbot"
                className="rounded-lg p-2 transition hover:bg-white/15 sm:hidden"
              >
                <Minimize2 size={20} />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
                className="rounded-lg p-2 transition hover:bg-white/15"
              >
                <X size={21} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto bg-[#fffafa] p-4">
            <div className="text-center">
              <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-500">
                Welcome to BloodLink ❤️
              </span>
            </div>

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
                  <div className="mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                    <Bot size={18} />
                  </div>
                )}

                <div
                  className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                    message.role === "user"
                      ? "rounded-br-sm bg-red-600 text-white"
                      : "rounded-bl-sm border border-slate-100 bg-white text-slate-700 shadow-sm"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 text-red-600">
                  <Bot size={18} />
                </div>

                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-100 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                  <LoaderCircle
                    size={16}
                    className="animate-spin text-red-500"
                  />
                  Thinking...
                </div>
              </div>
            )}

            {/* Quick Questions */}
            {messages.length === 1 && !isLoading && (
              <div className="space-y-3 pl-10">
                <p className="text-xs font-semibold text-slate-500">
                  Suggested Questions
                </p>

                {suggestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => handleSuggestion(question)}
                    className="block w-full rounded-xl border border-red-100 bg-white px-3 py-2.5 text-left text-xs font-medium text-red-600 transition hover:border-red-300 hover:bg-red-50"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {/* Auto Scroll Target */}
            <div ref={messagesEndRef} />
          </div>

          {/* Medical Disclaimer */}
          <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-2">
            <p className="text-center text-[10px] leading-4 text-slate-500">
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
            className="flex shrink-0 items-center gap-2 border-t border-slate-100 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about blood donation..."
              disabled={isLoading}
              className="min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100 disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-600 text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
