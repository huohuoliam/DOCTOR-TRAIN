"use client";

import { useEffect, useRef } from "react";

interface Derm2AppProps {
  onBack?: () => void;
}

/**
 * 皮肤科AI问诊模拟训练 - 嵌入式组件
 * 使用 iframe 嵌入独立页面，实现样式和脚本完全隔离
 * 页面部署在 /dermatology2-static/index.html
 */
export default function Derm2App({ onBack }: Derm2AppProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "derm2-back" && onBack) {
        onBack();
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onBack]);

  return (
    <div className="w-full relative" style={{ minHeight: "calc(100vh - 60px)" }}>
      <iframe
        ref={iframeRef}
        src="/dermatology2-static/index.html"
        className="w-full border-0"
        style={{ minHeight: "calc(100vh - 60px)", display: "block" }}
        title="皮肤科AI问诊模拟训练"
      />
    </div>
  );
}
