"use client";

import { useState } from "react";
import { simulateMetrics, calculateTier, type DoctorMetrics, type TierResult } from "@/lib/data";

interface MetricCard {
  emoji: string;
  label: string;
  value: string;
  unit: string;
  desc: string;
}

export function DataPanel() {
  const [account, setAccount] = useState("");
  const [queriedAccount, setQueriedAccount] = useState("");
  const [metrics, setMetrics] = useState<DoctorMetrics | null>(null);
  const [tier, setTier] = useState<TierResult | null>(null);
  const [error, setError] = useState("");
  const [queryDate, setQueryDate] = useState("");

  const handleQuery = () => {
    const acc = account.trim();
    if (!acc) {
      setError("请输入医生账号");
      setMetrics(null);
      setTier(null);
      setQueriedAccount("");
      return;
    }

    setError("");
    setQueriedAccount(acc);

    const m = simulateMetrics();
    setMetrics(m);
    setTier(calculateTier(m));

    const now = new Date();
    setQueryDate(
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
    );
  };

  const cards: MetricCard[] | null = metrics
    ? [
        {
          emoji: "⭐",
          label: "五星好评率",
          value: (metrics.starRating * 100).toFixed(1),
          unit: "%",
          desc: "患者给出5星评价的比例",
        },
        {
          emoji: "📈",
          label: "CPH (每小时接诊)",
          value: metrics.cph.toFixed(1),
          unit: "单/时",
          desc: "每小时的接诊量",
        },
        {
          emoji: "🔄",
          label: "复诊率",
          value: (metrics.revisitRate * 100).toFixed(2),
          unit: "%",
          desc: "患者再次就诊的比例",
        },
        {
          emoji: "📋",
          label: "总接诊量",
          value: String(metrics.totalOrders),
          unit: "单",
          desc: "本周期内总接诊单数",
        },
        {
          emoji: "⏱️",
          label: "平均响应时间",
          value: String(metrics.avgResponseTime),
          unit: "分钟",
          desc: "从接单到首次回复的平均时间",
        },
        {
          emoji: "🕟",
          label: "在线时长",
          value: String(metrics.onlineHours),
          unit: "小时",
          desc: "本周期内累计在线时长",
        },
      ]
    : null;

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="mx-auto max-w-[640px]">
        <div className="mb-4 rounded-xl bg-white p-6 shadow-[0_1px_4px_rgba(55,176,146,0.06)]">
          <h3 className="mb-4 flex items-center gap-2 text-[17px] font-bold text-[#1a1a2e]">
            📊 个人数据查询
          </h3>
          <div className="flex gap-[10px] mb-2">
            <input
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleQuery()}
              placeholder="请输入医生账号"
              className="flex-1 rounded-[10px] border-[1.5px] border-[#B8DFD2] px-[14px] py-[10px] text-sm outline-none transition-colors duration-150 focus:border-[#2D9A7E]"
            />
            <button
              onClick={handleQuery}
              className="cursor-pointer rounded-[10px] bg-[#2D9A7E] px-6 py-[10px] text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#268A6F] disabled:cursor-not-allowed disabled:bg-[#7DC9B5]"
            >
              查询
            </button>
          </div>
          <p className="text-xs text-[#aaa]">查询周期：自然月</p>
          {error && (
            <p className="mt-[10px] text-[13px] text-[#e53e3e]">⚠️ {error}</p>
          )}
        </div>

        {!metrics && !error && (
          <div className="py-[60px] text-center">
            <div className="mb-3 text-5xl">📊</div>
            <div className="text-[15px] text-[#ccc]">
              输入账号后点击查询，查看个人指标
            </div>
          </div>
        )}

        {metrics && tier && (
          <>
            <p className="mb-4 text-[13px] text-[#666]">
              账号：<strong>{queriedAccount}</strong>，查询周期：自然月{" "}
              <span className="ml-3 text-[#aaa]">数据更新于 {queryDate}</span>
            </p>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
              {cards!.map((card, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[#D5EDE5] bg-white p-[18px_20px] shadow-[0_1px_4px_rgba(55,176,146,0.06)]"
                >
                  <div className="mb-[6px] text-[22px]">{card.emoji}</div>
                  <div className="mb-1 text-xs text-[#888]">{card.label}</div>
                  <div className="text-[28px] font-bold text-[#1F7A5E]">
                    {card.value}
                    <span className="ml-1 text-[13px] font-normal text-[#aaa]">
                      {card.unit}
                    </span>
                  </div>
                  <div className="mt-[6px] text-[11px] text-[#bbb]">
                    {card.desc}
                  </div>
                </div>
              ))}

              <div
                className="col-span-full rounded-xl border-[1.5px] p-[18px_20px] shadow-[0_1px_4px_rgba(55,176,146,0.06)]"
                style={{
                  background: tier.bgColor,
                  borderColor: tier.borderColor,
                }}
              >
                <div className="mb-[10px] flex items-center gap-[10px]">
                  <span className="text-[13px] font-semibold text-[#666]">
                    📈 下次预计分层
                  </span>
                  <span className="rounded bg-[#f0f0f0] px-[6px] py-[2px] text-[11px] text-[#aaa]">
                    v1.1 · 7月2日起
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <span
                    className="min-w-[48px] text-5xl font-extrabold leading-none"
                    style={{ color: tier.gradeColor }}
                  >
                    {tier.grade}
                  </span>
                  <div className="flex-1">
                    <p className="mb-2 text-[13px] font-medium text-[#444]">
                      {tier.summary}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-md border border-[#e5e7eb] bg-white px-2 py-[3px] text-[11px] text-[#555]">
                        ⭐五星好评 {(metrics.starRating * 100).toFixed(1)}% →{" "}
                        {tier.starScore}分×50%
                      </span>
                      <span className="rounded-md border border-[#e5e7eb] bg-white px-2 py-[3px] text-[11px] text-[#555]">
                        📈CPH {Math.round(metrics.cph)} → {tier.cphScore}分×25%
                      </span>
                      <span className="rounded-md border border-[#e5e7eb] bg-white px-2 py-[3px] text-[11px] text-[#555]">
                        🔄复诊率 {(metrics.revisitRate * 100).toFixed(2)}% →{" "}
                        {tier.revisitScore}分×25%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-[#ccc]">
              数据每周一自动更新
            </p>
          </>
        )}
      </div>
    </div>
  );
}
