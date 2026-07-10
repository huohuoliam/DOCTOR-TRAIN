"use client";

interface Department {
  key: string;
  name: string;
  emoji: string;
  type: "external" | "internal" | "todo";
  url?: string;
}

const DEPARTMENTS: Department[] = [
  { key: "dermatology", name: "皮肤科", emoji: "🩺", type: "external", url: "https://4b2zfrjw5t.coze.site/" },
  { key: "gynecology", name: "妇科", emoji: "👩‍⚕️", type: "internal" },
  { key: "respiratory", name: "呼吸内科", emoji: "🫁", type: "todo" },
  { key: "andrology", name: "男科", emoji: "👨‍⚕️", type: "todo" },
  { key: "pediatrics", name: "儿科", emoji: "👶", type: "external", url: "https://tfhcfc6wkk.coze.site" },
];

interface TrainingPanelProps {
  onDeptSelect: (deptName: string, deptKey: string) => void;
}

export function TrainingPanel({ onDeptSelect }: TrainingPanelProps) {
  const handleEnter = (dept: Department) => {
    if (dept.type === "external" && dept.url) {
      window.open(dept.url, "_blank");
    } else if (dept.type === "internal") {
      onDeptSelect(dept.name, dept.key);
    }
    // todo 类型不做处理
  };

  return (
    <div className="flex h-full items-center justify-center bg-[#f5f7fa]">
      <div className="w-full max-w-[520px] rounded-xl bg-white p-8 shadow-[0_1px_4px_rgba(55,176,146,0.06)]">
        <h2 className="mb-2 text-center text-xl font-bold text-[#1a1a2e]">
          🤖 AI模拟训练仓
        </h2>
        <p className="mb-8 text-center text-sm text-[#888]">
          选择科室，调取你的模拟训练仓
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept.key}
              onClick={() => handleEnter(dept)}
              disabled={dept.type === "todo"}
              className={`relative flex cursor-pointer flex-col items-center gap-2 rounded-xl border bg-white px-4 py-5 transition-all duration-150 ${
                dept.type === "todo"
                  ? "border-gray-100 opacity-50 cursor-not-allowed"
                  : "border-[#D5EDE5] hover:border-[#37B092] hover:bg-[#E8F5F0] hover:shadow-[0_2px_8px_rgba(55,176,146,0.15)]"
              }`}
            >
              <span className="text-[28px]">{dept.emoji}</span>
              <span className="text-sm font-semibold text-[#1a1a2e]">
                {dept.name}
              </span>
              {dept.type === "external" && (
                <span className="absolute top-2 right-2 text-[10px] px-1.5 py-0.5 rounded bg-[#E8F5F0] text-[#37B092]">
                  外链
                </span>
              )}
              {dept.type === "internal" && (
                <span className="absolute top-2 right-2 text-[10px] px-1.5 py-0.5 rounded bg-[#37B092] text-white">
                  可用
                </span>
              )}
              {dept.type === "todo" && (
                <span className="absolute top-2 right-2 text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-400">
                  敬请期待
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
