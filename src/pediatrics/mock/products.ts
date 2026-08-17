/**
 * 商品咨询面板 - Mock 商品数据
 * 仅用于演示，全部使用通用名，不使用任何真实品牌 / 商标 / 生产厂家。
 */

export interface MockProduct {
  id: string;
  name: string;
  category: 'medicine' | 'supplement' | 'baby_care';
  spec: string;
  brief: string;
  indication?: string;
}

export const MOCK_PRODUCTS: MockProduct[] = [
  // ---- 药品 (12) ----
  {
    id: 'amox-granule',
    name: '阿莫西林颗粒',
    category: 'medicine',
    spec: '250mg × 12 袋',
    brief: '口服青霉素类抗生素，常用于敏感菌所致的上、下呼吸道感染及中耳炎。',
    indication: '细菌性上呼吸道感染、中耳炎、泌尿道感染等',
  },
  {
    id: 'cefaclor-susp',
    name: '头孢克洛干混悬剂',
    category: 'medicine',
    spec: '125mg × 12 袋',
    brief: '第二代头孢菌素，适用于敏感菌引起的轻中度感染。',
    indication: '急性咽炎、扁桃体炎、中耳炎、支气管炎',
  },
  {
    id: 'acetaminophen-drops',
    name: '对乙酰氨基酚滴剂',
    category: 'medicine',
    spec: '15ml:1.6g / 瓶',
    brief: '婴幼儿常用退热镇痛药，起效较快，适合 3 个月以上婴儿。',
    indication: '普通感冒或流行性感冒引起的发热、头痛',
  },
  {
    id: 'ibuprofen-susp',
    name: '布洛芬混悬液',
    category: 'medicine',
    spec: '100ml:2g / 瓶',
    brief: '非甾体抗炎退热药，适用于 6 个月以上儿童。',
    indication: '儿童普通感冒或流行性感冒引起的发热、轻至中度疼痛',
  },
  {
    id: 'cetirizine-drops',
    name: '盐酸西替利嗪滴剂',
    category: 'medicine',
    spec: '10ml:0.1g / 瓶',
    brief: '第二代抗组胺药，缓解过敏性症状，嗜睡作用较轻。',
    indication: '过敏性鼻炎、荨麻疹、皮肤瘙痒',
  },
  {
    id: 'ambroxol-oral',
    name: '盐酸氨溴索口服溶液',
    category: 'medicine',
    spec: '100ml:0.3g / 瓶',
    brief: '祛痰药，促进呼吸道黏液排出，适合痰多不易咳出。',
    indication: '急慢性支气管炎引起的痰液黏稠、排痰困难',
  },
  {
    id: 'pediatric-fever-cough',
    name: '小儿肺热咳喘口服液',
    category: 'medicine',
    spec: '10ml × 6 支',
    brief: '中成药，用于小儿肺热引起的咳嗽、喘息。',
    indication: '热邪犯肺所致的咳嗽、痰黄、喘息',
  },
  {
    id: 'bacillus-probiotic',
    name: '枯草杆菌二联活菌颗粒',
    category: 'medicine',
    spec: '1g × 10 袋',
    brief: '益生菌制剂，调节肠道菌群，用于消化不良、腹泻。',
    indication: '消化不良、肠道菌群失调引起的腹泻、腹胀',
  },
  {
    id: 'montmorillonite-powder',
    name: '蒙脱石散',
    category: 'medicine',
    spec: '3g × 10 袋',
    brief: '消化道黏膜保护剂，吸附病原体与毒素，用于急慢性腹泻。',
    indication: '成人及儿童的急、慢性腹泻',
  },
  {
    id: 'calcium-zinc-oral',
    name: '葡萄糖酸钙锌口服溶液',
    category: 'medicine',
    spec: '10ml × 12 支',
    brief: '补充钙、锌微量元素，适用于缺钙、缺锌引起的营养不良。',
    indication: '钙锌缺乏引起的生长发育迟缓、食欲下降',
  },
  {
    id: 'vitd3-drops',
    name: '维生素 D3 滴剂',
    category: 'medicine',
    spec: '400 单位 × 30 粒',
    brief: '促进钙磷吸收，预防佝偻病，婴幼儿常规补充。',
    indication: '维生素 D 缺乏性佝偻病的预防与治疗',
  },
  {
    id: 'enema-sachet',
    name: '开塞露',
    category: 'medicine',
    spec: '20ml × 6 支',
    brief: '外用润滑通便，用于小儿便秘时临时通便。',
    indication: '小儿便秘、粪便干结难排',
  },

  // ---- 保健品 (6) ----
  {
    id: 'children-multi-vitamin',
    name: '儿童多维片',
    category: 'supplement',
    spec: '60 片 / 瓶',
    brief: '含多种维生素与矿物质，补充日常膳食不足。',
  },
  {
    id: 'dha-algae-oil',
    name: 'DHA 藻油软胶囊',
    category: 'supplement',
    spec: '0.5g × 60 粒',
    brief: '从藻类提取的 DHA，支持婴幼儿脑部和视力发育。',
  },
  {
    id: 'lactoferrin-powder',
    name: '乳铁蛋白粉',
    category: 'supplement',
    spec: '1g × 30 袋',
    brief: '参与铁代谢，有助于维持机体免疫功能。',
  },
  {
    id: 'prebiotic-powder',
    name: '低聚果糖益生元',
    category: 'supplement',
    spec: '4g × 20 袋',
    brief: '水溶性膳食纤维，促进肠道有益菌增殖。',
  },
  {
    id: 'bovine-colostrum-powder',
    name: '牛初乳粉',
    category: 'supplement',
    spec: '1g × 30 袋',
    brief: '含免疫球蛋白 IgG，辅助增强儿童免疫力。',
  },
  {
    id: 'children-fish-oil',
    name: '儿童鱼油软胶囊',
    category: 'supplement',
    spec: '0.5g × 90 粒',
    brief: '含 EPA 与 DHA，辅助视觉与神经发育。',
  },

  // ---- 母婴护理 (6) ----
  {
    id: 'cooling-gel-patch',
    name: '退热贴',
    category: 'baby_care',
    spec: '5cm × 7cm × 6 片',
    brief: '物理降温贴敷于额头，辅助缓解发热不适。',
  },
  {
    id: 'digital-thermometer',
    name: '儿童电子体温计',
    spec: '软头探头 / 防水设计',
    category: 'baby_care',
    brief: '快速测量体温，软头探头适合婴幼儿腋下或肛测。',
  },
  {
    id: 'saline-nasal-spray',
    name: '生理性海盐水鼻腔喷雾',
    category: 'baby_care',
    spec: '50ml / 瓶',
    brief: '温和冲洗鼻腔，缓解鼻塞、流涕与鼻痂。',
  },
  {
    id: 'eczema-cream',
    name: '婴儿湿疹膏',
    category: 'baby_care',
    spec: '30g / 支',
    brief: '舒缓干燥、泛红、瘙痒，适用于婴幼儿轻度湿疹。',
  },
  {
    id: 'diaper-rash-cream',
    name: '护臀霜',
    category: 'baby_care',
    spec: '45g / 支',
    brief: '隔离尿液刺激，预防和缓解尿布疹。',
  },
  {
    id: 'nebulizer-mask',
    name: '儿童雾化面罩',
    category: 'baby_care',
    spec: '硅胶材质 / S+M 双尺寸',
    brief: '配合雾化器使用，贴合儿童脸型，减少药雾外泄。',
  },
];
