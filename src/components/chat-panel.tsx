"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { searchRules, generateReply, matchFAQ, getWelcomeMessage, type SearchChunk } from "@/lib/data";

interface ChatMessage {
  role: "user" | "ai";
  text: string;
}

export function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "ai", text: getWelcomeMessage() },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMessages(prev => [...prev, { role: "user", text }]);
    setLoading(true);

    // Simulate AI thinking delay
    setTimeout(() => {
      const faqMatch = matchFAQ(text);
      if (faqMatch) {
        setMessages(prev => [...prev, { role: "ai", text: faqMatch.a }]);
      } else {
        const results: SearchChunk[] = searchRules(text);
        const reply = generateReply(text, results);
        setMessages(prev => [...prev, { role: "ai", text: reply }]);
      }
      setLoading(false);
    }, 1500 + Math.random() * 1000);
  }, [input, loading]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const autoResize = () => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = "auto";
      ta.style.height = `${Math.min(ta.scrollHeight, 100)}px`;
    }
  };

  return (
    <div className="flex h-full flex-col bg-[#f5f7fa]">
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="flex flex-col gap-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "ai" && (
                <div className="mr-2 mt-0.5 flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[#37B092] text-sm text-white">
                  🏥
                </div>
              )}
              <div
                className={`max-w-[72%] whitespace-pre-wrap break-words px-[14px] py-[10px] text-sm leading-[1.7] shadow-[0_1px_4px_rgba(0,0,0,0.06)] ${
                  msg.role === "user"
                    ? "rounded-[16px_4px_16px_16px] bg-[#2D9A7E] text-white"
                    : "rounded-[4px_16px_16px_16px] bg-white text-[#1a1a2e]"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="mr-2 mt-0.5 flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[#37B092] text-sm text-white">
                🏥
              </div>
              <div className="flex items-center gap-[6px] rounded-[4px_16px_16px_16px] bg-white px-[14px] py-[10px] text-[13px] text-[#aaa] shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
                <span className="h-[6px] w-[6px] animate-bounce rounded-full bg-[#7DD4B8] [animation-delay:0ms]" />
                <span className="h-[6px] w-[6px] animate-bounce rounded-full bg-[#7DD4B8] [animation-delay:200ms]" />
                <span className="h-[6px] w-[6px] animate-bounce rounded-full bg-[#7DD4B8] [animation-delay:400ms]" />
                正在检索规则库…
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="flex items-end gap-[10px] border-t border-[#D5EDE5] bg-white px-6 py-3">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            autoResize();
          }}
          onKeyDown={handleKeyDown}
          placeholder="请输入问题，如：旷工了会有什么处罚？（Enter 发送，Shift+Enter 换行）"
          className="min-h-[42px] max-h-[100px] flex-1 resize-none rounded-[10px] border-[1.5px] border-[#B8DFD2] bg-white px-[14px] py-[10px] font-sans text-sm leading-[1.5] text-[#333] outline-none transition-colors duration-150 focus:border-[#2D9A7E]"
          rows={1}
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="h-[42px] shrink-0 cursor-pointer rounded-[10px] bg-[#2D9A7E] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#268A6F] disabled:cursor-not-allowed disabled:bg-[#7DC9B5]"
        >
          发送
        </button>
      </div>
    </div>
  );
}
