"use client";

import { useState } from "react";

export function TranslatePanel() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState("翻译结果将显示在这里");

  const doTranslate = (dir: "zh2en" | "en2zh") => {
    const text = input.trim();
    if (!text) {
      setResult("请先输入需要翻译的文本");
      return;
    }

    const hasChinese = /[\u4e00-\u9fa5]/.test(text);
    if (dir === "zh2en" || hasChinese) {
      setResult(
        `[模拟翻译] 本功能需要接入翻译API。\n\n原文：${text}\n\n提示：可接入百度翻译、有道翻译等API实现真实翻译功能。`
      );
    } else {
      setResult(
        `[Simulated Translation] This feature requires a translation API.\n\nOriginal: ${text}\n\nTip: Connect to a translation API for real translation.`
      );
    }
  };

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="mx-auto max-w-[600px]">
        <div className="mb-4 rounded-xl bg-white p-6 shadow-[0_1px_4px_rgba(55,176,146,0.06)]">
          <div className="mb-2 text-[13px] font-semibold text-[#666]">
            📝 输入文本
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="请输入需要翻译的文本"
            className="min-h-[120px] w-full resize-y rounded-[10px] border-[1.5px] border-[#B8DFD2] p-3 font-sans text-sm leading-[1.6] outline-none transition-colors duration-150 focus:border-[#2D9A7E]"
          />
          <div className="mt-3 flex justify-end gap-2">
            <button
              onClick={() => doTranslate("zh2en")}
              className="cursor-pointer rounded-[10px] bg-[#2D9A7E] px-6 py-[10px] text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#268A6F]"
            >
              中→英
            </button>
            <button
              onClick={() => doTranslate("en2zh")}
              className="cursor-pointer rounded-[10px] bg-[#2D9A7E] px-6 py-[10px] text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#268A6F]"
            >
              英→中
            </button>
          </div>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-[0_1px_4px_rgba(55,176,146,0.06)]">
          <div className="mb-2 text-[13px] font-semibold text-[#666]">
            🌐 翻译结果
          </div>
          <div className="min-h-[80px] whitespace-pre-wrap rounded-[10px] border border-[#D5EDE5] bg-[#f8fafc] p-4 text-sm leading-[1.7]">
            {result}
          </div>
        </div>
      </div>
    </div>
  );
}
