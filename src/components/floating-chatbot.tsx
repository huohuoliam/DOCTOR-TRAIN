"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { searchRules, generateReply, matchFAQ, getWelcomeMessage, type SearchChunk } from "@/lib/data";

interface ChatMessage {
  role: "user" | "ai";
  text: string;
}

export function FloatingChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "ai", text: getWelcomeMessage() },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 }); // 0 = 默认位置
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dragState = useRef({
    isDragging: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
  });

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (open) {
      scrollToBottom();
    }
  }, [messages, loading, open, scrollToBottom]);

  // 拖拽逻辑 - 使用 pointer events + transform，极致性能
  useEffect(() => {
    const btn = buttonRef.current;
    if (!btn) return;

    let rafId: number | null = null;
    let hasMoved = false;
    let latestX = 0;
    let latestY = 0;

    const onPointerDown = (e: PointerEvent) => {
      // 只在主按钮上拖拽
      if (e.target !== btn && !btn.contains(e.target as Node)) return;
      
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      
      const rect = btn.getBoundingClientRect();
      dragState.current = {
        isDragging: true,
        startX: e.clientX,
        startY: e.clientY,
        currentX: position.x || rect.left + rect.width / 2,
        currentY: position.y || rect.top + rect.height / 2,
      };
      hasMoved = false;
      
      btn.style.cursor = "grabbing";
      btn.style.userSelect = "none";
      btn.style.touchAction = "none";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragState.current.isDragging) return;

      const dx = e.clientX - dragState.current.startX;
      const dy = e.clientY - dragState.current.startY;

      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        hasMoved = true;
        latestX = dragState.current.currentX + dx;
        latestY = dragState.current.currentY + dy;

        // 每帧都更新，使用 rAF 保证和浏览器刷新同步
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            const btnW = 160;
            const btnH = 56;
            const x = Math.max(btnW / 2, Math.min(window.innerWidth - btnW / 2, latestX));
            const y = Math.max(btnH / 2, Math.min(window.innerHeight - btnH / 2, latestY));
            
            // 使用 transform 而不是 left/top，性能更好
            btn.style.left = `${x}px`;
            btn.style.top = `${y}px`;
            btn.style.right = "auto";
            btn.style.bottom = "auto";
            btn.style.transform = "translate(-50%, -50%)";
            btn.style.position = "fixed";
            btn.style.zIndex = "9999";
            
            rafId = null;
          });
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragState.current.isDragging) return;
      
      dragState.current.isDragging = false;
      btn.releasePointerCapture(e.pointerId);
      btn.style.cursor = "grab";
      btn.style.userSelect = "";
      btn.style.touchAction = "";

      if (hasMoved) {
        const dx = e.clientX - dragState.current.startX;
        const dy = e.clientY - dragState.current.startY;
        const newX = dragState.current.currentX + dx;
        const newY = dragState.current.currentY + dy;
        
        const btnW = 160;
        const btnH = 56;
        const x = Math.max(btnW / 2, Math.min(window.innerWidth - btnW / 2, newX));
        const y = Math.max(btnH / 2, Math.min(window.innerHeight - btnH / 2, newY));
        
        // 保存最终位置到 React state
        setPosition({ x, y });
      }
    };

    btn.addEventListener("pointerdown", onPointerDown);
    btn.addEventListener("pointermove", onPointerMove);
    btn.addEventListener("pointerup", onPointerUp);
    btn.addEventListener("pointercancel", onPointerUp);

    return () => {
      btn.removeEventListener("pointerdown", onPointerDown);
      btn.removeEventListener("pointermove", onPointerMove);
      btn.removeEventListener("pointerup", onPointerUp);
      btn.removeEventListener("pointercancel", onPointerUp);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [position.x, position.y]);

  // 计算按钮样式
  const getButtonStyle = (): React.CSSProperties => {
    if (position.x === 0 && position.y === 0) {
      return { right: "24px", bottom: "24px", cursor: "grab" };
    }
    const btnW = 160;
    const btnH = 56;
    const x = Math.max(btnW / 2, Math.min(window.innerWidth - btnW / 2, position.x));
    const y = Math.max(btnH / 2, Math.min(window.innerHeight - btnH / 2, position.y));
    return {
      left: `${x}px`,
      top: `${y}px`,
      right: "auto",
      bottom: "auto",
      transform: "translate(-50%, -50%)",
      cursor: "grab",
    };
  };

  const getPanelStyle = (): React.CSSProperties => {
    if (position.x === 0 && position.y === 0) {
      return { right: "24px", bottom: "96px" };
    }
    const btnW = 160;
    const btnH = 56;
    const panelW = 384; // w-96
    const panelH = 500;
    const x = Math.max(btnW / 2, Math.min(window.innerWidth - btnW / 2, position.x));
    const y = Math.max(btnH / 2, Math.min(window.innerHeight - btnH / 2, position.y));
    // 面板在按钮上方
    let panelX = x - panelW / 2 + btnW / 2;
    let panelY = y - panelH - 16;
    // 限制在视口内
    panelX = Math.max(16, Math.min(window.innerWidth - panelW - 16, panelX));
    panelY = Math.max(16, panelY);
    return {
      left: `${panelX}px`,
      top: `${panelY}px`,
      right: "auto",
      bottom: "auto",
    };
  };

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", text }]);
    setLoading(true);

    setTimeout(() => {
      const faqMatch = matchFAQ(text);
      if (faqMatch) {
        setMessages((prev) => [...prev, { role: "ai", text: faqMatch.a }]);
      } else {
        const results: SearchChunk[] = searchRules(text);
        const reply = generateReply(text, results);
        setMessages((prev) => [...prev, { role: "ai", text: reply }]);
      }
      setLoading(false);
    }, 800 + Math.random() * 800);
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
      ta.style.height = `${Math.min(ta.scrollHeight, 80)}px`;
    }
  };

  const handleToggle = () => {
    setOpen((prev) => !prev);
  };

  return (
    <>
      {/* 悬浮入口按钮 */}
      <button
        ref={buttonRef}
        onClick={handleToggle}
        style={getButtonStyle()}
        className="fixed z-50 flex items-center gap-3 rounded-full bg-white pl-2 pr-5 py-2 shadow-[0_4px_20px_rgba(55,176,146,0.25)] transition-all duration-200 hover:shadow-[0_6px_28px_rgba(55,176,146,0.35)] hover:-translate-y-0.5 active:translate-y-0 cursor-grab"
        aria-label="智能问答"
      >
        {/* 机器人头像 */}
        <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#37B092] to-[#2D9A7E]">
          {open ? (
            <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-7 w-7 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2a7 7 0 017 7v1a4 4 0 012 3.5v1a4 4 0 01-2 3.5v.5a2.5 2.5 0 01-2.5 2.5h-9A2.5 2.5 0 017.5 18v-.5A4 4 0 015.5 14.5v-1A4 4 0 017.5 10V9a7 7 0 017-7zm0 2a5 5 0 00-5 5v1a3 3 0 00-2 2.83v1A3 3 0 007 17.83V18c0 .28.22.5.5.5h9c.28 0 .5-.22.5-.5v-.17A3 3 0 0019 13.5v-1a3 3 0 00-2-2.83V9a5 5 0 00-5-5zM9.5 10a1 1 0 110 2 1 1 0 010-2zm5 0a1 1 0 110 2 1 1 0 010-2zM10 15.5c0 .83.67 1.5 1.5 1.5h1c.83 0 1.5-.67 1.5-1.5H10z" />
            </svg>
          )}
        </div>
        {/* 文案 */}
        <div className="flex flex-col items-start leading-tight">
          <span className="text-[15px] font-semibold text-[#333]">智能问答</span>
          <span className="text-[12px] text-[#37B092]">有问题随时问我</span>
        </div>
        {/* 小红点提示 */}
        {!open && (
          <span className="absolute right-3 top-2 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
          </span>
        )}
      </button>

      {/* 聊天面板 */}
      <div
        className={`fixed z-50 flex w-96 flex-col overflow-hidden rounded-2xl bg-white shadow-2xl transition-all duration-300 ${
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
        style={{
          height: "560px",
          right: position.x + 60 + "px",
          bottom: `calc(100vh - ${position.y}px + 60px)`,
        }}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between bg-gradient-to-r from-[#37B092] to-[#2D9A7E] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
              </svg>
            </div>
            <div>
              <div className="text-[15px] font-semibold text-white">智能问答助手</div>
              <div className="flex items-center gap-1 text-xs text-white/80">
                <span className="h-1.5 w-1.5 rounded-full bg-green-300" />
                在线 · 随时为您解答
              </div>
            </div>
          </div>
          <button
            onClick={handleToggle}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="关闭"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 消息区 */}
        <div className="flex-1 overflow-y-auto bg-[#f7f9fa] px-4 py-4">
          <div className="flex flex-col gap-3">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "ai" && (
                  <div className="mr-2 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#37B092] to-[#2D9A7E] text-white">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
                    </svg>
                  </div>
                )}
                <div
                  className={`max-w-[78%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-[1.7] shadow-sm ${
                    msg.role === "user"
                      ? "rounded-tr-sm bg-gradient-to-br from-[#37B092] to-[#2D9A7E] text-white"
                      : "rounded-tl-sm bg-white text-[#333]"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="mr-2 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#37B092] to-[#2D9A7E] text-white">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
                  </svg>
                </div>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-[12px] text-[#999] shadow-sm">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#7DD4B8] [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#7DD4B8] [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#7DD4B8] [animation-delay:300ms]" />
                  <span className="ml-1">正在思考…</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* 快捷问题 */}
        {messages.length <= 1 && !loading && (
          <div className="border-t border-[#eee] bg-white px-4 py-3">
            <div className="mb-2 text-xs text-[#999]">常见问题</div>
            <div className="flex flex-wrap gap-2">
              {["旷工怎么处罚", "排班怎么报", "质检规则有哪些", "结算规则是什么"].map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    setInput(q);
                    textareaRef.current?.focus();
                  }}
                  className="rounded-full border border-[#E8F5F0] bg-[#F0F9F6] px-3 py-1 text-xs text-[#2D9A7E] transition-colors hover:border-[#37B092] hover:bg-[#E8F5F0]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 输入区 */}
        <div className="flex items-end gap-2 border-t border-[#eee] bg-white px-4 py-3">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              autoResize();
            }}
            onKeyDown={handleKeyDown}
            placeholder="请输入问题…（Enter 发送）"
            className="min-h-[38px] max-h-[80px] flex-1 resize-none rounded-xl border border-[#e5e5e5] bg-[#f7f9fa] px-3 py-2 font-sans text-[13.5px] leading-[1.5] text-[#333] outline-none transition-colors duration-150 focus:border-[#37B092] focus:bg-white"
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="flex h-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#37B092] to-[#2D9A7E] px-4 text-sm font-semibold text-white transition-all duration-150 hover:shadow-md hover:shadow-[#37B092]/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            发送
          </button>
        </div>
      </div>
    </>
  );
}
