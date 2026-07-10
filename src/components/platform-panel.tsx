"use client";

import { QC_DATA, type QCLevel } from "@/lib/data";

const SERVICE_KEYS = [
  {
    title: "💡 服务要点",
    items: [
      { subtitle: "服务态度", points: ["耐心倾听患者诉求，不打断、不敷衍", "使用专业且易懂的语言，避免生硬医学术语堆砌", "给予患者充分的表达时间，不急于下结论", "主动安抚患者情绪，体现人文关怀"] },
      { subtitle: "专业规范", points: ["严格遵循诊疗规范和指南", "问诊思路清晰，主诉-现病史-既往史-个人史逻辑完整", "诊断建议有据可依，不做无依据的推断", "用药建议明确剂量、用法、疗程、注意事项"] },
      { subtitle: "沟通技巧", points: ["先确认患者的核心诉求再展开问诊", "适时总结回顾，确保信息准确", "用患者能理解的方式解释病情", "明确告知下一步该做什么，消除患者焦虑"] },
    ],
  },
  {
    title: "🩺 问诊流程",
    items: [
      { subtitle: "接诊开场", points: ["主动问候，表明身份：您好，我是XX科医生", "确认患者核心问题：请问您今天主要想咨询什么？", "简单说明问诊流程，让患者有预期"] },
      { subtitle: "病史采集", points: ["主诉：主要症状、持续时间、严重程度", "现病史：起病诱因、发展变化、伴随症状、已做处理", "既往史：既往疾病、手术史、过敏史、用药史", "个人史：生活习惯、职业、家族史（必要时）"] },
      { subtitle: "分析建议", points: ["根据收集信息给出初步判断或鉴别诊断", "明确建议：用药/检查/就医/观察", "详细说明用药方案：药名、剂量、用法、疗程", "交代注意事项和复诊/随访建议"] },
      { subtitle: "结束问诊", points: ["确认患者是否还有其他疑问", "温馨提示，给予鼓励", "完成病历书写，确保信息完整准确", "引导患者评价（自然引导，不诱导好评）"] },
    ],
  },
];

export function PlatformPanel() {
  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="mx-auto max-w-[800px]">
        {/* 服务要点 */}
        {SERVICE_KEYS.map((section, si) => (
          <div
            key={si}
            className="mb-4 rounded-xl bg-white p-5 shadow-[0_1px_4px_rgba(55,176,146,0.06)]"
          >
            <h3 className="mb-4 flex items-center gap-2 border-b-2 border-[#E8F5F0] pb-[10px] text-[17px] font-bold text-[#1a1a2e]">
              {section.title}
            </h3>
            {section.items.map((sub, j) => (
              <div
                key={j}
                className="mb-[14px] rounded-lg border-l-[3px] border-l-[#37B092] bg-[#f8faf9] px-4 py-3"
              >
                <h4 className="mb-2 text-sm font-semibold text-[#2D9A7E]">
                  {sub.subtitle}
                </h4>
                {sub.points.map((item: string, k: number) => (
                  <div
                    key={k}
                    className="relative pl-3 text-[13px] leading-[1.8] text-[#444] before:absolute before:left-0 before:font-bold before:text-[#37B092] before:content-['•']"
                  >
                    {item}
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}

        {/* 质检规则 */}
        <div className="mb-4 rounded-xl bg-white p-5 shadow-[0_1px_4px_rgba(55,176,146,0.06)]">
          <h3 className="mb-[14px] flex items-center gap-2 border-b-2 border-[#fee2e2] pb-[10px] text-[17px] font-bold text-[#1a1a2e]">
            ⚠️ 质检规则
          </h3>
          {QC_DATA.map((qc: QCLevel, i: number) => {
            const parts = qc.level.split("·");
            const levelName = parts[0].trim();
            const levelDesc = parts[1] ? parts[1].trim() : "";

            return (
              <div key={i} className="mb-4">
                <div className="mb-2 flex items-center gap-2">
                  <span
                    className="inline-block rounded-md px-[10px] py-[2px] text-xs font-semibold text-white"
                    style={{ background: qc.color }}
                  >
                    {levelName}
                  </span>
                  <span className="text-sm font-semibold text-[#1a1a2e]">
                    {levelDesc}
                  </span>
                </div>
                {qc.items.map((item, j: number) => (
                  <div
                    key={j}
                    className="mb-[6px] rounded-lg px-[14px] py-[10px] text-[13px] leading-[1.6]"
                    style={{ background: qc.bgColor }}
                  >
                    <div className="mb-[2px] font-semibold text-[#1a1a2e]">
                      {item.name}
                    </div>
                    <div className="text-[#666]">{item.desc}</div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
