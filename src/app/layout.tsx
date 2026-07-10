import type { Metadata } from "next";
import "./globals.css";
import { FloatingChatbot } from "@/components/floating-chatbot";

export const metadata: Metadata = {
  title: "京东医生成长平台",
  description: "京东医生成长平台 - 从规则学习到模拟训练，助力您高效执业、持续进步",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
        <FloatingChatbot />
      </body>
    </html>
  );
}
