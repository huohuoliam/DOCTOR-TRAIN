"use client";

import dynamic from "next/dynamic";

const Derm2App = dynamic(() => import("@/components/derm2-app"), {
  ssr: false,
});

export default function Dermatology2Page() {
  return (
    <div className="w-full">
      <div className="h-14 sm:h-16" />
      <Derm2App />
    </div>
  );
}
