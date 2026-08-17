"use client";

import dynamic from "next/dynamic";
import Link from "next/link";

const PediatricsApp = dynamic(
  () => import("@/components/pediatrics-app"),
  { ssr: false }
);

export default function PediatricsPage() {
  return (
    <div className="w-full">
      {/* 顶部返回栏 - 和主站风格一致 */}
      <div className="h-14 sm:h-16" />
      <PediatricsApp />
    </div>
  );
}
