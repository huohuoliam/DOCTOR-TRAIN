"use client";

import { useState, useEffect, useMemo } from "react";
import {
  BarChart3,
  Users,
  Activity,
  Award,
  Search,
  Filter,
  ChevronDown,
  Lock,
  X,
  FileText,
  Download,
  Eye,
  MessageSquare,
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  FileEdit,
} from "lucide-react";

const ADMIN_PASSWORD = "admin123";
const STORAGE_KEY = "jd_doctor_training_records";

export type EvaluationItem = {
  name: string;
  score: number;
  maxScore: number;
  comment: string;
};

export type ChatMessage = {
  role: "doctor" | "patient";
  content: string;
  time?: string;
};

export type TrainingRecord = {
  id: string;
  doctorName: string;
  doctorId: string;
  department: string;
  caseName: string;
  score: number;
  level: string;
  totalMessages: number;
  duration: number; // 秒
  completedAt: number; // timestamp
  violations: number;
  evaluationSummary?: string;
  evaluationItems?: EvaluationItem[];
  messages?: ChatMessage[];
  patientInfo?: string;
  manualReview?: {
    status: "pending" | "passed" | "failed";
    problemSummary?: string;
    comment?: string;
    reviewedBy?: string;
    reviewedAt?: number;
  };
};

type AdminPanelProps = {
  onClose: () => void;
};

// Mock 初始数据（演示用）
const MOCK_RECORDS: TrainingRecord[] = [
  {
    id: "r1",
    doctorName: "张医生",
    doctorId: "doc001",
    department: "呼吸内科",
    caseName: "慢阻肺急性加重",
    score: 85,
    level: "良好",
    totalMessages: 24,
    duration: 480,
    completedAt: Date.now() - 3600000 * 2,
    violations: 1,
    patientInfo: "男性，68岁，反复咳嗽咳痰10年，加重伴气促3天",
    evaluationSummary:
      "整体问诊流程规范，能够围绕慢阻肺急性加重进行系统询问，但在鉴别诊断方面不够深入，用药建议缺少禁忌症说明。",
    evaluationItems: [
      { name: "问诊完整性", score: 18, maxScore: 20, comment: "主诉、现病史询问完整，既往史略有欠缺" },
      { name: "诊断准确性", score: 17, maxScore: 20, comment: "主诊断正确，鉴别诊断考虑不够全面" },
      { name: "治疗方案", score: 16, maxScore: 20, comment: "用药基本正确，但缺少剂量和疗程说明" },
      { name: "沟通表达", score: 18, maxScore: 20, comment: "表达清晰，患者理解良好" },
      { name: "服务规范", score: 16, maxScore: 20, comment: "有一次回复稍显简短，建议更耐心" },
    ],
    messages: [
      { role: "patient", content: "医生你好，我最近咳嗽得厉害，还有点喘不上气。" },
      { role: "doctor", content: "您好，请问您这种情况有多久了？以前有没有类似发作过？" },
      { role: "patient", content: "大概3天了，以前也经常咳嗽，冬天更严重。" },
      { role: "doctor", content: "请问有没有痰？痰是什么颜色的？有没有发烧？" },
      { role: "patient", content: "有痰，是黄色的，有点粘。不发烧。" },
      { role: "doctor", content: "以前有没有被诊断过慢性支气管炎或者慢阻肺？" },
    ],
  },
  {
    id: "r2",
    doctorName: "李医生",
    doctorId: "doc002",
    department: "呼吸内科",
    caseName: "社区获得性肺炎",
    score: 92,
    level: "优秀",
    totalMessages: 18,
    duration: 360,
    completedAt: Date.now() - 3600000 * 5,
    violations: 0,
    patientInfo: "女性，35岁，发热咳嗽5天，伴胸痛",
    evaluationSummary: "问诊逻辑清晰，诊断准确，治疗方案规范，沟通到位，表现优秀。",
    evaluationItems: [
      { name: "问诊完整性", score: 20, maxScore: 20, comment: "问诊全面系统，覆盖所有要点" },
      { name: "诊断准确性", score: 20, maxScore: 20, comment: "诊断准确，鉴别诊断充分" },
      { name: "治疗方案", score: 18, maxScore: 20, comment: "方案规范，建议完善" },
      { name: "沟通表达", score: 19, maxScore: 20, comment: "表达清晰，态度良好" },
      { name: "服务规范", score: 15, maxScore: 20, comment: "符合服务规范要求" },
    ],
  },
  {
    id: "r3",
    doctorName: "王医生",
    doctorId: "doc003",
    department: "皮肤科2",
    caseName: "湿疹 — 张女士",
    score: 78,
    level: "合格",
    totalMessages: 32,
    duration: 720,
    completedAt: Date.now() - 86400000,
    violations: 2,
    patientInfo: "女性，28岁，双手红斑丘疹伴瘙痒1周",
  },
  {
    id: "r4",
    doctorName: "张医生",
    doctorId: "doc001",
    department: "呼吸内科",
    caseName: "哮喘急性发作",
    score: 65,
    level: "待提升",
    totalMessages: 15,
    duration: 240,
    completedAt: Date.now() - 86400000 * 2,
    violations: 3,
    patientInfo: "男性，25岁，反复发作性喘息3年，再发1天",
  },
  {
    id: "r5",
    doctorName: "赵医生",
    doctorId: "doc004",
    department: "妇科",
    caseName: "患者1",
    score: 88,
    level: "良好",
    totalMessages: 20,
    duration: 400,
    completedAt: Date.now() - 86400000 * 3,
    violations: 0,
  },
];

export async function saveTrainingRecord(record: Omit<TrainingRecord, "id" | "completedAt">) {
  if (typeof window === "undefined") return;
  try {
    const res = await fetch("/api/training-records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(record),
    });
    if (!res.ok) {
      console.error("保存训练记录失败:", await res.text());
    }
  } catch (e) {
    console.error("保存训练记录失败", e);
  }
}

function loadRecords(): TrainingRecord[] {
  if (typeof window === "undefined") return MOCK_RECORDS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const records: TrainingRecord[] = raw ? JSON.parse(raw) : [];
    // 如果没有本地记录，用 mock 数据初始化展示效果
    if (records.length === 0) return MOCK_RECORDS;
    return records;
  } catch {
    return MOCK_RECORDS;
  }
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}分${s}秒`;
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDateFull(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function getScoreColor(score: number): string {
  if (score >= 90) return "text-[#16a34a]";
  if (score >= 80) return "text-[#37B092]";
  if (score >= 70) return "text-[#f59e0b]";
  return "text-[#dc2626]";
}

function getLevelBg(level: string): string {
  if (level === "优秀") return "bg-green-100 text-green-700";
  if (level === "良好") return "bg-emerald-100 text-emerald-700";
  if (level === "合格") return "bg-yellow-100 text-yellow-700";
  return "bg-red-100 text-red-700";
}

// 导出 CSV
function exportToCSV(records: TrainingRecord[]) {
  const headers = [
    "记录ID",
    "医生姓名",
    "医生工号",
    "科室",
    "病例",
    "得分",
    "等级",
    "对话轮数",
    "违规次数",
    "训练时长(秒)",
    "完成时间",
    "评估总结",
    "审核状态",
    "审核问题总结",
    "审核评语",
    "审核人",
    "审核时间",
  ];
  const rows = records.map((r) => [
    r.id,
    r.doctorName,
    r.doctorId,
    r.department,
    r.caseName,
    r.score,
    r.level,
    r.totalMessages,
    r.violations,
    r.duration,
    formatDateFull(r.completedAt),
    (r.evaluationSummary || "").replace(/\n/g, " "),
    r.manualReview?.status === "passed"
      ? "已通过"
      : r.manualReview?.status === "failed"
      ? "未通过"
      : "待审核",
    (r.manualReview?.problemSummary || "").replace(/\n/g, " "),
    (r.manualReview?.comment || "").replace(/\n/g, " "),
    r.manualReview?.reviewedBy || "",
    r.manualReview?.reviewedAt
      ? formatDateFull(r.manualReview.reviewedAt)
      : "",
  ]);

  const csvContent =
    "\uFEFF" +
    [headers, ...rows]
      .map((row) =>
        row
          .map((cell) => {
            const s = String(cell ?? "");
            if (s.includes(",") || s.includes('"') || s.includes("\n")) {
              return `"${s.replace(/"/g, '""')}"`;
            }
            return s;
          })
          .join(",")
      )
      .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `训练记录_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function AdminPanel({ onClose }: AdminPanelProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [records, setRecords] = useState<TrainingRecord[]>([]);
  const [searchText, setSearchText] = useState("");
  const [deptFilter, setDeptFilter] = useState("全部科室");
  const [reviewFilter, setReviewFilter] = useState("全部审核状态");
  const [doctorFilter, setDoctorFilter] = useState("全部医生");
  const [activeDropdown, setActiveDropdown] = useState<"dept" | "review" | "doctor" | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<TrainingRecord | null>(null);

  const [loading, setLoading] = useState(false);

  const fetchRecords = async () => {
    try {
      const token = localStorage.getItem("training_admin_token");
      const res = await fetch("/api/training-records/admin/list?page=1&size=9999", {
        headers: { "X-Admin-Token": token || "" },
      });
      const data = await res.json();
      if (data.success) {
        setRecords((data.data?.rows || []) as TrainingRecord[]);
      }
    } catch (e) {
      console.error("加载记录失败:", e);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchRecords();
    }
  }, [isLoggedIn]);

  // 点击外部关闭下拉
  useEffect(() => {
    if (!activeDropdown) return;
    const handler = () => setActiveDropdown(null);
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [activeDropdown]);

  const departments = useMemo(() => {
    const depts = new Set(records.map((r) => r.department));
    return ["全部科室", ...Array.from(depts)];
  }, [records]);

  const reviewStatuses = ["全部审核状态", "待审核", "已通过", "未通过"];

  const doctors = useMemo(() => {
    const docSet = new Set(records.map((r) => r.doctorName));
    return ["全部医生", ...Array.from(docSet)];
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchSearch =
        !searchText ||
        r.caseName.includes(searchText) ||
        r.doctorId.includes(searchText);
      const matchDept = deptFilter === "全部科室" || r.department === deptFilter;
      const matchReview =
        reviewFilter === "全部审核状态" ||
        (reviewFilter === "待审核" && !r.manualReview) ||
        (reviewFilter === "已通过" && r.manualReview?.status === "passed") ||
        (reviewFilter === "未通过" && r.manualReview?.status === "failed");
      const matchDoctor = doctorFilter === "全部医生" || r.doctorName === doctorFilter;
      return matchSearch && matchDept && matchReview && matchDoctor;
    });
  }, [records, searchText, deptFilter, reviewFilter, doctorFilter]);

  // 统计数据
  const stats = useMemo(() => {
    const totalTrainings = records.length;
    const uniqueDoctors = new Set(records.map((r) => r.doctorId)).size;
    const avgScore =
      totalTrainings > 0
        ? Math.round(records.reduce((sum, r) => sum + r.score, 0) / totalTrainings)
        : 0;
    const totalViolations = records.reduce((sum, r) => sum + r.violations, 0);

    // 各科室训练次数
    const deptStats: Record<string, number> = {};
    records.forEach((r) => {
      deptStats[r.department] = (deptStats[r.department] || 0) + 1;
    });

    // 等级分布
    const levelStats: Record<string, number> = { 优秀: 0, 良好: 0, 合格: 0, 待提升: 0 };
    records.forEach((r) => {
      if (levelStats[r.level] !== undefined) levelStats[r.level]++;
    });

    return { totalTrainings, uniqueDoctors, avgScore, totalViolations, deptStats, levelStats };
  }, [records]);

  // 筛选变化时，若当前选中记录不在结果中则清空选中
  useEffect(() => {
    if (filteredRecords.length === 0) {
      setSelectedRecord(null);
      return;
    }
    const currentMatch = filteredRecords.find((r) => r.id === selectedRecord?.id);
    if (!currentMatch) {
      setSelectedRecord(null);
    }
  }, [filteredRecords]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/training-records/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        setIsLoggedIn(true);
        setPassword("");
        setErrorMsg("");
        localStorage.setItem("training_admin_token", data.token);
      } else {
        setErrorMsg(data.error || "密码错误，请重试");
      }
    } catch (err) {
      setErrorMsg("登录失败，请重试");
    }
  };

  const handleDeleteRecord = async (id: string) => {
    if (!confirm("确定要删除这条记录吗？")) return;
    try {
      const token = localStorage.getItem("training_admin_token");
      const res = await fetch(`/api/training-records/admin/${id}`, {
        method: "DELETE",
        headers: { "X-Admin-Token": token || "" },
      });
      if (!res.ok) {
        const err = await res.json();
        alert("删除失败：" + (err.error || "未知错误"));
        return;
      }
      setRecords(records.filter((r) => r.id !== id));
    } catch (e) {
      alert("删除失败：" + (e as Error).message);
    }
  };

  const handleExport = () => {
    const token = localStorage.getItem("training_admin_token") || "";
    const url = `/api/training-records/admin/export?department=${encodeURIComponent(deptFilter)}&doctor=${encodeURIComponent(doctorFilter)}&status=${encodeURIComponent(reviewFilter)}`;
    fetch(url, { headers: { "X-Admin-Token": token } })
      .then((res) => {
        if (!res.ok) throw new Error("导出失败");
        return res.blob();
      })
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `training_records_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      })
      .catch((e) => alert("导出失败：" + e.message));
  };

  // 登录页
  if (!isLoggedIn) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-6 p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#37B092] flex items-center justify-center">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-[#1a1a1a]">运营后台</h2>
                <p className="text-xs text-[#999]">请输入管理员密码</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-[#666]" />
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMsg("");
                }}
                placeholder="请输入管理员密码"
                className="w-full px-4 py-3 rounded-lg border border-[#eeeeee] text-sm focus:outline-none focus:border-[#37B092] transition-colors"
                autoFocus
              />
              {errorMsg && <p className="mt-2 text-xs text-red-500">{errorMsg}</p>}
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#37B092] text-white text-sm font-medium hover:bg-[#2D9A7E] transition-colors"
            >
              登录
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-[#999]">默认密码：admin123</p>
        </div>
      </div>
    );
  }

  // 后台主界面
  return (
    <div className="fixed inset-0 z-[100] bg-[#f5f5f5] overflow-hidden flex flex-col">
      {/* 顶部栏 */}
      <div className="h-14 bg-white border-b border-[#eeeeee] flex items-center justify-between px-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#37B092] flex items-center justify-center">
            <BarChart3 className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-[#1a1a1a]">运营后台 - 训练数据管理</span>
        </div>
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-[#666] hover:bg-gray-100 transition-colors"
        >
          <X className="w-4 h-4" />
          退出后台
        </button>
      </div>

      {/* 内容区 — 左右布局 */}
      <div className="flex-1 overflow-hidden flex">
        {/* 左侧：训练记录列表 */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-none space-y-4">
            {/* 数据卡片 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={Activity} iconColor="bg-[#37B092]" label="训练总次数" value={stats.totalTrainings} unit="次" />
              <StatCard icon={Users} iconColor="bg-[#1677ff]" label="参与医生数" value={stats.uniqueDoctors} unit="人" />
              <StatCard icon={Award} iconColor="bg-[#f59e0b]" label="平均得分" value={stats.avgScore} unit="分" />
              <StatCard icon={FileText} iconColor="bg-[#dc2626]" label="违规总次数" value={stats.totalViolations} unit="次" />
            </div>

            {/* 分布图表 */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* 科室训练分布 */}
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <h3 className="font-semibold text-[#1a1a1a] mb-3 text-sm">科室训练分布</h3>
                <div className="space-y-2">
                  {Object.entries(stats.deptStats).map(([dept, count]) => {
                    const max = Math.max(...Object.values(stats.deptStats));
                    const pct = max > 0 ? (count / max) * 100 : 0;
                    return (
                      <div key={dept}>
                        <div className="flex justify-between text-xs mb-0.5">
                          <span className="text-[#333]">{dept}</span>
                          <span className="text-[#999]">{count} 次</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#37B092] rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  {Object.keys(stats.deptStats).length === 0 && (
                    <p className="text-center text-[#999] text-xs py-4">暂无数据</p>
                  )}
                </div>
              </div>

              {/* 等级分布 */}
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <h3 className="font-semibold text-[#1a1a1a] mb-3 text-sm">成绩等级分布</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(stats.levelStats).map(([level, count]) => (
                    <div
                      key={level}
                      className={`rounded-lg p-3 text-center ${getLevelBg(level)}`}
                    >
                      <div className="text-xl font-bold">{count}</div>
                      <div className="text-xs mt-0.5">{level}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 筛选栏 */}
            <div className="bg-white rounded-xl p-4 shadow-sm flex flex-wrap items-center gap-3">
              {/* 科室下拉 */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setActiveDropdown(activeDropdown === "dept" ? null : "dept")}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#eeeeee] text-sm text-[#333] hover:bg-gray-50 min-w-[130px] justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-[#999]" />
                    {deptFilter}
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#999]" />
                </button>
                {activeDropdown === "dept" && (
                  <div className="absolute top-full left-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-[#eeeeee] py-1 z-10 max-h-60 overflow-y-auto">
                    {departments.map((dept) => (
                      <button
                        key={dept}
                        onClick={() => {
                          setDeptFilter(dept);
                          setActiveDropdown(null);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                          deptFilter === dept ? "text-[#37B092] font-medium" : "text-[#333]"
                        }`}
                      >
                        {dept}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 审核状态下拉 */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setActiveDropdown(activeDropdown === "review" ? null : "review")}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#eeeeee] text-sm text-[#333] hover:bg-gray-50 min-w-[140px] justify-between"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#999]" />
                    {reviewFilter}
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#999]" />
                </button>
                {activeDropdown === "review" && (
                  <div className="absolute top-full left-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-[#eeeeee] py-1 z-10">
                    {reviewStatuses.map((status) => (
                      <button
                        key={status}
                        onClick={() => {
                          setReviewFilter(status);
                          setActiveDropdown(null);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                          reviewFilter === status ? "text-[#37B092] font-medium" : "text-[#333]"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 医生姓名下拉 */}
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setActiveDropdown(activeDropdown === "doctor" ? null : "doctor")}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#eeeeee] text-sm text-[#333] hover:bg-gray-50 min-w-[140px] justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#999]" />
                    {doctorFilter}
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#999]" />
                </button>
                {activeDropdown === "doctor" && (
                  <div className="absolute top-full left-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-[#eeeeee] py-1 z-10 max-h-60 overflow-y-auto">
                    {doctors.map((doc) => (
                      <button
                        key={doc}
                        onClick={() => {
                          setDoctorFilter(doc);
                          setActiveDropdown(null);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                          doctorFilter === doc ? "text-[#37B092] font-medium" : "text-[#333]"
                        }`}
                      >
                        {doc}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 搜索框 */}
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[#999] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索工号/病例"
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#eeeeee] text-sm focus:outline-none focus:border-[#37B092]"
                />
              </div>

              <div className="text-sm text-[#999] ml-auto">
                共 {filteredRecords.length} 条记录
              </div>

              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#37B092] text-white text-sm hover:bg-[#2D9A7E] transition-colors"
              >
                <Download className="w-4 h-4" />
                导出 CSV
              </button>
            </div>

            {/* 记录表格 */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <RecordsTable
                records={filteredRecords}
                onDelete={handleDeleteRecord}
                onView={(r) => setSelectedRecord(r)}
                selectedId={selectedRecord?.id}
              />
            </div>

            {filteredRecords.length === 0 && (
              <div className="bg-white rounded-xl p-12 text-center shadow-sm">
                <p className="text-[#999] text-sm">暂无训练记录</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 详情弹窗（全屏） */}
      {selectedRecord && (
        <RecordDetail
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
          onSaveReview={(recordId, review) => {
            const updated = records.map((r) =>
              r.id === recordId
                ? { ...r, manualReview: review }
                : r
            );
            setRecords(updated);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            setSelectedRecord(updated.find((r) => r.id === recordId) || null);
          }}
        />
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  iconColor,
  label,
  value,
  unit,
}: {
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  label: string;
  value: number;
  unit: string;
}) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#666]">{label}</p>
          <p className="text-2xl font-bold text-[#1a1a1a] mt-1">
            {value}
            <span className="text-sm font-normal text-[#999] ml-1">{unit}</span>
          </p>
        </div>
        <div className={`w-10 h-10 rounded-lg ${iconColor} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );
}

function RecordsTable({
  records,
  onDelete,
  onView,
  simple,
  selectedId,
}: {
  records: TrainingRecord[];
  onDelete: (id: string) => void;
  onView: (record: TrainingRecord) => void;
  simple?: boolean;
  selectedId?: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 text-[#666] text-left">
            <th className="px-4 py-3 font-medium">医生</th>
            <th className="px-4 py-3 font-medium">科室</th>
            <th className="px-4 py-3 font-medium">病例</th>
            <th className="px-4 py-3 font-medium">得分</th>
            <th className="px-4 py-3 font-medium">等级</th>
            <th className="px-4 py-3 font-medium">对话轮数</th>
            <th className="px-4 py-3 font-medium">违规</th>
            <th className="px-4 py-3 font-medium">审核状态</th>
            <th className="px-4 py-3 font-medium">完成时间</th>
            {!simple && <th className="px-4 py-3 font-medium">操作</th>}
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr
              key={record.id}
              className={`border-t border-[#eeeeee] hover:bg-gray-50 cursor-pointer transition-colors ${
                selectedId === record.id ? "bg-[#E8F5F0]" : ""
              }`}
              onClick={() => onView(record)}
            >
              <td className="px-4 py-3">
                <div className="text-[#333]">{record.doctorName}</div>
                <div className="text-xs text-[#999]">{record.doctorId}</div>
              </td>
              <td className="px-4 py-3 text-[#333]">{record.department}</td>
              <td className="px-4 py-3 text-[#333] max-w-[160px] truncate">
                {record.caseName}
              </td>
              <td className={`px-4 py-3 font-semibold ${getScoreColor(record.score)}`}>
                {record.score}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-xs ${getLevelBg(
                    record.level
                  )}`}
                >
                  {record.level}
                </span>
              </td>
              <td className="px-4 py-3 text-[#666]">{record.totalMessages} 轮</td>
              <td className="px-4 py-3">
                <span
                  className={record.violations > 0 ? "text-red-500" : "text-[#999]"}
                >
                  {record.violations} 次
                </span>
              </td>
              <td className="px-4 py-3">
                {record.manualReview?.status === "passed" && (
                  <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                    <CheckCircle className="w-3 h-3" /> 已通过
                  </span>
                )}
                {record.manualReview?.status === "failed" && (
                  <span className="inline-flex items-center gap-1 text-xs text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                    <XCircle className="w-3 h-3" /> 未通过
                  </span>
                )}
                {(!record.manualReview?.status || record.manualReview.status === "pending") && (
                  <span className="text-xs text-[#999]">待审核</span>
                )}
              </td>
              <td className="px-4 py-3 text-[#999] text-xs">{formatDate(record.completedAt)}</td>
              {!simple && (
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onView(record)}
                      className="text-xs text-[#37B092] hover:text-[#2D9A7E] flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" />
                      详情
                    </button>
                    <button
                      onClick={() => onDelete(record.id)}
                      className="text-xs text-red-500 hover:text-red-600"
                    >
                      删除
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
          {records.length === 0 && (
            <tr>
              <td
                colSpan={simple ? 9 : 10}
                className="px-4 py-12 text-center text-[#999]"
              >
                暂无训练记录
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// 记录详情弹窗
function RecordDetail({
  record,
  onClose,
  onSaveReview,
  inline = false,
}: {
  record: TrainingRecord;
  onClose: () => void;
  onSaveReview: (recordId: string, review: NonNullable<TrainingRecord["manualReview"]>) => void;
  inline?: boolean;
}) {
  const [activeDetailTab, setActiveDetailTab] = useState<"basic" | "chat" | "evaluation">(
    record.evaluationItems && record.evaluationItems.length > 0 ? "basic" : "basic"
  );
  const [reviewForm, setReviewForm] = useState({
    status: record.manualReview?.status || ("pending" as const),
    problemSummary: record.manualReview?.problemSummary || "",
    comment: record.manualReview?.comment || "",
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveReview = async () => {
    setIsSaving(true);
    onSaveReview(record.id, {
      ...reviewForm,
      reviewedBy: "运营管理员",
      reviewedAt: Date.now(),
    });
    setTimeout(() => setIsSaving(false), 500);
  };

  return (
    <div className={`${inline ? "w-full h-full" : "fixed inset-0 z-[110] bg-black/50 flex items-center justify-center p-4"}`}>
      <div className={`bg-white ${inline ? "rounded-none w-full h-full" : "rounded-2xl shadow-2xl w-[95vw] max-w-[1400px] h-[92vh]"} flex flex-col`}>
        {/* 顶部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eeeeee] flex-shrink-0">
          <div>
            <h3 className="text-lg font-semibold text-[#1a1a1a]">训练记录详情</h3>
            <p className="text-xs text-[#999] mt-0.5">
              {record.doctorName} · {record.department} · {record.caseName}
            </p>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg hover:bg-gray-100 transition-colors ${inline ? "hidden" : ""}`}
          >
            <X className="w-5 h-5 text-[#666]" />
          </button>
        </div>

        {/* Tab */}
        <div className="flex gap-1 px-6 border-b border-[#eeeeee] flex-shrink-0">
          {[
            { key: "basic", label: "基本信息", icon: FileText },
            { key: "chat", label: "对话记录", icon: MessageSquare },
            { key: "evaluation", label: "评估报告", icon: Award },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveDetailTab(tab.key as typeof activeDetailTab)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm border-b-2 transition-colors ${
                activeDetailTab === tab.key
                  ? "border-[#37B092] text-[#37B092] font-medium"
                  : "border-transparent text-[#666] hover:text-[#333]"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* 内容 */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeDetailTab === "basic" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <InfoItem label="医生姓名" value={record.doctorName} />
                <InfoItem label="医生工号" value={record.doctorId} />
                <InfoItem label="科室" value={record.department} />
                <InfoItem label="病例" value={record.caseName} />
                <InfoItem label="得分" value={`${record.score} 分`} highlight />
                <InfoItem label="等级" value={record.level} level={record.level} />
                <InfoItem label="对话轮数" value={`${record.totalMessages} 轮`} />
                <InfoItem label="违规次数" value={`${record.violations} 次`} warn={record.violations > 0} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <InfoItem label="训练时长" value={formatDuration(record.duration)} />
                <InfoItem label="完成时间" value={formatDateFull(record.completedAt)} />
                <InfoItem label="记录ID" value={record.id} />
              </div>

              {record.patientInfo && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="text-sm font-medium text-[#1a1a1a] mb-2">患者信息</h4>
                  <p className="text-sm text-[#666] leading-relaxed">{record.patientInfo}</p>
                </div>
              )}
            </div>
          )}

          {activeDetailTab === "chat" && (
            <div className="flex gap-5 h-full">
              {/* 左侧：对话记录 */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-3">
                {record.messages && record.messages.length > 0 ? (
                  record.messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === "doctor" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                          msg.role === "doctor"
                            ? "bg-[#37B092] text-white rounded-br-sm"
                            : "bg-gray-100 text-[#333] rounded-bl-sm"
                        }`}
                      >
                        <div className="text-xs opacity-60 mb-1">
                          {msg.role === "doctor" ? "医生" : "患者"}
                        </div>
                        <div className="leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-[#999] text-sm">
                    <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    暂无对话记录
                  </div>
                )}
              </div>

              {/* 右侧：人工审核侧栏 */}
              <div className="w-80 flex-shrink-0 border-l border-[#eeeeee] pl-5 -my-6 py-6 pr-2">
                <div className="sticky top-0">
                  <div className="flex items-center gap-2 mb-5">
                    <FileEdit className="w-5 h-5 text-[#37B092]" />
                    <h4 className="font-semibold text-[#1a1a1a]">评估</h4>
                    {reviewForm.status === "passed" && (
                      <span className="ml-auto text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> 已通过
                      </span>
                    )}
                    {reviewForm.status === "failed" && (
                      <span className="ml-auto text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> 未通过
                      </span>
                    )}
                    {reviewForm.status === "pending" && (
                      <span className="ml-auto text-xs bg-gray-100 text-[#666] px-2 py-0.5 rounded-full">
                        待审核
                      </span>
                    )}
                  </div>

                  {/* 问题总结 */}
                  <div className="mb-4">
                    <label className="block text-sm text-[#333] mb-2 font-medium">
                      问题总结
                    </label>
                    <textarea
                      value={reviewForm.problemSummary}
                      onChange={(e) => setReviewForm({ ...reviewForm, problemSummary: e.target.value })}
                      placeholder="记录本次训练存在的问题..."
                      className="w-full h-28 px-3 py-2 text-sm border border-[#eeeeee] rounded-lg resize-none focus:outline-none focus:border-[#37B092] placeholder:text-[#bbb]"
                    />
                  </div>

                  {/* 总结评语 */}
                  <div className="mb-5">
                    <label className="block text-sm text-[#333] mb-2 font-medium">
                      总结评语
                    </label>
                    <textarea
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                      placeholder="填写整体评价和建议..."
                      className="w-full h-28 px-3 py-2 text-sm border border-[#eeeeee] rounded-lg resize-none focus:outline-none focus:border-[#37B092] placeholder:text-[#bbb]"
                    />
                  </div>

                  {/* 训练结果 */}
                  <div className="mb-5">
                    <label className="block text-sm text-[#333] mb-2 font-medium">
                      训练结果
                    </label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setReviewForm({ ...reviewForm, status: "passed" })}
                        className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-colors ${
                          reviewForm.status === "passed"
                            ? "bg-[#37B092] text-white"
                            : "bg-gray-50 text-[#666] border border-[#eeeeee] hover:bg-gray-100"
                        }`}
                      >
                        <CheckCircle className="w-4 h-4" />
                        通过
                      </button>
                      <button
                        onClick={() => setReviewForm({ ...reviewForm, status: "failed" })}
                        className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-colors ${
                          reviewForm.status === "failed"
                            ? "bg-red-500 text-white"
                            : "bg-gray-50 text-[#666] border border-[#eeeeee] hover:bg-gray-100"
                        }`}
                      >
                        <XCircle className="w-4 h-4" />
                        未通过
                      </button>
                    </div>
                  </div>

                  {/* 保存按钮 */}
                  <button
                    onClick={handleSaveReview}
                    disabled={isSaving}
                    className="w-full py-2.5 bg-[#37B092] text-white rounded-lg text-sm font-medium hover:bg-[#2D9A7E] transition-colors disabled:opacity-50"
                  >
                    {isSaving ? "保存中..." : "保存评估"}
                  </button>

                  {/* 审核信息 */}
                  {record.manualReview?.reviewedAt && (
                    <div className="mt-4 text-xs text-[#999] text-center">
                      {record.manualReview.reviewedBy && `审核人：${record.manualReview.reviewedBy} · `}
                      上次审核：{formatDateFull(record.manualReview.reviewedAt)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeDetailTab === "evaluation" && (
            <div className="space-y-6">
              {/* 总分展示 */}
              <div className="bg-gradient-to-r from-[#37B092] to-[#2D9A7E] rounded-xl p-6 text-white">
                <div className="text-sm opacity-80">综合得分</div>
                <div className="text-5xl font-bold mt-1">{record.score}</div>
                <div className="text-sm mt-2">
                  等级：<span className="font-semibold">{record.level}</span>
                </div>
              </div>

              {/* 评估总结 */}
              {record.evaluationSummary && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="text-sm font-medium text-[#1a1a1a] mb-2">评估总结</h4>
                  <p className="text-sm text-[#666] leading-relaxed">
                    {record.evaluationSummary}
                  </p>
                </div>
              )}

              {/* 分项得分 */}
              {record.evaluationItems && record.evaluationItems.length > 0 ? (
                <div>
                  <h4 className="text-sm font-medium text-[#1a1a1a] mb-3">分项评估</h4>
                  <div className="space-y-3">
                    {record.evaluationItems.map((item, idx) => {
                      const pct = (item.score / item.maxScore) * 100;
                      const color =
                        pct >= 90
                          ? "bg-[#16a34a]"
                          : pct >= 80
                          ? "bg-[#37B092]"
                          : pct >= 70
                          ? "bg-[#f59e0b]"
                          : "bg-[#dc2626]";
                      return (
                        <div key={idx} className="bg-white border border-[#eeeeee] rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-[#333]">{item.name}</span>
                            <span className="text-sm font-semibold text-[#1a1a1a]">
                              {item.score}/{item.maxScore}
                            </span>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                            <div
                              className={`h-full ${color} rounded-full transition-all`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="text-xs text-[#999] leading-relaxed">{item.comment}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-[#999] text-sm">
                  <Award className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  暂无评估数据
                </div>
              )}

              {/* 违规记录 */}
              {record.violations > 0 && (
                <div className="bg-[#FFF1F0] border border-[#FFCCC7] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <h4 className="text-sm font-medium text-red-700">违规提醒</h4>
                  </div>
                  <p className="text-sm text-red-600">
                    本次训练共检测到 <span className="font-semibold">{record.violations}</span> 次违规
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  label,
  value,
  highlight,
  warn,
  level,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  warn?: boolean;
  level?: string;
}) {
  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <div className="text-xs text-[#999] mb-1">{label}</div>
      {level ? (
        <div className="text-sm font-semibold">
          <span className={`inline-block px-2 py-0.5 rounded text-xs ${getLevelBg(level)}`}>
            {value}
          </span>
        </div>
      ) : (
        <div
          className={`text-sm font-semibold ${
            highlight ? "text-[#37B092]" : warn ? "text-red-500" : "text-[#333]"
          }`}
        >
          {value}
        </div>
      )}
    </div>
  );
}
