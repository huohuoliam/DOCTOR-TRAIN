"use client";

import { useEffect, useRef } from "react";

interface PediatricsAppProps {
  onBack?: () => void;
}

/**
 * 儿科问诊模拟训练 - 嵌入式组件
 * 使用 Shadow DOM 隔离样式（儿科使用 Tailwind v3，主站 v4）
 * 入口文件为 src/pediatrics/main.ts 的 initApp 函数
 */
export default function PediatricsApp({ onBack }: PediatricsAppProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<ShadowRoot | null>(null);
  const appMountedRef = useRef(false);

  useEffect(() => {
    if (!containerRef.current || appMountedRef.current) return;

    const container = containerRef.current;
    // 创建 Shadow Root 进行样式隔离
    const shadow = container.attachShadow({ mode: "open" });
    shadowRef.current = shadow;

    // 1. 注入预编译的 CSS
    const linkEl = document.createElement("link");
    linkEl.rel = "stylesheet";
    linkEl.href = "/pediatrics-assets/pediatrics.css";
    shadow.appendChild(linkEl);

    // 2. 创建应用挂载点
    const appEl = document.createElement("div");
    appEl.id = "app";
    shadow.appendChild(appEl);

    // 3. 等 CSS 加载完再初始化应用，避免首屏闪
    linkEl.onload = async () => {
      if (appMountedRef.current) return;
      appMountedRef.current = true;
      // 动态 import，避免 SSR 问题
      const mod = await import("@/pediatrics/main");
      mod.initApp(appEl);

      // 如果有返回回调，监听返回按钮（病例选择页没有返回按钮，聊天页有）
      if (onBack) {
        // 这里通过监听 hash 或自定义事件来处理
      }
    };

    return () => {
      // 清理
      appMountedRef.current = false;
    };
  }, [onBack]);

  return (
    <div
      ref={containerRef}
      className="w-full"
      style={{ minHeight: "calc(100vh - 60px)" }}
    />
  );
}
