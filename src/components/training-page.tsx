"use client";

import { ExternalLink, Loader2 } from "lucide-react";

type DeptCard = {
  name: string;
  key: string;
  icon: string;
  color: string;
  desc: string;
  type: "internal" | "external" | "todo";
  url?: string;
};

const DEPTS: DeptCard[] = [
  {
    name: "皮肤科",
    key: "dermatology",
    icon: "🧴",
    color: "#FFE4E1",
    desc: "皮肤常见疾病\n模拟问诊训练",
    type: "external",
    url: "https://4b2zfrjw5t.coze.site/",
  },
  {
    name: "皮肤科2",
    key: "dermatology2",
    icon: "🧪",
    color: "#E0F2F1",
    desc: "湿疹/痤疮/荨麻疹\n角色扮演训练",
    type: "internal",
  },
  {
    name: "妇科",
    key: "gynecology",
    icon: "🩺",
    color: "#FFF0F5",
    desc: "妇科常见疾病\n产前咨询模拟",
    type: "internal",
  },
  {
    name: "呼吸内科",
    key: "respiratory",
    icon: "🫁",
    color: "#E6F7FF",
    desc: "呼吸科常见疾病\n问诊训练",
    type: "internal",
  },
  {
    name: "耳鼻咽喉科",
    key: "ent",
    icon: "👂",
    color: "#E8F5E9",
    desc: "耳鼻咽喉常见疾病\n问诊训练",
    type: "internal",
  },
  {
    name: "眼科",
    key: "ophthalmology",
    icon: "👁️",
    color: "#FFF3E0",
    desc: "眼科常见疾病\n问诊训练",
    type: "internal",
  },
  {
    name: "感染内科",
    key: "infectious",
    icon: "🛡️",
    color: "#FFEBEE",
    desc: "感染性疾病\n问诊训练",
    type: "internal",
  },
  {
    name: "男科",
    key: "andrology",
    icon: "💊",
    color: "#F0F5FF",
    desc: "男科常见疾病\n模拟训练",
    type: "todo",
  },
  {
    name: "儿科",
    key: "pediatrics",
    icon: "👶",
    color: "#FFF7E6",
    desc: "儿科常见疾病\n小儿问诊模拟",
    type: "external",
    url: "https://tfhcfc6wkk.coze.site",
  },
  {
    name: "妇科2",
    key: "gynecology2",
    icon: "🌸",
    color: "#FCE4EC",
    desc: "妇科问诊强化训练\n升级版交互界面",
    type: "internal",
  },
  {
    name: "心血管内科",
    key: "cardiology",
    icon: "❤️",
    color: "#FFECE8",
    desc: "心血管常见疾病\n问诊训练",
    type: "todo",
  },
  {
    name: "内分泌科",
    key: "endocrinology",
    icon: "🧬",
    color: "#F9F0FF",
    desc: "内分泌常见疾病\n模拟训练",
    type: "todo",
  },
  {
    name: "消化内科",
    key: "gastroenterology",
    icon: "🥗",
    color: "#F6FFED",
    desc: "消化科常见疾病\n问诊训练",
    type: "todo",
  },
];

type TrainingPageProps = {
  onDeptSelect: (deptName: string, deptKey: string) => void;
};

export function TrainingPage({ onDeptSelect }: TrainingPageProps) {
  const handleCardClick = (dept: DeptCard) => {
    if (dept.type === "external" && dept.url) {
      window.open(dept.url, "_blank");
    } else if (dept.type === "internal") {
      onDeptSelect(dept.name, dept.key);
    }
    // todo 类型不处理
  };

  return (
    <div className="bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-6 md:p-8">
      {/* 标题区 */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-lg bg-[#E8F5F0] flex items-center justify-center">
          <svg className="w-5 h-5 text-[#37B092]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="11" width="18" height="10" rx="2" />
            <circle cx="12" cy="5" r="2" />
            <path d="M12 7v4" />
            <line x1="8" y1="16" x2="8" y2="16" />
            <line x1="16" y1="16" x2="16" y2="16" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-[#1a1a1a]">AI模拟训练仓</h2>
      </div>
      <p className="text-sm text-[#666] ml-11 mb-6">
        选择科室，AI模拟真实患者问诊，反复练习提升能力，训练后自动生成评估报告
      </p>

      {/* 科室卡片网格 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
        {DEPTS.map((dept) => (
          <button
            key={dept.key}
            onClick={() => handleCardClick(dept)}
            className={`group relative bg-white rounded-xl p-5 border border-[#eeeeee] transition-all duration-150 hover:shadow-[0_4px_12px_rgba(55,176,146,0.12)] hover:-translate-y-0.5 text-center ${
              dept.type === "todo" ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
            }`}
            disabled={dept.type === "todo"}
          >
            {/* 状态标签 */}
            {dept.type === "todo" && (
              <div className="absolute top-3 right-3 flex items-center gap-0.5 text-[10px] text-[#999] bg-[#f5f5f5] px-1.5 py-0.5 rounded">
                <Loader2 className="w-3 h-3" />
                敬请期待
              </div>
            )}

            {/* 圆形图标 */}
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-2xl mx-auto mb-3 group-hover:scale-105 transition-transform"
              style={{ backgroundColor: dept.color }}
            >
              {dept.icon}
            </div>

            {/* 科室名称 */}
            <h3 className="text-[15px] font-semibold text-[#333] mb-1.5">{dept.name}</h3>

            {/* 描述 */}
            <p className="text-xs text-[#999] leading-relaxed whitespace-pre-line">
              {dept.desc}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
