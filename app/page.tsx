"use client";

import { useState, useRef, useEffect } from "react";
import { systemPrompt, starterMessages } from "@/lib/data";
import ChatBubble from "@/lib/components/ChatBubble";
import TypingIndicator from "@/lib/components/TypingIndicator";
import SuggestedPrompts from "@/lib/components/SuggestedPrompts";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    ...starterMessages,
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const [aiReady, setAiReady] = useState(false);

  // Load Puter.js script
  useEffect(() => {
    if (typeof window !== "undefined" && !(window as any).puter) {
      const script = document.createElement("script");
      script.src = "https://js.puter.com/v2/";
      script.onload = () => setAiReady(true);
      script.onerror = () => setAiReady(false);
      document.body.appendChild(script);
    } else {
      setAiReady(true);
    }
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isTyping) return;
    const userMsg: Message = { role: "user", content: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const history = messages
        .slice(1) // skip the system greeting
        .map((m) => ({ role: m.role, content: m.content }));
      const reply = await (window as any).puter.ai.chat(
        [
          { role: "system", content: systemPrompt },
          ...history,
          { role: "user", content: text.trim() },
        ],
        {
          model: "gpt-4o",
          stream: false,
        }
      );
      const botContent =
        typeof reply === "string"
          ? reply
          : reply?.message?.content ??
            "Sorry, I couldn't process that. Try again?";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: botContent },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, something went wrong. Try again.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearChat = () => {
    setMessages([...starterMessages]);
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-white dark:bg-gray-850 shadow-sm">
      {/* HEADER */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 sticky top-0 z-10">
        <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-lg">
          🧑‍🏫
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
            StudyChat
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            Your study buddy for CS classes
          </p>
        </div>
        <button
          onClick={clearChat}
          className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition px-2 py-1 rounded-md border border-gray-200 dark:border-gray-700"
          title="Clear chat"
        >
          Clear
        </button>
      </header>

      {/* MESSAGES */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scroll-smooth"
      >
        {messages.map((msg, idx) => (
          <ChatBubble key={idx} role={msg.role} content={msg.content} />
        ))}
        {isTyping && <TypingIndicator />}
      </div>

      {/* SUGGESTED PROMPTS + INPUT */}
      <div className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 py-3 space-y-2">
        <SuggestedPrompts onSelect={(p) => sendMessage(p)} />
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            disabled={isTyping}
            className="flex-1 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-gray-900 dark:text-gray-100 placeholder-gray-400"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isTyping}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
