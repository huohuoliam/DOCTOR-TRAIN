"use client";

import { useEffect, useRef } from "react";

export default function GastroenterologyApp() {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    iframe.src = "/gastroenterology-static/index.html";
  }, []);

  return (
    <iframe
      ref={iframeRef}
      className="w-full"
      style={{ height: "calc(100vh - 60px)", border: "none" }}
      title="消化内科训练"
    />
  );
}
