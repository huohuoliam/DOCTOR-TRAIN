"use client";

import dynamic from "next/dynamic";

const GastroenterologyApp = dynamic(
  () => import("@/components/gastro-app"),
  { ssr: false }
);

export default function GastroenterologyPage() {
  return (
    <div className="min-h-screen bg-[#f5f5f5] pt-[60px]">
      <GastroenterologyApp />
    </div>
  );
}
