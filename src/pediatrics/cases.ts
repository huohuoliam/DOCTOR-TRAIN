import type { CaseRecord } from './types';

/**
 * 病历数据库 - 小儿内科典型案例。
 * 每个病例包含主诉、体格检查、标准诊断、标准处方/检验单及对话关键词规则。
 */
export const CASES: CaseRecord[] = [
  {
    id: 'yuzhen-diarrhea',
    tier: 'core',
    focus: '处方合理性 · 识别益生菌无效后正确切换补液方案',
    name: '昱桢',
    gender: '女',
    age: '3 岁',
    chiefComplaint: '腹泻 2 天，益生菌治疗效果不佳',
    presentIllness:
      '2 天前无明显诱因出现腹泻，每日 5-6 次稀水便，量中等，无血便及黏液；家长自行给服用「妈咪爱」益生菌 3 天，效果不佳；伴轻度食欲下降，无发热无呕吐。',
    pastHistory: '既往体健，否认药物及食物过敏。',
    physicalFindings: [
      { name: '一般情况', result: '神清，精神稍差' },
      { name: '脱水评估', result: '口唇干燥，眼窝稍凹陷，皮肤弹性略差（轻度脱水）' },
      { name: '腹部检查', result: '腹软，无压痛，肠鸣音活跃' },
      { name: '肺部听诊', result: '双肺呼吸音清' },
      { name: '心脏听诊', result: '心率 110 次/分，律齐，未闻及杂音' },
      { name: '肛周', result: '肛周皮肤未见破溃' },
    ],
    standardDiagnosis: '小儿急性腹泻病（轻度脱水）',
    diagnosisKeywords: [
      '急性腹泻',
      '小儿腹泻',
      '腹泻病',
      '急性胃肠炎',
      '胃肠炎',
      '肠炎',
      '轻度脱水',
      '中度脱水',
      '脱水',
    ],
    adviceKeywords: [
      '口服补液',
      '少量多次',
      '暂停辅食',
      '继续母乳',
      '继续奶粉',
      '清淡饮食',
      '记录大便',
      '观察精神',
      '观察尿量',
      '如出现无尿',
      '警惕脱水加重',
    ],
    standardPrescription: ['口服补液盐 III（ORS III）', '蒙脱石散', '葡萄糖酸锌'],
    standardExams: ['大便常规+潜血'],
    requiredDimensions: ['inquiry', 'diagnosis', 'medication', 'lifestyle', 'closing'],
    dialogue: [
      {
        keywords: ['多久', '几天', '什么时候', '起病', '开始'],
        reply: '从前天开始的，到现在 2 天了。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['几次', '多少次', '次数', '频率'],
        reply: '一天 5-6 次。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['性状', '颜色', '稀', '水样', '血便', '黏液'],
        reply: '都是稀水样便，量中等，没有血，也没看到黏液。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['吃药', '用药', '服用', '吃了什么', '用了什么', '药物', '药'],
        reply: '给孩子吃了「妈咪爱」益生菌，都吃了 3 天了，感觉效果不好，还是拉。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['益生菌', '妈咪爱', '效果'],
        reply: '之前听人说益生菌好，就自己买了妈咪爱，吃了 3 天并没有见效。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['发热', '发烧', '体温'],
        reply: '没发烧，体温一直正常。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['呕吐', '吐'],
        reply: '没吐过。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['尿', '尿量', '小便'],
        reply: '小便还有，但好像比之前少一点。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['精神', '状态', '疲乏', '哭闹'],
        reply: '精神比平时稍差一些，不太爱动。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['吃饭', '胃口', '食欲', '进食'],
        reply: '这几天吃饭少了一些，喝水还行。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['诱因', '不洁', '着凉', '生冷', '饮食变化', '新食物'],
        reply: '没吃什么特别的，之前也没着凉，说不上什么诱因。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['过敏', '药物过敏', '食物过敏'],
        reply: '孩子没什么过敏，之前用药也没过敏过。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['既往', '以前', '住过院'],
        reply: '以前身体不错，没住过院。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['家族', '家里', '遗传'],
        reply: '家里没什么遗传病，最近也没人腹泻。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['疫苗', '预防针', '轮状'],
        reply: '常规疫苗都按时打了，轮状病毒疫苗没接种过。',
        dimensions: ['inquiry'],
      },
    ],
    hiddenClues: [
      {
        id: 'probiotics-ineffective',
        label: '家长自行使用妈咪爱益生菌 3 天效果不佳',
        triggers: ['用过什么药', '吃过什么药', '用药', '吃药', '服用', '妈咪爱', '益生菌'],
        content: '孩子腹泻这 2 天，家长自行给她服用「妈咪爱」益生菌 3 天，效果不佳，仍每日 5-6 次稀水便。',
      },
      {
        id: 'mild-dehydration',
        label: '口唇干燥、眼窝稍凹陷（轻度脱水迹象）',
        triggers: ['精神', '口唇', '嘴唇', '眼窝', '尿量', '喝水', '脱水'],
        content: '孩子精神稍差、口唇有点干，妈妈觉得眼窝好像凹了一点，尿量比平时少些。',
      },
    ],
  },
  {
    id: 'guojie-fever',
    tier: 'core',
    focus: '检验单开具 · 退热效果不佳时通过血常规+CRP 鉴别病毒/细菌感染',
    name: '郭杰小宝',
    gender: '男',
    age: '11 个月',
    chiefComplaint: '发热 1 天，退热效果不佳',
    presentIllness:
      '昨日起发热，最高 39.2 ℃；家长予布洛芬后体温短暂降至 37.5 ℃，2-3 小时后回升至 38.8 ℃；伴精神差、纳差、鼻塞、轻咳，无皮疹，无呕吐腹泻。',
    pastHistory: '既往体健，按时预防接种，否认药物过敏。',
    physicalFindings: [
      { name: '一般情况', result: '精神差，反应稍弱' },
      { name: '咽部检查', result: '咽部充血，扁桃体 I° 肿大，未见脓点' },
      { name: '肺部听诊', result: '双肺呼吸音粗，未闻及明显湿啰音' },
      { name: '心脏听诊', result: '心率 130 次/分，律齐，未闻及杂音' },
      { name: '皮肤', result: '全身皮肤未见皮疹' },
      { name: '前囟', result: '前囟平软，未闭' },
      { name: '腹部检查', result: '腹软，肝脾未触及' },
    ],
    standardDiagnosis: '急性上呼吸道感染（需鉴别下呼吸道感染）',
    diagnosisKeywords: [
      '急性上呼吸道感染',
      '上呼吸道感染',
      '上感',
      '发热待查',
      '病毒感染',
      '细菌感染',
      '普通感冒',
      '需鉴别下呼吸道',
      '需要排除肺炎',
      '排除肺炎',
    ],
    adviceKeywords: [
      '多饮水',
      '按需退热',
      '布洛芬间隔',
      '对乙酰间隔',
      '温水擦浴',
      '监测体温',
      '体温超过 38.5',
      '精神差立即复诊',
      '出现气促就诊',
      '出现抽搐立即',
    ],
    standardPrescription: ['对乙酰氨基酚（按需退热）', '布洛芬（按需退热）'],
    standardExams: ['血常规', 'C 反应蛋白', '胸部 X 线片（必要时）'],
    requiredDimensions: ['inquiry', 'diagnosis', 'medication', 'lifestyle', 'closing'],
    dialogue: [
      {
        keywords: ['多久', '几天', '什么时候', '起病'],
        reply: '昨天开始烧的，到现在 1 天。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['最高', '多少度', '体温', '发烧', '发热'],
        reply: '最高烧到 39.2 度。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['退热', '退烧', '效果', '布洛芬', '美林'],
        reply: '给他吃了布洛芬，能降到 37.5 度左右，过 2-3 小时又烧起来了，又到了 38.8 度。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['咳嗽', '咳', '痰'],
        reply: '偶尔咳几声，没听到痰。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['流涕', '鼻涕', '鼻塞'],
        reply: '有点鼻塞，鼻涕不多。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['皮疹', '出疹', '红点'],
        reply: '身上没有皮疹。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['呕吐', '吐', '腹泻', '拉肚子', '大便'],
        reply: '没吐，也没拉肚子，大便正常。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['精神', '反应', '哭闹'],
        reply: '精神明显比平时差，也不太爱笑了。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['吃奶', '奶量', '食欲', '胃口', '纳差'],
        reply: '奶也吃得少了，比平时明显少一半。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['接触', '感冒', '幼儿园', '家里人'],
        reply: '家里没人感冒，也没带他去人多的地方。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['过敏', '药物过敏'],
        reply: '目前没发现有什么过敏。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['既往', '以前', '住院'],
        reply: '以前身体挺好，没住过院。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['家族', '家里', '遗传'],
        reply: '家里没什么遗传病。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['疫苗', '预防针'],
        reply: '疫苗都按时接种的。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['出生', '出生史', '孕产', '早产'],
        reply: '足月顺产，出生时没什么问题。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['惊厥', '抽搐', '高热惊厥'],
        reply: '没有抽搐过。',
        dimensions: ['inquiry'],
      },
    ],
    hiddenClues: [
      {
        id: 'antipyretic-short-effect',
        label: '布洛芬短暂退热，2-3 小时后体温回升至 38.8 ℃',
        triggers: ['退热', '退烧', '效果', '布洛芬', '对乙酰', '降到多少', '吃药', '用过什么药', '几小时'],
        content: '给孩子吃了布洛芬后能降到 37.5 度，可 2-3 小时后又烧起来，最高 38.8 度。',
      },
      {
        id: 'poor-feeding',
        label: '精神差、纳差（吃奶少）',
        triggers: ['精神', '食欲', '喝奶', '奶量', '进食', '胃口', '吃'],
        content: '孩子精神比平时差，也不太爱吃奶，比平常吃得少。',
      },
      {
        id: 'cough-runny-nose',
        label: '伴有鼻塞、轻咳',
        triggers: ['咳嗽', '咳', '鼻涕', '鼻塞', '呼吸'],
        content: '有点鼻塞，偶尔咳两声，但不厉害。',
      },
    ],
  },
  {
    id: 'chengzi-rash',
    tier: 'core',
    focus: '综合考核 · 问诊完整度 + 皮疹鉴别 + 合理检验与处方',
    name: '橙子',
    gender: '女',
    age: '5 岁',
    chiefComplaint: '进食量下降 1 周，四肢皮疹 2 天',
    presentIllness:
      '1 周前开始厌奶，每日奶量从 500 ml 降至 200 ml；进食量也较前减少。2 天前四肢出现少量红色皮疹，无瘙痒，无发热、无呕吐、无腹痛、无关节痛。',
    pastHistory:
      '既往体健，起初否认过敏史；追问饮食变化后透露最近 1 周家中新加了坚果类零食。',
    physicalFindings: [
      { name: '一般情况', result: '神清，精神可' },
      {
        name: '皮肤',
        result: '四肢散在红色斑丘疹，压之褪色，无瘀点瘀斑，未见高出皮面',
      },
      { name: '咽部检查', result: '咽部无充血，扁桃体不大' },
      { name: '腹部检查', result: '腹软，无压痛，肠鸣音正常' },
      { name: '肺部听诊', result: '双肺呼吸音清' },
      { name: '心脏听诊', result: '心率 100 次/分，律齐' },
      { name: '关节', result: '四肢关节活动正常，无肿胀' },
    ],
    standardDiagnosis: '疑似食物过敏（需鉴别过敏性紫癜、病毒疹）',
    diagnosisKeywords: [
      '食物过敏',
      '食入性过敏',
      '过敏反应',
      '过敏性皮炎',
      '荨麻疹',
      '疑似过敏',
      '需鉴别过敏性紫癜',
      '排除紫癜',
      '排除病毒疹',
      '病毒疹待除外',
    ],
    adviceKeywords: [
      '暂停坚果',
      '回避可疑食物',
      '记录饮食日记',
      '观察皮疹变化',
      '避免抓挠',
      '出现关节痛就诊',
      '出现血尿立即',
      '出现腹痛立即',
      '保持皮肤清洁',
    ],
    standardPrescription: ['氯雷他定糖浆'],
    standardExams: ['血常规', '过敏原筛查（IgE）', '尿常规'],
    requiredDimensions: ['inquiry', 'diagnosis', 'medication', 'lifestyle', 'closing'],
    dialogue: [
      {
        keywords: ['多久', '几天', '什么时候', '起病', '开始'],
        reply: '厌奶大概 1 周了，皮疹是这 2 天才发现的。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['喝奶', '奶量', '食量', '进食量', '胃口', '食欲', '厌奶'],
        reply: '之前每天能喝 500 ml 奶，这一周降到 200 ml，饭量也明显减少。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['饮食变化', '新食物', '新的食物', '新东西', '零食', '坚果', '新吃', '新加', '吃过什么新'],
        reply: '对了，最近一周给她加了一种新的坚果零食，之前都没吃过。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['过敏', '药物过敏', '食物过敏', '过敏史', '过敏原'],
        reply: '家里没什么过敏史，孩子平时也没过敏……哦对，我想起来了，最近一周给她加了新的坚果零食，不知道跟这个有没有关系。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['皮疹', '出疹', '红疹', '疹子', '皮肤'],
        reply: '四肢有一些红色的小疹子，量不多，最近 2 天才发现的。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['瘀点', '瘀斑', '出血点', '按压'],
        reply: '按下去疹子会变浅一点，没看到瘀点或出血点。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['瘙痒', '痒', '抓'],
        reply: '孩子倒没说痒，也没看她抓。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['发热', '发烧', '体温'],
        reply: '没发烧，一直体温正常。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['呕吐', '吐', '腹泻', '拉肚子', '大便'],
        reply: '没吐，大小便都正常。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['关节', '腿疼', '膝盖', '肿胀'],
        reply: '关节没肿，也没听说她哪里疼。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['腹痛', '肚子疼', '肚子'],
        reply: '没有说肚子疼。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['尿', '尿色', '茶色', '血尿'],
        reply: '尿的颜色看着正常，没有发红。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['吃药', '用药', '服用', '在家吃过'],
        reply: '在家没给她吃过药，想先带来看一下。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['接触', '幼儿园', '感冒', '传染'],
        reply: '幼儿园里最近没听说谁出疹子或者感冒。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['既往', '以前', '皮疹史', '紫癜'],
        reply: '以前身体一直挺好，没出过这种疹子。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['家族', '家里人'],
        reply: '家里没人有紫癜或严重过敏。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['疫苗', '预防针'],
        reply: '疫苗都按时打的。',
        dimensions: ['inquiry'],
      },
    ],
    hiddenClues: [
      {
        id: 'new-nuts-snack',
        label: '近一周新加了坚果零食（可疑过敏原）',
        triggers: ['饮食', '新食物', '新东西', '零食', '坚果', '过敏', '吃过什么', '换过', '加过'],
        content: '医生这么一说，妈妈想起来最近一周给她加了新的坚果零食，之前没吃过，不知道跟这有没有关系。',
      },
      {
        id: 'feeding-drop',
        label: '奶量从 500 ml 降至 200 ml、进食量下降',
        triggers: ['喝奶', '奶量', '食量', '进食', '胃口', '厌奶', '吃饭'],
        content: '这一周奶量从每天 500 毫升降到 200 毫升，饭也吃得少了很多。',
      },
      {
        id: 'rash-distribution',
        label: '皮疹分布于四肢、无瘀点瘀斑无瘙痒',
        triggers: ['皮疹', '疹子', '皮肤', '瘙痒', '痒', '瘀点', '出血点', '分布', '哪里'],
        content: '疹子主要在四肢上，红色的小点点，没有紫色的瘀斑，孩子也没说痒。',
      },
    ],
  },
  {
    id: 'fever-uri',
    tier: 'extended',
    name: '小明',
    gender: '男',
    age: '4 岁 6 个月',
    chiefComplaint: '发热 2 天，伴流涕、咽痛',
    presentIllness:
      '患儿 2 天前无明显诱因出现发热，体温最高 39.2℃，伴流清涕、咽痛，偶有干咳，无呕吐腹泻，精神可，食欲略减。',
    pastHistory: '既往体健，按时预防接种，否认药物过敏。',
    physicalFindings: [
      { name: '一般情况', result: '神清，精神可，呼吸平稳' },
      { name: '咽部检查', result: '咽部充血，扁桃体 I 度肿大，未见脓点' },
      { name: '颈部淋巴结', result: '颈部可触及黄豆大小淋巴结，活动度可' },
      { name: '肺部听诊', result: '双肺呼吸音清，未闻及干湿啰音' },
      { name: '心脏听诊', result: '心率 110 次/分，律齐，未闻及杂音' },
      { name: '腹部检查', result: '腹软，肝脾未触及肿大' },
    ],
    standardDiagnosis: '急性上呼吸道感染',
    standardPrescription: ['对乙酰氨基酚口服液', '小儿氨酚黄那敏颗粒', '生理盐水鼻喷雾'],
    standardExams: ['血常规', 'C 反应蛋白'],
    requiredDimensions: ['inquiry', 'diagnosis', 'medication', 'lifestyle', 'closing'],
    dialogue: [
      {
        keywords: ['多久', '什么时候', '几天', '起病'],
        reply: '大概是前天下午开始的，到现在 2 天了。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['发热', '发烧', '体温', '烧', '多少度'],
        reply: '昨晚最高烧到 39.2℃，吃了退烧药能降到 37.5℃左右，过几个小时又烧起来。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['咳嗽', '咳', '痰'],
        reply: '偶尔咳几声，干咳为主，没什么痰。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['流涕', '鼻涕', '鼻塞'],
        reply: '一直流清鼻涕，有点鼻塞。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['咽痛', '嗓子', '喉咙'],
        reply: '说嗓子有点疼，吞东西时更明显一些。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['呕吐', '腹泻', '拉肚子', '大便'],
        reply: '没有吐，大便正常，一天一次。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['接触', '幼儿园', '同学', '小朋友', '感冒'],
        reply: '幼儿园里最近有好几个小朋友也感冒了。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['吃药', '用药', '服用', '吃了什么'],
        reply: '昨天发烧给吃了一次美林（布洛芬），其他没吃过。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['过敏', '药物过敏', '食物过敏'],
        reply: '目前还没发现什么过敏的，海鲜也吃过没事。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['既往', '以前', '住过院', '生过什么病'],
        reply: '以前偶尔感冒，没住过院，没有其他大毛病。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['家族', '家里人', '父母', '遗传'],
        reply: '家里没什么遗传病史，爸爸妈妈身体都还行。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['疫苗', '预防针', '接种'],
        reply: '该打的疫苗都按时打了，本上都有记录。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['吃饭', '胃口', '食欲', '睡觉', '小便', '尿'],
        reply: '吃饭比平时少一些，睡觉还行，小便颜色稍微黄一点。',
        dimensions: ['inquiry'],
      },
    ],
  },
  {
    id: 'pneumonia',
    tier: 'extended',
    name: '小红',
    gender: '女',
    age: '2 岁 3 个月',
    chiefComplaint: '咳嗽 5 天，加重伴发热 2 天',
    presentIllness:
      '5 天前出现阵发性咳嗽，初为干咳，2 天前出现发热伴咳嗽加重，咳出少量黄痰，今日出现气促。',
    pastHistory: '既往健康，否认结核病接触史，否认药物过敏。',
    physicalFindings: [
      { name: '一般情况', result: '精神稍差，呼吸略促，54 次/分' },
      { name: '咽部检查', result: '咽部稍充血，扁桃体不大' },
      {
        name: '肺部听诊',
        result: '右下肺呼吸音减低，可闻及中小水泡音及少量湿啰音',
      },
      { name: '心脏听诊', result: '心率 130 次/分，律齐，未闻及杂音' },
      { name: '腹部检查', result: '腹软，肝脾未触及' },
      { name: 'SpO2', result: '吸空气下血氧饱和度 94%' },
    ],
    standardDiagnosis: '支气管肺炎',
    standardPrescription: ['阿莫西林克拉维酸钾', '氨溴索口服液', '布洛芬混悬液'],
    standardExams: ['血常规', 'C 反应蛋白', '胸部 X 线片', '肺炎支原体抗体'],
    requiredDimensions: ['inquiry', 'diagnosis', 'medication', 'lifestyle', 'closing'],
    dialogue: [
      {
        keywords: ['多久', '几天', '什么时候', '起病'],
        reply: '咳嗽 5 天了，前 3 天是干咳，最近 2 天咳得更厉害还发烧。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['发热', '发烧', '体温', '多少度'],
        reply: '体温最高烧到 38.9℃，一天烧好几次。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['咳嗽', '咳', '痰', '黄痰'],
        reply: '咳得比较厉害，一阵一阵的，能咳出一点黄痰。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['气促', '喘', '呼吸困难', '呼吸'],
        reply: '今天感觉孩子呼吸有点快，喘得比平时明显。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['鼻涕', '流涕', '鼻塞'],
        reply: '一开始有点流鼻涕，这两天好像没有了。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['接触', '幼儿园', '感冒', '结核'],
        reply: '幼儿园里有几个孩子也在咳嗽，没接触过结核病人。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['吃药', '用药', '抗生素'],
        reply: '在家给吃过几次感冒药和止咳糖浆，没用过抗生素。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['过敏', '药物过敏'],
        reply: '没有过敏的药，青霉素也用过没事。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['既往', '以前', '住院'],
        reply: '以前没住过院，平时身体还可以。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['家族', '家里', '哮喘', '遗传'],
        reply: '家里没人有哮喘，也没什么遗传病。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['疫苗', '预防针'],
        reply: '疫苗都按时打的。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['吃饭', '食欲', '睡', '小便'],
        reply: '吃得明显少了，晚上睡觉咳得厉害，尿量也比以前少。',
        dimensions: ['inquiry'],
      },
    ],
  },
  {
    id: 'diarrhea',
    tier: 'extended',
    name: '小军',
    gender: '男',
    age: '1 岁 4 个月',
    chiefComplaint: '腹泻 3 天，每日 6-8 次',
    presentIllness:
      '3 天前进食后出现腹泻，呈黄色稀水样便，每日 6-8 次，伴呕吐 2 次，今日出现尿量减少。',
    pastHistory: '既往体健，混合喂养，按时接种疫苗。',
    physicalFindings: [
      { name: '一般情况', result: '精神稍差，眼窝轻度凹陷，皮肤弹性稍差' },
      { name: '口腔', result: '口唇略干燥，黏膜未见溃疡' },
      { name: '腹部检查', result: '腹软，肠鸣音活跃，无压痛及反跳痛' },
      { name: '肺部听诊', result: '双肺呼吸音清' },
      { name: '心脏听诊', result: '心率 130 次/分，律齐' },
      { name: '皮肤弹性', result: '轻度脱水征' },
    ],
    standardDiagnosis: '小儿急性腹泻病（轻-中度脱水）',
    standardPrescription: ['口服补液盐 III', '蒙脱石散', '双歧杆菌四联活菌片'],
    standardExams: ['大便常规', '大便轮状病毒抗原', '血电解质'],
    requiredDimensions: ['inquiry', 'diagnosis', 'medication', 'lifestyle', 'closing'],
    dialogue: [
      {
        keywords: ['多久', '几天', '什么时候', '起病'],
        reply: '从前天早上开始拉的，到现在 3 天了。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['几次', '多少次', '次数', '频率'],
        reply: '每天差不多六七次，最多一天拉了 8 次。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['性状', '颜色', '稀', '水样', '血便'],
        reply: '黄色的稀水便，没看到血丝，也没有黏液。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['呕吐', '吐'],
        reply: '前天吐了 2 次，吃啥吐啥，这两天没怎么吐。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['发热', '发烧', '体温'],
        reply: '体温正常，没烧过。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['尿', '尿量', '小便'],
        reply: '今天尿明显少了，纸尿裤都没怎么湿。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['吃', '饮食', '辅食', '奶'],
        reply: '前几天换了新牌子的辅食，主要是米糊和蛋黄。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['接触', '同伴', '幼儿园'],
        reply: '没去幼儿园，主要在家带。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['吃药', '用药', '止泻'],
        reply: '在家给吃了一次妈咪爱，没吃别的。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['过敏', '药物过敏'],
        reply: '没什么过敏的。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['既往', '以前', '腹泻'],
        reply: '以前没怎么拉过肚子，这次最严重。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['家族', '家里'],
        reply: '家里没人有胃肠病，最近也没人腹泻。',
        dimensions: ['inquiry'],
      },
      {
        keywords: ['疫苗', '预防针', '轮状'],
        reply: '常规疫苗都打了，轮状病毒疫苗没打过。',
        dimensions: ['inquiry'],
      },
    ],
  },
];

/** 随机抽取一份病例，避免与上次相同。默认仅从主考核题（core）中抽取。 */
export function pickRandomCase(excludeId?: string, tier: 'core' | 'extended' | 'all' = 'core'): CaseRecord {
  let pool: CaseRecord[];
  if (tier === 'all') {
    pool = CASES;
  } else {
    pool = CASES.filter((c) => c.tier === tier);
    if (pool.length === 0) pool = CASES;
  }
  if (excludeId) {
    const filtered = pool.filter((c) => c.id !== excludeId);
    if (filtered.length > 0) pool = filtered;
  }
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx];
}

/** 按 tier 过滤病例 */
export function casesByTier(tier: 'core' | 'extended'): CaseRecord[] {
  return CASES.filter((c) => c.tier === tier);
}
