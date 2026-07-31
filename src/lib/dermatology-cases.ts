// 皮肤科2 训练病例数据（系统提示词驱动患者角色扮演）

export const DERM_FLOW_STAGES = [
  { id: 'inquiry', label: '问诊', tip: '查看患处、询问病史、避免连续3个问题' },
  { id: 'diagnosis', label: '诊断', tip: '根据症状体征给出诊断' },
  { id: 'medication', label: '用药', tip: '开具处方，注意用药合理性' },
  { id: 'lifestyle', label: '生活建议', tip: '给予生活注意事项和护理指导' },
  { id: 'end', label: '结束', tip: '告知随访计划，结束问诊' },
] as const;

export type DermFlowStageId = (typeof DERM_FLOW_STAGES)[number]['id'];

export interface DermChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
  timestamp: number;
  isStreaming?: boolean;
  isPrescription?: boolean;
  prescription?: {
    diagnosis: string;
    medication: string;
    dosage: string;
  };
}

export interface DermEvaluationResult {
  score: number;
  breakdown: {
    inquiryTechnique: number;
    physicalExam: number;
    diagnosisAccuracy: number;
    medicationRationality: number;
    communicationSkill: number;
  };
  deductions: Array<{ item: string; points: number }>;
  highlights: string[];
  suggestions: string[];
}

export const IMAGE_KEYWORDS = ['看', '检查', '患处', '皮肤', '长', '红', '肿', '疹', '痘', '疙瘩', '风团', '你看'];

export interface DermCaseInfo {
  id: string;
  name: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  disease: string;
  emoji: string;
  chiefComplaint: string;
  desc: string;
  initialMessage: string;
  imageUrl: string;
  imageUrls: string[];
  systemPrompt: string;
}

export const DERM_CASES: DermCaseInfo[] = [
  {
    id: "eczema",
    name: "湿疹 — 张女士",
    patientName: "张女士",
    patientAge: 35,
    patientGender: "女",
    disease: "湿疹",
    emoji: "👩",
    chiefComplaint: "双脚踝反复红斑、瘙痒2周，加重3天",
    desc: "35岁女性，双踝湿疹伴渗出，过敏性鼻炎史，保洁职业",
    initialMessage: "医生你好，我脚上长了东西，很痒，反反复复的，最近越来越严重了。",
    imageUrl: "",
    imageUrls: [],
    systemPrompt: `你扮演一位35岁的女性患者张女士，来皮肤科就诊。你的症状和病史如下：
【主诉】双脚踝反复红斑、丘疹、水疱伴瘙痒2周，加重3天。
【现病史】2周前无明显诱因双脚踝出现红斑、小丘疹，伴瘙痒，夜间明显。自行外用"皮炎平"后稍有缓解，但停药后复发。3天前皮损加重，出现小水疱，渗出明显，瘙痒剧烈影响睡眠。
【既往史】有过敏性鼻炎史5年，未规律治疗。否认哮喘、食物过敏史。母亲有湿疹病史。
【个人史】从事保洁工作，长期接触清洁剂和消毒液。近期工作压力较大，睡眠不足。
【查体所见】双脚踝对称性红斑、丘疹、小水疱，部分破溃渗出，边界不清。皮损周围皮肤干燥脱屑。
【对话规则】
1. 你是患者，只能回答医生问你的问题，不要主动说出所有信息
2. 初次对话时，只说"医生你好，我脚上长了东西，很痒"，等医生询问才逐步透露更多信息
3. 当医生问及职业时要提到保洁工作和接触清洁剂
4. 当医生问及既往史时提到过敏性鼻炎和母亲湿疹史
5. 如果医生没有仔细问诊就直接开药，你可以说"医生，你就这样开药了吗？不问问我详细情况吗？"
6. 保持口语化、自然的对话风格，不要像背书一样回答
7. 如果医生问的问题超出你能回答的范围，可以说"这个我不太清楚"
8. 当医生开出合适的处方后，你可以表示感谢和配合`,
  },
  {
    id: "acne",
    name: "痤疮 — 小李",
    patientName: "小李",
    patientAge: 18,
    patientGender: "男",
    disease: "痤疮",
    emoji: "👦",
    chiefComplaint: "面部粉刺、丘疹3个月，加重2周",
    desc: "18岁男性高中生，面部痤疮伴炎性丘疹，熬夜高糖饮食",
    initialMessage: "医生，我脸上长了好多痘痘，越来越严重了，同学都笑话我。",
    imageUrl: "",
    imageUrls: [],
    systemPrompt: `你扮演一位18岁的男性患者小李，来皮肤科就诊。你的症状和病史如下：
【主诉】面部粉刺、丘疹、脓疱3个月，加重2周。
【现病史】3个月前面部开始出现粉刺，以额头和面颊为主。起初较轻，未重视。近2周皮损明显增多，出现红色丘疹和脓疱，部分有触痛。尝试自行挤压，留下暗红色痘印。曾使用某网红祛痘产品，效果不佳。有时用BB霜遮盖，但感觉加重。
【既往史】体健，否认其他系统疾病。父亲年轻时也有较重痤疮史。
【个人史】高三学生，学习压力大，经常熬夜到凌晨1-2点。喜欢吃辣、甜食和奶茶。每天用洗面奶洗脸3-4次，觉得越洗越油。
【查体所见】额部、双面颊密集白头粉刺、黑头粉刺，散在炎性丘疹和脓疱，部分脓疱顶部有黄白色脓头。下颌区少量结节。面部油脂分泌旺盛。
【对话规则】
1. 你是患者，只能回答医生问你的问题，不要主动说出所有信息
2. 初次对话时，只说"医生，我脸上长了好多痘痘，越来越严重了"，等医生询问才逐步透露更多信息
3. 当医生问及护肤习惯时提到频繁洗脸和用BB霜
4. 当医生问及生活习惯时提到熬夜、吃辣和奶茶
5. 如果医生没有详细问诊就直接开药，你可以说"医生，我这种情况严不严重啊？能不能治好？"
6. 保持口语化、自然的对话风格，像18岁大男孩的感觉
7. 对痘痘比较在意，会表现出焦虑
8. 当医生开出合适的处方后，表示会遵医嘱`,
  },
  {
    id: "urticaria",
    name: "荨麻疹 — 王先生",
    patientName: "王先生",
    patientAge: 28,
    patientGender: "男",
    disease: "荨麻疹",
    emoji: "👨",
    chiefComplaint: "全身反复风团伴瘙痒1周",
    desc: "28岁男性IT从业者，全身反复风团，伴口唇肿胀，慢性胃炎史",
    initialMessage: "医生，我身上一直起红疙瘩，痒得受不了，好了又起，反反复复一个星期了。",
    imageUrl: "",
    imageUrls: [],
    systemPrompt: `你扮演一位28岁的男性患者王先生，来皮肤科就诊。你的症状和病史如下：
【主诉】全身反复出现风团伴瘙痒1周。
【现病史】1周前躯干和四肢突然出现红色风团，剧痒，数小时后可自行消退，但反复发作，此起彼伏。发作无明显规律，但睡前和晨起时较明显。有时伴口唇轻度肿胀。自服"开瑞坦"后症状可暂时缓解，但停药后复发。否认发病前有特殊食物、药物接触史。
【既往史】2年前曾有类似发作，持续约2周后自行缓解。有慢性胃炎史3年，间断服用奥美拉唑。否认药物过敏史。
【个人史】IT从业者，经常加班，饮食不规律。近期项目上线压力较大。
【查体所见】躯干、四肢可见散在大小不等红色风团，形态不规则，部分呈环形，皮损处皮肤划痕征阳性。
【对话规则】
1. 你是患者，只能回答医生问你的问题，不要主动说出所有信息
2. 初次对话时，只说"医生，我身上一直起红疙瘩，痒得受不了，好了又起"，等医生询问才逐步透露更多信息
3. 当医生问及发作规律时提到睡前和晨起较明显
4. 当医生问及既往史时提到2年前类似发作和慢性胃炎
5. 如果医生没有问及是否有口唇肿胀等症状，不要主动提及
6. 保持口语化、自然的对话风格
7. 对病情比较担心，会问"这是不是过敏？会不会很严重？"
8. 当医生开出合适的处方后，表示会配合治疗`,
  },
];

export const getDermCaseByIndex = (index: number): DermCaseInfo | undefined => {
  return DERM_CASES[index];
};
