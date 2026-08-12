// 妇科2病例数据（界面风格复用呼吸内科，智能体沿用妇科扣子 Bot）

export interface Gyn2PatientCase {
  id: string;
  title: string;
  difficulty: "基础" | "进阶" | "复杂";
  tags: string[];
  patientProfile: {
    age: number;
    gender: "男" | "女";
    complaint: string;
    background: string;
  };
  description: string;
  botId: string; // 扣子 Bot ID
}

export interface Gyn2Department {
  id: string;
  name: string;
  icon: string;
  description: string;
  cases: Gyn2PatientCase[];
}

export const gyn2Departments: Gyn2Department[] = [
  {
    id: "gynecology2",
    name: "妇科2",
    icon: "女性专科",
    description: "妇科常见疾病问诊训练",
    cases: [
      {
        id: "gyn2-1",
        title: "基础妇科问诊",
        difficulty: "基础",
        tags: ["妇科常见病", "问诊技巧"],
        patientProfile: {
          age: 32,
          gender: "女",
          complaint: "外阴瘙痒伴白带增多1周",
          background: "32岁女性，已婚，1周前出现外阴瘙痒，伴白带增多，呈豆腐渣样，夜间瘙痒明显。自行外用洗液冲洗，症状无明显缓解。既往体健，无药物过敏史。月经规律，G1P1，顺产1次。",
        },
        description: "32岁女性，外阴瘙痒伴白带增多，考察医生妇科常见病问诊和鉴别诊断能力",
        botId: "7655585144732467236",
      },
      {
        id: "gyn2-2",
        title: "妇科常见病综合",
        difficulty: "进阶",
        tags: ["多种疾病", "综合问诊"],
        patientProfile: {
          age: 45,
          gender: "女",
          complaint: "月经紊乱伴潮热出汗3个月",
          background: "45岁女性，近3个月出现月经紊乱，周期从28天延长到40-50天，经量减少。同时伴有潮热出汗，每日发作3-4次，夜间明显，影响睡眠。情绪波动大，易烦躁。既往体健，无高血压糖尿病史。G2P1，避孕方式为避孕套。",
        },
        description: "45岁女性，月经紊乱伴更年期症状，考察医生围绝经期综合征的问诊与处理",
        botId: "7655586914993045513",
      },
      {
        id: "gyn2-3",
        title: "阴道炎相关病例",
        difficulty: "基础",
        tags: ["阴道炎", "鉴别诊断"],
        patientProfile: {
          age: 28,
          gender: "女",
          complaint: "阴道分泌物增多伴异味5天",
          background: "28岁女性，5天前出现阴道分泌物增多，灰白色，稀薄，有鱼腥味，同房后加重。轻度外阴瘙痒，不明显。既往有类似发作史1次。月经规律，末次月经半月前。性伴侣固定。",
        },
        description: "28岁女性，阴道分泌物异常，考察医生阴道炎的鉴别诊断和规范处理",
        botId: "7655588832255033385",
      },
    ],
  },
];

export function getGyn2DepartmentById(deptId: string): Gyn2Department | undefined {
  return gyn2Departments.find((d) => d.id === deptId);
}

export function getGyn2CaseById(deptId: string, caseId: string): Gyn2PatientCase | undefined {
  const dept = getGyn2DepartmentById(deptId);
  return dept?.cases.find((c) => c.id === caseId);
}

// 判断是否妇科2科室（走扣子 Bot 模式）
export const GYNECOLOGY2_DEPT_ID = "gynecology2";
export function isGynecology2(deptId: string): boolean {
  return deptId === GYNECOLOGY2_DEPT_ID;
}
