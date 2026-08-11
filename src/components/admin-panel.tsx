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
  TrendingUp,
  FileText,
} from "lucide-react";

const ADMIN_PASSWORD = "admin123";
const STORAGE_KEY = "jd_doctor_training_records";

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

export function saveTrainingRecord(record: Omit<TrainingRecord, "id" | "completedAt">) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const records: TrainingRecord[] = raw ? JSON.parse(raw) : [];
    const newRecord: TrainingRecord = {
      ...record,
      id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      completedAt: Date.now(),
    };
    records.unshift(newRecord);
    // 最多保留 500 条
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, 500)));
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

export function AdminPanel({ onClose }: AdminPanelProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [records, setRecords] = useState<TrainingRecord[]>([]);
  const [searchText, setSearchText] = useState("");
  const [deptFilter, setDeptFilter] = useState("全部");
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "records">("overview");

  useEffect(() => {
    if (isLoggedIn) {
      setRecords(loadRecords());
    }
  }, [isLoggedIn]);

  const departments = useMemo(() => {
    const depts = new Set(records.map((r) => r.department));
    return ["全部", ...Array.from(depts)];
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchSearch =
        !searchText ||
        r.doctorName.includes(searchText) ||
        r.caseName.includes(searchText) ||
        r.doctorId.includes(searchText);
      const matchDept = deptFilter === "全部" || r.department === deptFilter;
      return matchSearch && matchDept;
    });
  }, [records, searchText, deptFilter]);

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

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsLoggedIn(true);
      setErrorMsg("");
    } else {
      setErrorMsg("密码错误，请重试");
    }
  };

  const handleDeleteRecord = (id: string) => {
    if (!confirm("确定要删除这条记录吗？")) return;
    const newRecords = records.filter((r) => r.id !== id);
    setRecords(newRecords);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
  };

  const handleClearAll = () => {
    if (!confirm("确定要清空所有训练记录吗？此操作不可恢复。")) return;
    setRecords([]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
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
              {errorMsg && (
                <p className="mt-2 text-xs text-red-500">{errorMsg}</p>
              )}
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#37B092] text-white text-sm font-medium hover:bg-[#2D9A7E] transition-colors"
            >
              登录
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-[#999]">
            默认密码：admin123
          </p>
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

      {/* Tab 切换 */}
      <div className="bg-white border-b border-[#eeeeee] px-6 flex-shrink-0">
        <div className="flex gap-1">
          {[
            { key: "overview", label: "数据概览", icon: TrendingUp },
            { key: "records", label: "训练记录", icon: FileText },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as "overview" | "records")}
              className={`flex items-center gap-2 px-5 py-3 text-sm border-b-2 transition-colors ${
                activeTab === tab.key
                  ? "border-[#37B092] text-[#37B092] font-medium"
                  : "border-transparent text-[#666] hover:text-[#333]"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 内容区 */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === "overview" && (
          <div className="max-w-6xl mx-auto space-y-6">
            {/* 数据卡片 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                icon={Activity}
                iconColor="bg-[#37B092]"
                label="训练总次数"
                value={stats.totalTrainings}
                unit="次"
              />
              <StatCard
                icon={Users}
                iconColor="bg-[#1677ff]"
                label="参与医生数"
                value={stats.uniqueDoctors}
                unit="人"
              />
              <StatCard
                icon={Award}
                iconColor="bg-[#f59e0b]"
                label="平均得分"
                value={stats.avgScore}
                unit="分"
              />
              <StatCard
                icon={FileText}
                iconColor="bg-[#dc2626]"
                label="违规总次数"
                value={stats.totalViolations}
                unit="次"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* 科室训练分布 */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="font-semibold text-[#1a1a1a] mb-4">科室训练分布</h3>
                <div className="space-y-3">
                  {Object.entries(stats.deptStats).map(([dept, count]) => {
                    const max = Math.max(...Object.values(stats.deptStats));
                    const pct = max > 0 ? (count / max) * 100 : 0;
                    return (
                      <div key={dept}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-[#333]">{dept}</span>
                          <span className="text-[#999]">{count} 次</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#37B092] rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  {Object.keys(stats.deptStats).length === 0 && (
                    <p className="text-center text-[#999] text-sm py-8">暂无数据</p>
                  )}
                </div>
              </div>

              {/* 等级分布 */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="font-semibold text-[#1a1a1a] mb-4">成绩等级分布</h3>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(stats.levelStats).map(([level, count]) => (
                    <div
                      key={level}
                      className={`rounded-lg p-4 text-center ${getLevelBg(level)}`}
                    >
                      <div className="text-2xl font-bold">{count}</div>
                      <div className="text-xs mt-1">{level}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 最近训练 */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-[#1a1a1a] mb-4">最近训练记录</h3>
              <RecordsTable records={records.slice(0, 5)} onDelete={handleDeleteRecord} simple />
            </div>
          </div>
        )}

        {activeTab === "records" && (
          <div className="max-w-6xl mx-auto space-y-4">
            {/* 筛选栏 */}
            <div className="bg-white rounded-xl p-4 shadow-sm flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[#999] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索医生姓名/工号/病例"
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#eeeeee] text-sm focus:outline-none focus:border-[#37B092]"
                />
              </div>

              <div className="relative">
                <button
                  onClick={() => setShowDeptDropdown(!showDeptDropdown)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#eeeeee] text-sm text-[#333] hover:bg-gray-50"
                >
                  <Filter className="w-4 h-4 text-[#999]" />
                  {deptFilter}
                  <ChevronDown className="w-4 h-4 text-[#999]" />
                </button>
                {showDeptDropdown && (
                  <div className="absolute top-full left-0 mt-1 w-36 bg-white rounded-lg shadow-lg border border-[#eeeeee] py-1 z-10">
                    {departments.map((dept) => (
                      <button
                        key={dept}
                        onClick={() => {
                          setDeptFilter(dept);
                          setShowDeptDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                          deptFilter === dept
                            ? "text-[#37B092] font-medium"
                            : "text-[#333]"
                        }`}
                      >
                        {dept}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="text-sm text-[#999] ml-auto">
                共 {filteredRecords.length} 条记录
              </div>

              <button
                onClick={handleClearAll}
                className="px-4 py-2 rounded-lg border border-red-200 text-sm text-red-500 hover:bg-red-50 transition-colors"
              >
                清空记录
              </button>
            </div>

            {/* 记录表格 */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <RecordsTable records={filteredRecords} onDelete={handleDeleteRecord} />
            </div>
          </div>
        )}
      </div>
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
  simple,
}: {
  records: TrainingRecord[];
  onDelete: (id: string) => void;
  simple?: boolean;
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
            <th className="px-4 py-3 font-medium">完成时间</th>
            {!simple && <th className="px-4 py-3 font-medium">操作</th>}
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id} className="border-t border-[#eeeeee] hover:bg-gray-50">
              <td className="px-4 py-3">
                <div className="text-[#333]">{record.doctorName}</div>
                <div className="text-xs text-[#999]">{record.doctorId}</div>
              </td>
              <td className="px-4 py-3 text-[#333]">{record.department}</td>
              <td className="px-4 py-3 text-[#333] max-w-[160px] truncate">{record.caseName}</td>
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
                  className={
                    record.violations > 0 ? "text-red-500" : "text-[#999]"
                  }
                >
                  {record.violations} 次
                </span>
              </td>
              <td className="px-4 py-3 text-[#999] text-xs">
                {formatDate(record.completedAt)}
              </td>
              {!simple && (
                <td className="px-4 py-3">
                  <button
                    onClick={() => onDelete(record.id)}
                    className="text-xs text-red-500 hover:text-red-600"
                  >
                    删除
                  </button>
                </td>
              )}
            </tr>
          ))}
          {records.length === 0 && (
            <tr>
              <td
                colSpan={simple ? 8 : 9}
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
