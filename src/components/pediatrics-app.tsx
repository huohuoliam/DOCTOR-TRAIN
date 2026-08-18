"use client";

import { useEffect, useRef } from "react";

interface PediatricsAppProps {
  onBack?: () => void;
}

/**
 * 儿科问诊模拟训练 - 嵌入式组件
 * 使用 iframe 嵌入儿科独立页面，实现样式和脚本完全隔离
 * 儿科页面部署在 /pediatrics-static/index.html
 */
export default function PediatricsApp({ onBack }: PediatricsAppProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 监听来自 iframe 的消息（比如返回首页请求）
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "pediatrics-back" && onBack) {
        onBack();
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onBack]);

  return (
    <div
      ref={containerRef}
      className="w-full relative"
      style={{ minHeight: "calc(100vh - 60px)" }}
    >
      <iframe
        ref={iframeRef}
        src="/pediatrics-static/index.html"
        className="w-full border-0"
        style={{ minHeight: "calc(100vh - 60px)", display: "block" }}
        title="儿科问诊培训模拟系统"
      />
    </div>
  );
}
