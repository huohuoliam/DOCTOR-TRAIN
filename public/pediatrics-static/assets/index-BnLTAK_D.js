(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const n of a)if(n.type==="childList")for(const o of n.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function s(a){const n={};return a.integrity&&(n.integrity=a.integrity),a.referrerPolicy&&(n.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?n.credentials="include":a.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function i(a){if(a.ep)return;a.ep=!0;const n=s(a);fetch(a.href,n)}})();const C=[{id:"yuzhen-diarrhea",tier:"core",focus:"处方合理性 · 识别益生菌无效后正确切换补液方案",name:"昱桢",gender:"女",age:"3 岁",chiefComplaint:"腹泻 2 天，益生菌治疗效果不佳",presentIllness:"2 天前无明显诱因出现腹泻，每日 5-6 次稀水便，量中等，无血便及黏液；家长自行给服用「妈咪爱」益生菌 3 天，效果不佳；伴轻度食欲下降，无发热无呕吐。",pastHistory:"既往体健，否认药物及食物过敏。",physicalFindings:[{name:"一般情况",result:"神清，精神稍差"},{name:"脱水评估",result:"口唇干燥，眼窝稍凹陷，皮肤弹性略差（轻度脱水）"},{name:"腹部检查",result:"腹软，无压痛，肠鸣音活跃"},{name:"肺部听诊",result:"双肺呼吸音清"},{name:"心脏听诊",result:"心率 110 次/分，律齐，未闻及杂音"},{name:"肛周",result:"肛周皮肤未见破溃"}],standardDiagnosis:"小儿急性腹泻病（轻度脱水）",diagnosisKeywords:["急性腹泻","小儿腹泻","腹泻病","急性胃肠炎","胃肠炎","肠炎","轻度脱水","中度脱水","脱水"],adviceKeywords:["口服补液","少量多次","暂停辅食","继续母乳","继续奶粉","清淡饮食","记录大便","观察精神","观察尿量","如出现无尿","警惕脱水加重"],standardPrescription:["口服补液盐 III（ORS III）","蒙脱石散","葡萄糖酸锌"],standardExams:["大便常规+潜血"],requiredDimensions:["inquiry","diagnosis","medication","lifestyle","closing"],dialogue:[{keywords:["多久","几天","什么时候","起病","开始"],reply:"从前天开始的，到现在 2 天了。",dimensions:["inquiry"]},{keywords:["几次","多少次","次数","频率"],reply:"一天 5-6 次。",dimensions:["inquiry"]},{keywords:["性状","颜色","稀","水样","血便","黏液"],reply:"都是稀水样便，量中等，没有血，也没看到黏液。",dimensions:["inquiry"]},{keywords:["吃药","用药","服用","吃了什么","用了什么","药物","药"],reply:"给孩子吃了「妈咪爱」益生菌，都吃了 3 天了，感觉效果不好，还是拉。",dimensions:["inquiry"]},{keywords:["益生菌","妈咪爱","效果"],reply:"之前听人说益生菌好，就自己买了妈咪爱，吃了 3 天并没有见效。",dimensions:["inquiry"]},{keywords:["发热","发烧","体温"],reply:"没发烧，体温一直正常。",dimensions:["inquiry"]},{keywords:["呕吐","吐"],reply:"没吐过。",dimensions:["inquiry"]},{keywords:["尿","尿量","小便"],reply:"小便还有，但好像比之前少一点。",dimensions:["inquiry"]},{keywords:["精神","状态","疲乏","哭闹"],reply:"精神比平时稍差一些，不太爱动。",dimensions:["inquiry"]},{keywords:["吃饭","胃口","食欲","进食"],reply:"这几天吃饭少了一些，喝水还行。",dimensions:["inquiry"]},{keywords:["诱因","不洁","着凉","生冷","饮食变化","新食物"],reply:"没吃什么特别的，之前也没着凉，说不上什么诱因。",dimensions:["inquiry"]},{keywords:["过敏","药物过敏","食物过敏"],reply:"孩子没什么过敏，之前用药也没过敏过。",dimensions:["inquiry"]},{keywords:["既往","以前","住过院"],reply:"以前身体不错，没住过院。",dimensions:["inquiry"]},{keywords:["家族","家里","遗传"],reply:"家里没什么遗传病，最近也没人腹泻。",dimensions:["inquiry"]},{keywords:["疫苗","预防针","轮状"],reply:"常规疫苗都按时打了，轮状病毒疫苗没接种过。",dimensions:["inquiry"]}],hiddenClues:[{id:"probiotics-ineffective",label:"家长自行使用妈咪爱益生菌 3 天效果不佳",triggers:["用过什么药","吃过什么药","用药","吃药","服用","妈咪爱","益生菌"],content:"孩子腹泻这 2 天，家长自行给她服用「妈咪爱」益生菌 3 天，效果不佳，仍每日 5-6 次稀水便。"},{id:"mild-dehydration",label:"口唇干燥、眼窝稍凹陷（轻度脱水迹象）",triggers:["精神","口唇","嘴唇","眼窝","尿量","喝水","脱水"],content:"孩子精神稍差、口唇有点干，妈妈觉得眼窝好像凹了一点，尿量比平时少些。"}]},{id:"guojie-fever",tier:"core",focus:"检验单开具 · 退热效果不佳时通过血常规+CRP 鉴别病毒/细菌感染",name:"郭杰小宝",gender:"男",age:"11 个月",chiefComplaint:"发热 1 天，退热效果不佳",presentIllness:"昨日起发热，最高 39.2 ℃；家长予布洛芬后体温短暂降至 37.5 ℃，2-3 小时后回升至 38.8 ℃；伴精神差、纳差、鼻塞、轻咳，无皮疹，无呕吐腹泻。",pastHistory:"既往体健，按时预防接种，否认药物过敏。",physicalFindings:[{name:"一般情况",result:"精神差，反应稍弱"},{name:"咽部检查",result:"咽部充血，扁桃体 I° 肿大，未见脓点"},{name:"肺部听诊",result:"双肺呼吸音粗，未闻及明显湿啰音"},{name:"心脏听诊",result:"心率 130 次/分，律齐，未闻及杂音"},{name:"皮肤",result:"全身皮肤未见皮疹"},{name:"前囟",result:"前囟平软，未闭"},{name:"腹部检查",result:"腹软，肝脾未触及"}],standardDiagnosis:"急性上呼吸道感染（需鉴别下呼吸道感染）",diagnosisKeywords:["急性上呼吸道感染","上呼吸道感染","上感","发热待查","病毒感染","细菌感染","普通感冒","需鉴别下呼吸道","需要排除肺炎","排除肺炎"],adviceKeywords:["多饮水","按需退热","布洛芬间隔","对乙酰间隔","温水擦浴","监测体温","体温超过 38.5","精神差立即复诊","出现气促就诊","出现抽搐立即"],standardPrescription:["对乙酰氨基酚（按需退热）","布洛芬（按需退热）"],standardExams:["血常规","C 反应蛋白","胸部 X 线片（必要时）"],requiredDimensions:["inquiry","diagnosis","medication","lifestyle","closing"],dialogue:[{keywords:["多久","几天","什么时候","起病"],reply:"昨天开始烧的，到现在 1 天。",dimensions:["inquiry"]},{keywords:["最高","多少度","体温","发烧","发热"],reply:"最高烧到 39.2 度。",dimensions:["inquiry"]},{keywords:["退热","退烧","效果","布洛芬","美林"],reply:"给他吃了布洛芬，能降到 37.5 度左右，过 2-3 小时又烧起来了，又到了 38.8 度。",dimensions:["inquiry"]},{keywords:["咳嗽","咳","痰"],reply:"偶尔咳几声，没听到痰。",dimensions:["inquiry"]},{keywords:["流涕","鼻涕","鼻塞"],reply:"有点鼻塞，鼻涕不多。",dimensions:["inquiry"]},{keywords:["皮疹","出疹","红点"],reply:"身上没有皮疹。",dimensions:["inquiry"]},{keywords:["呕吐","吐","腹泻","拉肚子","大便"],reply:"没吐，也没拉肚子，大便正常。",dimensions:["inquiry"]},{keywords:["精神","反应","哭闹"],reply:"精神明显比平时差，也不太爱笑了。",dimensions:["inquiry"]},{keywords:["吃奶","奶量","食欲","胃口","纳差"],reply:"奶也吃得少了，比平时明显少一半。",dimensions:["inquiry"]},{keywords:["接触","感冒","幼儿园","家里人"],reply:"家里没人感冒，也没带他去人多的地方。",dimensions:["inquiry"]},{keywords:["过敏","药物过敏"],reply:"目前没发现有什么过敏。",dimensions:["inquiry"]},{keywords:["既往","以前","住院"],reply:"以前身体挺好，没住过院。",dimensions:["inquiry"]},{keywords:["家族","家里","遗传"],reply:"家里没什么遗传病。",dimensions:["inquiry"]},{keywords:["疫苗","预防针"],reply:"疫苗都按时接种的。",dimensions:["inquiry"]},{keywords:["出生","出生史","孕产","早产"],reply:"足月顺产，出生时没什么问题。",dimensions:["inquiry"]},{keywords:["惊厥","抽搐","高热惊厥"],reply:"没有抽搐过。",dimensions:["inquiry"]}],hiddenClues:[{id:"antipyretic-short-effect",label:"布洛芬短暂退热，2-3 小时后体温回升至 38.8 ℃",triggers:["退热","退烧","效果","布洛芬","对乙酰","降到多少","吃药","用过什么药","几小时"],content:"给孩子吃了布洛芬后能降到 37.5 度，可 2-3 小时后又烧起来，最高 38.8 度。"},{id:"poor-feeding",label:"精神差、纳差（吃奶少）",triggers:["精神","食欲","喝奶","奶量","进食","胃口","吃"],content:"孩子精神比平时差，也不太爱吃奶，比平常吃得少。"},{id:"cough-runny-nose",label:"伴有鼻塞、轻咳",triggers:["咳嗽","咳","鼻涕","鼻塞","呼吸"],content:"有点鼻塞，偶尔咳两声，但不厉害。"}]},{id:"chengzi-rash",tier:"core",focus:"综合考核 · 问诊完整度 + 皮疹鉴别 + 合理检验与处方",name:"橙子",gender:"女",age:"5 岁",chiefComplaint:"进食量下降 1 周，四肢皮疹 2 天",presentIllness:"1 周前开始厌奶，每日奶量从 500 ml 降至 200 ml；进食量也较前减少。2 天前四肢出现少量红色皮疹，无瘙痒，无发热、无呕吐、无腹痛、无关节痛。",pastHistory:"既往体健，起初否认过敏史；追问饮食变化后透露最近 1 周家中新加了坚果类零食。",physicalFindings:[{name:"一般情况",result:"神清，精神可"},{name:"皮肤",result:"四肢散在红色斑丘疹，压之褪色，无瘀点瘀斑，未见高出皮面"},{name:"咽部检查",result:"咽部无充血，扁桃体不大"},{name:"腹部检查",result:"腹软，无压痛，肠鸣音正常"},{name:"肺部听诊",result:"双肺呼吸音清"},{name:"心脏听诊",result:"心率 100 次/分，律齐"},{name:"关节",result:"四肢关节活动正常，无肿胀"}],standardDiagnosis:"疑似食物过敏（需鉴别过敏性紫癜、病毒疹）",diagnosisKeywords:["食物过敏","食入性过敏","过敏反应","过敏性皮炎","荨麻疹","疑似过敏","需鉴别过敏性紫癜","排除紫癜","排除病毒疹","病毒疹待除外"],adviceKeywords:["暂停坚果","回避可疑食物","记录饮食日记","观察皮疹变化","避免抓挠","出现关节痛就诊","出现血尿立即","出现腹痛立即","保持皮肤清洁"],standardPrescription:["氯雷他定糖浆"],standardExams:["血常规","过敏原筛查（IgE）","尿常规"],requiredDimensions:["inquiry","diagnosis","medication","lifestyle","closing"],dialogue:[{keywords:["多久","几天","什么时候","起病","开始"],reply:"厌奶大概 1 周了，皮疹是这 2 天才发现的。",dimensions:["inquiry"]},{keywords:["喝奶","奶量","食量","进食量","胃口","食欲","厌奶"],reply:"之前每天能喝 500 ml 奶，这一周降到 200 ml，饭量也明显减少。",dimensions:["inquiry"]},{keywords:["饮食变化","新食物","新的食物","新东西","零食","坚果","新吃","新加","吃过什么新"],reply:"对了，最近一周给她加了一种新的坚果零食，之前都没吃过。",dimensions:["inquiry"]},{keywords:["过敏","药物过敏","食物过敏","过敏史","过敏原"],reply:"家里没什么过敏史，孩子平时也没过敏……哦对，我想起来了，最近一周给她加了新的坚果零食，不知道跟这个有没有关系。",dimensions:["inquiry"]},{keywords:["皮疹","出疹","红疹","疹子","皮肤"],reply:"四肢有一些红色的小疹子，量不多，最近 2 天才发现的。",dimensions:["inquiry"]},{keywords:["瘀点","瘀斑","出血点","按压"],reply:"按下去疹子会变浅一点，没看到瘀点或出血点。",dimensions:["inquiry"]},{keywords:["瘙痒","痒","抓"],reply:"孩子倒没说痒，也没看她抓。",dimensions:["inquiry"]},{keywords:["发热","发烧","体温"],reply:"没发烧，一直体温正常。",dimensions:["inquiry"]},{keywords:["呕吐","吐","腹泻","拉肚子","大便"],reply:"没吐，大小便都正常。",dimensions:["inquiry"]},{keywords:["关节","腿疼","膝盖","肿胀"],reply:"关节没肿，也没听说她哪里疼。",dimensions:["inquiry"]},{keywords:["腹痛","肚子疼","肚子"],reply:"没有说肚子疼。",dimensions:["inquiry"]},{keywords:["尿","尿色","茶色","血尿"],reply:"尿的颜色看着正常，没有发红。",dimensions:["inquiry"]},{keywords:["吃药","用药","服用","在家吃过"],reply:"在家没给她吃过药，想先带来看一下。",dimensions:["inquiry"]},{keywords:["接触","幼儿园","感冒","传染"],reply:"幼儿园里最近没听说谁出疹子或者感冒。",dimensions:["inquiry"]},{keywords:["既往","以前","皮疹史","紫癜"],reply:"以前身体一直挺好，没出过这种疹子。",dimensions:["inquiry"]},{keywords:["家族","家里人"],reply:"家里没人有紫癜或严重过敏。",dimensions:["inquiry"]},{keywords:["疫苗","预防针"],reply:"疫苗都按时打的。",dimensions:["inquiry"]}],hiddenClues:[{id:"new-nuts-snack",label:"近一周新加了坚果零食（可疑过敏原）",triggers:["饮食","新食物","新东西","零食","坚果","过敏","吃过什么","换过","加过"],content:"医生这么一说，妈妈想起来最近一周给她加了新的坚果零食，之前没吃过，不知道跟这有没有关系。"},{id:"feeding-drop",label:"奶量从 500 ml 降至 200 ml、进食量下降",triggers:["喝奶","奶量","食量","进食","胃口","厌奶","吃饭"],content:"这一周奶量从每天 500 毫升降到 200 毫升，饭也吃得少了很多。"},{id:"rash-distribution",label:"皮疹分布于四肢、无瘀点瘀斑无瘙痒",triggers:["皮疹","疹子","皮肤","瘙痒","痒","瘀点","出血点","分布","哪里"],content:"疹子主要在四肢上，红色的小点点，没有紫色的瘀斑，孩子也没说痒。"}]},{id:"fever-uri",tier:"extended",name:"小明",gender:"男",age:"4 岁 6 个月",chiefComplaint:"发热 2 天，伴流涕、咽痛",presentIllness:"患儿 2 天前无明显诱因出现发热，体温最高 39.2℃，伴流清涕、咽痛，偶有干咳，无呕吐腹泻，精神可，食欲略减。",pastHistory:"既往体健，按时预防接种，否认药物过敏。",physicalFindings:[{name:"一般情况",result:"神清，精神可，呼吸平稳"},{name:"咽部检查",result:"咽部充血，扁桃体 I 度肿大，未见脓点"},{name:"颈部淋巴结",result:"颈部可触及黄豆大小淋巴结，活动度可"},{name:"肺部听诊",result:"双肺呼吸音清，未闻及干湿啰音"},{name:"心脏听诊",result:"心率 110 次/分，律齐，未闻及杂音"},{name:"腹部检查",result:"腹软，肝脾未触及肿大"}],standardDiagnosis:"急性上呼吸道感染",standardPrescription:["对乙酰氨基酚口服液","小儿氨酚黄那敏颗粒","生理盐水鼻喷雾"],standardExams:["血常规","C 反应蛋白"],requiredDimensions:["inquiry","diagnosis","medication","lifestyle","closing"],dialogue:[{keywords:["多久","什么时候","几天","起病"],reply:"大概是前天下午开始的，到现在 2 天了。",dimensions:["inquiry"]},{keywords:["发热","发烧","体温","烧","多少度"],reply:"昨晚最高烧到 39.2℃，吃了退烧药能降到 37.5℃左右，过几个小时又烧起来。",dimensions:["inquiry"]},{keywords:["咳嗽","咳","痰"],reply:"偶尔咳几声，干咳为主，没什么痰。",dimensions:["inquiry"]},{keywords:["流涕","鼻涕","鼻塞"],reply:"一直流清鼻涕，有点鼻塞。",dimensions:["inquiry"]},{keywords:["咽痛","嗓子","喉咙"],reply:"说嗓子有点疼，吞东西时更明显一些。",dimensions:["inquiry"]},{keywords:["呕吐","腹泻","拉肚子","大便"],reply:"没有吐，大便正常，一天一次。",dimensions:["inquiry"]},{keywords:["接触","幼儿园","同学","小朋友","感冒"],reply:"幼儿园里最近有好几个小朋友也感冒了。",dimensions:["inquiry"]},{keywords:["吃药","用药","服用","吃了什么"],reply:"昨天发烧给吃了一次美林（布洛芬），其他没吃过。",dimensions:["inquiry"]},{keywords:["过敏","药物过敏","食物过敏"],reply:"目前还没发现什么过敏的，海鲜也吃过没事。",dimensions:["inquiry"]},{keywords:["既往","以前","住过院","生过什么病"],reply:"以前偶尔感冒，没住过院，没有其他大毛病。",dimensions:["inquiry"]},{keywords:["家族","家里人","父母","遗传"],reply:"家里没什么遗传病史，爸爸妈妈身体都还行。",dimensions:["inquiry"]},{keywords:["疫苗","预防针","接种"],reply:"该打的疫苗都按时打了，本上都有记录。",dimensions:["inquiry"]},{keywords:["吃饭","胃口","食欲","睡觉","小便","尿"],reply:"吃饭比平时少一些，睡觉还行，小便颜色稍微黄一点。",dimensions:["inquiry"]}]},{id:"pneumonia",tier:"extended",name:"小红",gender:"女",age:"2 岁 3 个月",chiefComplaint:"咳嗽 5 天，加重伴发热 2 天",presentIllness:"5 天前出现阵发性咳嗽，初为干咳，2 天前出现发热伴咳嗽加重，咳出少量黄痰，今日出现气促。",pastHistory:"既往健康，否认结核病接触史，否认药物过敏。",physicalFindings:[{name:"一般情况",result:"精神稍差，呼吸略促，54 次/分"},{name:"咽部检查",result:"咽部稍充血，扁桃体不大"},{name:"肺部听诊",result:"右下肺呼吸音减低，可闻及中小水泡音及少量湿啰音"},{name:"心脏听诊",result:"心率 130 次/分，律齐，未闻及杂音"},{name:"腹部检查",result:"腹软，肝脾未触及"},{name:"SpO2",result:"吸空气下血氧饱和度 94%"}],standardDiagnosis:"支气管肺炎",standardPrescription:["阿莫西林克拉维酸钾","氨溴索口服液","布洛芬混悬液"],standardExams:["血常规","C 反应蛋白","胸部 X 线片","肺炎支原体抗体"],requiredDimensions:["inquiry","diagnosis","medication","lifestyle","closing"],dialogue:[{keywords:["多久","几天","什么时候","起病"],reply:"咳嗽 5 天了，前 3 天是干咳，最近 2 天咳得更厉害还发烧。",dimensions:["inquiry"]},{keywords:["发热","发烧","体温","多少度"],reply:"体温最高烧到 38.9℃，一天烧好几次。",dimensions:["inquiry"]},{keywords:["咳嗽","咳","痰","黄痰"],reply:"咳得比较厉害，一阵一阵的，能咳出一点黄痰。",dimensions:["inquiry"]},{keywords:["气促","喘","呼吸困难","呼吸"],reply:"今天感觉孩子呼吸有点快，喘得比平时明显。",dimensions:["inquiry"]},{keywords:["鼻涕","流涕","鼻塞"],reply:"一开始有点流鼻涕，这两天好像没有了。",dimensions:["inquiry"]},{keywords:["接触","幼儿园","感冒","结核"],reply:"幼儿园里有几个孩子也在咳嗽，没接触过结核病人。",dimensions:["inquiry"]},{keywords:["吃药","用药","抗生素"],reply:"在家给吃过几次感冒药和止咳糖浆，没用过抗生素。",dimensions:["inquiry"]},{keywords:["过敏","药物过敏"],reply:"没有过敏的药，青霉素也用过没事。",dimensions:["inquiry"]},{keywords:["既往","以前","住院"],reply:"以前没住过院，平时身体还可以。",dimensions:["inquiry"]},{keywords:["家族","家里","哮喘","遗传"],reply:"家里没人有哮喘，也没什么遗传病。",dimensions:["inquiry"]},{keywords:["疫苗","预防针"],reply:"疫苗都按时打的。",dimensions:["inquiry"]},{keywords:["吃饭","食欲","睡","小便"],reply:"吃得明显少了，晚上睡觉咳得厉害，尿量也比以前少。",dimensions:["inquiry"]}]},{id:"diarrhea",tier:"extended",name:"小军",gender:"男",age:"1 岁 4 个月",chiefComplaint:"腹泻 3 天，每日 6-8 次",presentIllness:"3 天前进食后出现腹泻，呈黄色稀水样便，每日 6-8 次，伴呕吐 2 次，今日出现尿量减少。",pastHistory:"既往体健，混合喂养，按时接种疫苗。",physicalFindings:[{name:"一般情况",result:"精神稍差，眼窝轻度凹陷，皮肤弹性稍差"},{name:"口腔",result:"口唇略干燥，黏膜未见溃疡"},{name:"腹部检查",result:"腹软，肠鸣音活跃，无压痛及反跳痛"},{name:"肺部听诊",result:"双肺呼吸音清"},{name:"心脏听诊",result:"心率 130 次/分，律齐"},{name:"皮肤弹性",result:"轻度脱水征"}],standardDiagnosis:"小儿急性腹泻病（轻-中度脱水）",standardPrescription:["口服补液盐 III","蒙脱石散","双歧杆菌四联活菌片"],standardExams:["大便常规","大便轮状病毒抗原","血电解质"],requiredDimensions:["inquiry","diagnosis","medication","lifestyle","closing"],dialogue:[{keywords:["多久","几天","什么时候","起病"],reply:"从前天早上开始拉的，到现在 3 天了。",dimensions:["inquiry"]},{keywords:["几次","多少次","次数","频率"],reply:"每天差不多六七次，最多一天拉了 8 次。",dimensions:["inquiry"]},{keywords:["性状","颜色","稀","水样","血便"],reply:"黄色的稀水便，没看到血丝，也没有黏液。",dimensions:["inquiry"]},{keywords:["呕吐","吐"],reply:"前天吐了 2 次，吃啥吐啥，这两天没怎么吐。",dimensions:["inquiry"]},{keywords:["发热","发烧","体温"],reply:"体温正常，没烧过。",dimensions:["inquiry"]},{keywords:["尿","尿量","小便"],reply:"今天尿明显少了，纸尿裤都没怎么湿。",dimensions:["inquiry"]},{keywords:["吃","饮食","辅食","奶"],reply:"前几天换了新牌子的辅食，主要是米糊和蛋黄。",dimensions:["inquiry"]},{keywords:["接触","同伴","幼儿园"],reply:"没去幼儿园，主要在家带。",dimensions:["inquiry"]},{keywords:["吃药","用药","止泻"],reply:"在家给吃了一次妈咪爱，没吃别的。",dimensions:["inquiry"]},{keywords:["过敏","药物过敏"],reply:"没什么过敏的。",dimensions:["inquiry"]},{keywords:["既往","以前","腹泻"],reply:"以前没怎么拉过肚子，这次最严重。",dimensions:["inquiry"]},{keywords:["家族","家里"],reply:"家里没人有胃肠病，最近也没人腹泻。",dimensions:["inquiry"]},{keywords:["疫苗","预防针","轮状"],reply:"常规疫苗都打了，轮状病毒疫苗没打过。",dimensions:["inquiry"]}]}];function ke(e,t="core"){let s;if(t==="all"?s=C:(s=C.filter(a=>a.tier===t),s.length===0&&(s=C)),e){const a=s.filter(n=>n.id!==e);a.length>0&&(s=a)}const i=Math.floor(Math.random()*s.length);return s[i]}function W(e){return C.filter(t=>t.tier===e)}const J=["家长想了想说不太清楚。","家长摇摇头说没注意过。","家长说：这个我不太确定，您再问详细一些可以吗？"];function h(e){return e.replace(/[\s\u3000，。？！,?.!]+/g,"").toLowerCase()}function Se(e,t){const s=h(e);if(!s)return{reply:"请输入您的问题。",dimensions:[],matched:!1};const i=new Set,a=[];for(const o of t.dialogue)o.keywords.some(l=>s.includes(h(l)))&&(a.push(o.reply),o.dimensions.forEach(l=>i.add(l)));return a.length>0?{reply:Array.from(new Set(a)).join(`
`),dimensions:Array.from(i),matched:!0}:{reply:J[Math.floor(Math.random()*J.length)],dimensions:[],matched:!1}}function qe(e,t){const s=h(e);if(!s||!t.hiddenClues||t.hiddenClues.length===0)return[];const i=[];for(const a of t.hiddenClues)a.triggers.some(n=>s.includes(h(n)))&&i.push(a.id);return i}const Ee=["多喝水","多饮水","注意休息","好好休息","清淡饮食","清淡","避免","护理","观察","监测","复诊","随访","洗手","通风","隔离","保暖","卧床","发热注意","及时就诊","饮食清淡","忌口"],Ce=["再见","结束","就到这","就这样","就诊结束","看完了","辛苦","康复","早日康复","祝好","慢走","就诊完成","拜拜","有问题再来","有情况再来","注意观察后随访"],Le=["诊断","考虑","初步判断","初步诊断","怀疑","倾向于","倾向","可能是","大概率是","大概率","印象是","临床印象","疑似","不排除","待除外","排除"],Me=["上呼吸道感染","上感","肺炎","支气管炎","腹泻","胃肠炎","肠炎","扁桃体炎","手足口","过敏性紫癜","川崎病","哮喘","过敏","荨麻疹"];function De(e,t){const s=h(e);if(!s)return null;const i=t.diagnosisKeywords??[];for(const n of i){const o=h(n);if(o&&s.includes(o))return{matched:n,precise:!0}}const a=t.standardDiagnosis.replace(/[（(].*?[)）]/g,"").replace(/[，,、；;]/g," ").trim();if(a){const n=h(a);if(n&&s.includes(n))return{matched:a,precise:!0}}for(const n of Me){const o=h(n);if(o&&s.includes(o))return{matched:n,precise:!1}}for(const n of Le){const o=h(n);if(o&&s.includes(o)){const r=s.indexOf(o),l=e.slice(r+n.length).trim().slice(0,40);if(l)return{matched:l,precise:!1}}}return null}function Ie(e,t){const s=h(e),i=[];return(Ee.some(n=>s.includes(h(n)))||(t?.adviceKeywords??[]).some(n=>s.includes(h(n))))&&i.push("lifestyle"),Ce.some(n=>s.includes(h(n)))&&i.push("closing"),i}const ae={inquiry:"问诊",diagnosis:"诊断",medication:"用药",lifestyle:"生活建议",closing:"结束"},oe=53,z=27,Y=20,Te=2,Ae=8,Pe=3,je=10;function _e(e,t){const s=e.map(n=>({dimension:n,label:ae[n],hit:t.has(n)})),i=s.filter(n=>n.hit).length;return{score:e.length>0?Math.round(i/e.length*oe):0,details:s}}function He(e,t,s){if(!e.trim())return{score:0,matched:!1,level:"missed"};const i=e.trim().replace(/\s+/g,""),a=t.trim().replace(/\s+/g,"");return i===a||a.includes(i)||i.includes(a)?{score:Y,matched:!0,level:"matched"}:s&&s.length>0&&s.filter(o=>i.includes(o)).length>0?{score:Y,matched:!0,level:"matched"}:Be(i,a)?{score:12,matched:!1,level:"partial"}:{score:0,matched:!1,level:"missed"}}function Be(e,t){return["上呼吸道感染","肺炎","腹泻","扁桃体炎","手足口","紫癜","川崎","哮喘","胃肠炎","感染性腹泻","过敏","荨麻疹","皮炎","发热","上感"].some(i=>e.includes(i)&&t.includes(i))}function Q(e,t){const s=e.filter(n=>t.has(n)),i=e.filter(n=>!t.has(n)),a=Array.from(t).filter(n=>!e.includes(n));return{hits:s,missed:i,extra:a}}function Ne(e,t,s,i,a){let n=0;return n+=e.hits.length*s,n-=e.missed.length*i,n-=e.extra.length*a,Math.max(0,Math.min(t,Math.round(n*10)/10))}const Fe=[{stage:"diagnosis",label:"诊断",suggestion:'建议明确诊断，例如"考虑急性胃肠炎伴脱水"或"诊断为急性上呼吸道感染"。'},{stage:"medication",label:"用药",suggestion:"建议至少开具 1 张处方，包含药品名与用法用量。"},{stage:"lifestyle",label:"生活建议",suggestion:'建议提供护理/复诊/预警建议，例如"少量多次口服补液，如精神差立即复诊"。'}];function Oe(e){const t=Fe.map(a=>({stage:a.stage,label:a.label,done:e.has(a.stage),suggestion:a.suggestion})),s=t.filter(a=>!a.done).length,i=Math.min(s*Pe,je);return{items:t,missedCount:s,penalty:i}}function Re(e){const{caseRecord:t,coveredDimensions:s,doctorPrescriptions:i,doctorExams:a,doctorDiagnosis:n,discoveredClues:o}=e,r=_e(t.requiredDimensions,s),l=Q(t.standardPrescription,i),c=Q(t.standardExams,a),p=Ne(c,z,(z+4)/Math.max(t.standardExams.length,1),4,2),u=He(n,t.standardDiagnosis,t.diagnosisKeywords),y=t.hiddenClues?.length??0,x=y===0?0:Math.min(y,o.size),O=Math.min(x*Te,Ae),P=Oe(s),V=Math.round((r.score+p+u.score)*10)/10,we=V+O-P.penalty,xe=Math.max(0,Math.min(100,Math.round(we*10)/10)),$e=Ke({prescriptionDiff:l,examDiff:c,diagnosisMatched:u.matched,diagnosisLevel:u.level,standardDiagnosis:t.standardDiagnosis,completeness:P,hiddenClueBonus:O,hitClues:x,totalClues:y});return{caseId:t.id,inquiryScore:r.score,examScore:p,diagnosisScore:u.score,hiddenClueBonus:O,baseScore:V,completenessPenalty:P.penalty,total:xe,dimensionScores:r.details,prescriptionDiff:l,examDiff:c,diagnosisMatched:u.matched,diagnosisMatchLevel:u.level,doctorDiagnosis:n,completeness:P,suggestions:$e}}function Ke(e){const t=[],s=e.completeness.items.filter(i=>!i.done).map(i=>i.label);return s.length>0?t.push(`流程完整性未覆盖：${s.join("、")}，共扣 ${e.completeness.penalty} 分。`):t.push("诊疗流程完整（诊断 / 用药 / 生活建议均已完成）。"),e.prescriptionDiff.missed.length>0&&t.push(`处方参考：标准方案含 ${e.prescriptionDiff.missed.join("、")}，本次未开具（不扣分，仅供参考）。`),e.examDiff.missed.length>0&&t.push(`检验单漏开：${e.examDiff.missed.join("、")}，可能影响诊断与病情评估。`),e.examDiff.extra.length>0&&t.push(`检验单多余：${e.examDiff.extra.join("、")}，建议结合临床指征合理选择。`),e.diagnosisLevel==="matched"?t.push("最终诊断准确，符合标准答案。"):e.diagnosisLevel==="partial"?t.push(`诊断方向正确但不精确，标准诊断为"${e.standardDiagnosis}"，建议表述更明确。`):t.push(`未识别到明确诊断，标准诊断为"${e.standardDiagnosis}"，可在对话中用"考虑…""诊断为…"等表述。`),e.totalClues>0&&(e.hitClues===e.totalClues?t.push(`隐藏线索全部问出（+${e.hiddenClueBonus} 分），问诊功底扎实。`):e.hitClues>0?t.push(`隐藏线索问出 ${e.hitClues} / ${e.totalClues}（+${e.hiddenClueBonus} 分），仍有可挖掘信息。`):t.push("未能问出任何隐藏线索，建议追问用药史 / 饮食变化 / 过敏史等关键细节。")),t}const L={inquiryFull:oe,examFull:z,diagnosisFull:Y};async function re(e,t,s,i){const a=t.filter(r=>r.role==="doctor"||r.role==="parent").map(r=>({role:r.role,text:r.text})),n=await fetch("/api/pediatrics/parent-reply",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({caseRecord:e,history:a,question:s}),signal:i});if(!n.ok){const r=await n.text().catch(()=>"");throw new Error(`parent-reply HTTP ${n.status} ${r}`)}const o=await n.json();if(!o.reply)throw new Error(o.error??"parent-reply 返回为空");return{reply:o.reply,model:o.model}}const de="pediatric-inquiry-onboarding-v1",I=[{target:"case-info",title:"① 患儿基本信息",text:"这里是接诊病例的基本信息，包括姓名、年龄、主诉。您可以随时下拉查看现病史、体格所见等详情。",placement:"bottom"},{target:"stages",title:"② 诊疗流程指引",text:"5 个阶段提示您当前应该做什么。系统会根据您的对话与操作自动推进阶段——它只是提示，不会阻挡您跳阶操作。",placement:"bottom"},{target:"chat",title:"③ 与家长对话",text:"直接向家长提问病史。输入问题后回车发送，AI 会扮演家长自然回复。也可以点下方快捷问句一键填入。",placement:"auto"},{target:"toolbar",title:"④ 处方 / 检验 / 结束",text:"想开药 → 开处方；想做检查 → 开检验单；问完准备好后点『结束问诊』出评分报告。三个按钮随时可用，无需完成前一步。",placement:"top"},{title:"⑤ 准备好了？",text:"整个流程都是自由的，可以跳阶、可以随时结束。评分报告会告诉您哪一步遗漏、如何改进。祝接诊顺利 👨‍⚕️",placement:"center"}];function ze(){try{return localStorage.getItem(de)==="1"}catch{return!1}}function Ye(){try{localStorage.setItem(de,"1")}catch{}}let w=0,$=null,v=null,S=null;function le(){$?.remove(),v?.remove(),$=null,v=null,S&&(S.classList.remove("onboarding-highlight"),S=null),window.removeEventListener("resize",A),window.removeEventListener("scroll",A,!0),document.removeEventListener("keydown",ce)}function ce(e){e.key==="Escape"?G():e.key==="ArrowRight"||e.key==="Enter"?ue():e.key==="ArrowLeft"&&me()}function G(){Ye(),le()}function ue(){if(w>=I.length-1){G();return}w+=1,U()}function me(){w<=0||(w-=1,U())}function A(){if(!v)return;const e=I[w];if(!e.target){v.style.left="50%",v.style.top="50%",v.style.transform="translate(-50%, -50%)";return}const t=document.querySelector(`[data-tour="${e.target}"]`);if(!t){v.style.left="50%",v.style.top="50%",v.style.transform="translate(-50%, -50%)";return}const s=t.getBoundingClientRect(),i=v.getBoundingClientRect(),a=16,n=window.innerWidth,o=window.innerHeight;let r=e.placement??"auto";r==="auto"&&(r=s.bottom+i.height+a<o?"bottom":"top");let l=0,c=0;r==="bottom"?(l=s.bottom+a,c=s.left+s.width/2-i.width/2):r==="top"?(l=s.top-i.height-a,c=s.left+s.width/2-i.width/2):r==="left"?(l=s.top+s.height/2-i.height/2,c=s.left-i.width-a):r==="right"?(l=s.top+s.height/2-i.height/2,c=s.right+a):(l=o/2-i.height/2,c=n/2-i.width/2),l=Math.max(12,Math.min(l,o-i.height-12)),c=Math.max(12,Math.min(c,n-i.width-12)),v.style.left=`${c}px`,v.style.top=`${l}px`,v.style.transform="none"}function U(){if(!$||!v)return;const e=I[w];if(S&&(S.classList.remove("onboarding-highlight"),S=null),e.target){const i=document.querySelector(`[data-tour="${e.target}"]`);i&&(i.classList.add("onboarding-highlight"),S=i,i.scrollIntoView({behavior:"smooth",block:"nearest"}))}const t=w===I.length-1,s=w===0;v.innerHTML=`
    <button class="tour-close" data-tour-action="skip" aria-label="跳过引导">×</button>
    <div class="tour-title">${e.title}</div>
    <div class="tour-text">${e.text}</div>
    <div class="tour-footer">
      <div class="tour-progress">
        ${I.map((i,a)=>`<span class="${a===w?"tour-dot active":"tour-dot"}"></span>`).join("")}
      </div>
      <div class="tour-actions">
        <button class="tour-btn tour-btn-ghost" data-tour-action="skip">跳过引导</button>
        ${s?"":'<button class="tour-btn tour-btn-ghost" data-tour-action="prev">上一步</button>'}
        <button class="tour-btn tour-btn-primary" data-tour-action="${t?"finish":"next"}">
          ${t?"我知道了":"下一步 →"}
        </button>
      </div>
    </div>
  `,v.querySelectorAll("[data-tour-action]").forEach(i=>{i.addEventListener("click",()=>{const a=i.dataset.tourAction;a==="skip"||a==="finish"?G():a==="prev"?me():a==="next"&&ue()})}),requestAnimationFrame(A)}function pe(){le(),w=0,$=document.createElement("div"),$.className="onboarding-overlay",$.addEventListener("click",e=>{e.target}),v=document.createElement("div"),v.className="onboarding-bubble",document.body.appendChild($),document.body.appendChild(v),window.addEventListener("resize",A),window.addEventListener("scroll",A,!0),document.addEventListener("keydown",ce),U()}function Ge(){pe()}const Z=[{id:"amox-granule",name:"阿莫西林颗粒",category:"medicine",spec:"250mg × 12 袋",brief:"口服青霉素类抗生素，常用于敏感菌所致的上、下呼吸道感染及中耳炎。",indication:"细菌性上呼吸道感染、中耳炎、泌尿道感染等"},{id:"cefaclor-susp",name:"头孢克洛干混悬剂",category:"medicine",spec:"125mg × 12 袋",brief:"第二代头孢菌素，适用于敏感菌引起的轻中度感染。",indication:"急性咽炎、扁桃体炎、中耳炎、支气管炎"},{id:"acetaminophen-drops",name:"对乙酰氨基酚滴剂",category:"medicine",spec:"15ml:1.6g / 瓶",brief:"婴幼儿常用退热镇痛药，起效较快，适合 3 个月以上婴儿。",indication:"普通感冒或流行性感冒引起的发热、头痛"},{id:"ibuprofen-susp",name:"布洛芬混悬液",category:"medicine",spec:"100ml:2g / 瓶",brief:"非甾体抗炎退热药，适用于 6 个月以上儿童。",indication:"儿童普通感冒或流行性感冒引起的发热、轻至中度疼痛"},{id:"cetirizine-drops",name:"盐酸西替利嗪滴剂",category:"medicine",spec:"10ml:0.1g / 瓶",brief:"第二代抗组胺药，缓解过敏性症状，嗜睡作用较轻。",indication:"过敏性鼻炎、荨麻疹、皮肤瘙痒"},{id:"ambroxol-oral",name:"盐酸氨溴索口服溶液",category:"medicine",spec:"100ml:0.3g / 瓶",brief:"祛痰药，促进呼吸道黏液排出，适合痰多不易咳出。",indication:"急慢性支气管炎引起的痰液黏稠、排痰困难"},{id:"pediatric-fever-cough",name:"小儿肺热咳喘口服液",category:"medicine",spec:"10ml × 6 支",brief:"中成药，用于小儿肺热引起的咳嗽、喘息。",indication:"热邪犯肺所致的咳嗽、痰黄、喘息"},{id:"bacillus-probiotic",name:"枯草杆菌二联活菌颗粒",category:"medicine",spec:"1g × 10 袋",brief:"益生菌制剂，调节肠道菌群，用于消化不良、腹泻。",indication:"消化不良、肠道菌群失调引起的腹泻、腹胀"},{id:"montmorillonite-powder",name:"蒙脱石散",category:"medicine",spec:"3g × 10 袋",brief:"消化道黏膜保护剂，吸附病原体与毒素，用于急慢性腹泻。",indication:"成人及儿童的急、慢性腹泻"},{id:"calcium-zinc-oral",name:"葡萄糖酸钙锌口服溶液",category:"medicine",spec:"10ml × 12 支",brief:"补充钙、锌微量元素，适用于缺钙、缺锌引起的营养不良。",indication:"钙锌缺乏引起的生长发育迟缓、食欲下降"},{id:"vitd3-drops",name:"维生素 D3 滴剂",category:"medicine",spec:"400 单位 × 30 粒",brief:"促进钙磷吸收，预防佝偻病，婴幼儿常规补充。",indication:"维生素 D 缺乏性佝偻病的预防与治疗"},{id:"enema-sachet",name:"开塞露",category:"medicine",spec:"20ml × 6 支",brief:"外用润滑通便，用于小儿便秘时临时通便。",indication:"小儿便秘、粪便干结难排"},{id:"children-multi-vitamin",name:"儿童多维片",category:"supplement",spec:"60 片 / 瓶",brief:"含多种维生素与矿物质，补充日常膳食不足。"},{id:"dha-algae-oil",name:"DHA 藻油软胶囊",category:"supplement",spec:"0.5g × 60 粒",brief:"从藻类提取的 DHA，支持婴幼儿脑部和视力发育。"},{id:"lactoferrin-powder",name:"乳铁蛋白粉",category:"supplement",spec:"1g × 30 袋",brief:"参与铁代谢，有助于维持机体免疫功能。"},{id:"prebiotic-powder",name:"低聚果糖益生元",category:"supplement",spec:"4g × 20 袋",brief:"水溶性膳食纤维，促进肠道有益菌增殖。"},{id:"bovine-colostrum-powder",name:"牛初乳粉",category:"supplement",spec:"1g × 30 袋",brief:"含免疫球蛋白 IgG，辅助增强儿童免疫力。"},{id:"children-fish-oil",name:"儿童鱼油软胶囊",category:"supplement",spec:"0.5g × 90 粒",brief:"含 EPA 与 DHA，辅助视觉与神经发育。"},{id:"cooling-gel-patch",name:"退热贴",category:"baby_care",spec:"5cm × 7cm × 6 片",brief:"物理降温贴敷于额头，辅助缓解发热不适。"},{id:"digital-thermometer",name:"儿童电子体温计",spec:"软头探头 / 防水设计",category:"baby_care",brief:"快速测量体温，软头探头适合婴幼儿腋下或肛测。"},{id:"saline-nasal-spray",name:"生理性海盐水鼻腔喷雾",category:"baby_care",spec:"50ml / 瓶",brief:"温和冲洗鼻腔，缓解鼻塞、流涕与鼻痂。"},{id:"eczema-cream",name:"婴儿湿疹膏",category:"baby_care",spec:"30g / 支",brief:"舒缓干燥、泛红、瘙痒，适用于婴幼儿轻度湿疹。"},{id:"diaper-rash-cream",name:"护臀霜",category:"baby_care",spec:"45g / 支",brief:"隔离尿液刺激，预防和缓解尿布疹。"},{id:"nebulizer-mask",name:"儿童雾化面罩",category:"baby_care",spec:"硅胶材质 / S+M 双尺寸",brief:"配合雾化器使用，贴合儿童脸型，减少药雾外泄。"}],ee={medicine:"药品",supplement:"保健品",baby_care:"母婴护理"},Ue=[{key:"all",label:"全部"},{key:"medicine",label:"药品"},{key:"supplement",label:"保健品"},{key:"baby_care",label:"母婴护理"},{key:"favorite",label:"已收藏"}];class Xe{constructor(){this.root=null,this.products=[],this.favorites=[],this.favoriteIds=new Set,this.query="",this.filter="all",this.onFavoriteChange=()=>{},this.handleKeydown=t=>{t.key==="Escape"&&this.close()}}open(t){this.products=t.products,this.favorites=t.favorites,this.favoriteIds=new Set(t.favorites.map(s=>s.id)),this.onFavoriteChange=t.onFavoriteChange,this.query="",this.filter="all",this.mount(),document.addEventListener("keydown",this.handleKeydown),requestAnimationFrame(()=>{this.root?.classList.add("is-open"),this.root?.querySelector(".product-drawer-search-input")?.focus()})}close(){if(!this.root)return;this.root.classList.remove("is-open"),document.removeEventListener("keydown",this.handleKeydown);const t=this.root.querySelector(".product-drawer"),s=()=>{this.root?.remove(),this.root=null};t?(t.addEventListener("transitionend",s,{once:!0}),setTimeout(s,300)):s()}mount(){const t=document.createElement("div");t.className="product-drawer-root",t.innerHTML=`
      <div class="product-drawer-mask"></div>
      <aside class="product-drawer" role="dialog" aria-label="商品咨询">
        <header class="product-drawer-header">
          <div class="product-drawer-title-wrap">
            <div class="product-drawer-title">商品咨询</div>
            <div class="product-drawer-sub">儿科常用药品 · 保健品 · 母婴护理</div>
          </div>
          <button type="button" class="product-drawer-close" aria-label="关闭">×</button>
        </header>
        <div class="product-drawer-search">
          <input
            type="text"
            class="product-drawer-search-input"
            placeholder="搜索药品 / 保健品 / 母婴护理用品"
            autocomplete="off"
          />
        </div>
        <div class="product-drawer-filters"></div>
        <div class="product-drawer-list"></div>
      </aside>
    `,document.body.appendChild(t),this.root=t,t.querySelector(".product-drawer-mask")?.addEventListener("click",()=>this.close()),t.querySelector(".product-drawer-close")?.addEventListener("click",()=>this.close()),t.querySelector(".product-drawer-search-input")?.addEventListener("input",s=>{const i=s.target;this.query=i.value.trim(),this.renderList()}),this.renderFilters(),this.renderList()}renderFilters(){const t=this.root?.querySelector(".product-drawer-filters");t&&(t.innerHTML="",Ue.forEach(s=>{const i=document.createElement("button");i.type="button",i.className="product-filter-chip",s.key===this.filter&&i.classList.add("is-active"),i.textContent=s.label,i.addEventListener("click",()=>{this.filter=s.key,this.renderFilters(),this.renderList()}),t.appendChild(i)}))}renderList(){const t=this.root?.querySelector(".product-drawer-list");if(!t)return;const s=this.applyFilter();if(s.length===0){t.innerHTML=`
        <div class="product-empty">
          <div class="product-empty-icon">🔍</div>
          <div class="product-empty-text">未找到相关商品</div>
        </div>
      `;return}t.innerHTML="",s.forEach(i=>{const a=document.createElement("div");a.className="product-card";const n=this.favoriteIds.has(i.id),o=ee[i.category];a.innerHTML=`
        <div class="product-card-main">
          <div class="product-card-head">
            <span class="product-card-name">${i.name}</span>
            <span class="product-card-cat">${o}</span>
          </div>
          <div class="product-card-spec">${i.spec}</div>
          <div class="product-card-brief">${i.brief}</div>
        </div>
        <button type="button" class="product-fav-btn ${n?"is-fav":""}" aria-label="${n?"取消收藏":"收藏"}">
          <span class="product-fav-star">${n?"★":"☆"}</span>
          <span class="product-fav-text">${n?"已收藏":"收藏"}</span>
        </button>
      `,a.querySelector(".product-fav-btn")?.addEventListener("click",r=>{r.stopPropagation(),this.toggleFavorite(i)}),t.appendChild(a)})}applyFilter(){let t=this.products;if(this.filter==="favorite"?t=t.filter(s=>this.favoriteIds.has(s.id)):this.filter!=="all"&&(t=t.filter(s=>s.category===this.filter)),this.query){const s=this.query.toLowerCase();t=t.filter(i=>[i.name,i.spec,i.brief,i.indication??"",ee[i.category]].join(" ").toLowerCase().includes(s))}return t}toggleFavorite(t){this.favoriteIds.has(t.id)?(this.favoriteIds.delete(t.id),this.favorites=this.favorites.filter(i=>i.id!==t.id),this.onFavoriteChange(t,"remove")):(this.favoriteIds.add(t.id),this.favorites=[...this.favorites,t],this.onFavoriteChange(t,"add")),this.renderList()}}let d=X(),_=document.body;const Ve=new Xe;function X(){return{stage:"select",activeModal:null,currentCase:C[0],messages:[],coveredDimensions:new Set,currentStage:void 0,selectedExams:new Set,selectedPrescriptions:new Set,prescriptions:[],labOrders:[],detectedDiagnosis:"",discoveredClues:new Set,submitted:!1,favoriteProducts:[]}}function ve(e){const t=Date.now(),s=We(e);return{stage:"chat",activeModal:null,currentCase:e,messages:[{role:"system",text:`已开始病例「${e.name} · ${e.chiefComplaint}」的问诊。家长应答由 AI 模拟，回答基于本病例背景。`,timestamp:t},{role:"parent",text:s,timestamp:t+1},{role:"system",text:"💡 建议先从主诉入手询问家长，例如：宝宝腹泻多久了？大便什么样？",timestamp:t+2,hint:!0}],coveredDimensions:new Set,currentStage:void 0,selectedExams:new Set,selectedPrescriptions:new Set,prescriptions:[],labOrders:[],detectedDiagnosis:"",discoveredClues:new Set,submitted:!1,sessionId:ge(),sessionStartAt:t,favoriteProducts:[]}}function ge(){const e=Math.random().toString(36).slice(2,10);return`sess_${Date.now().toString(36)}_${e}`}const te={inquiry:1,diagnosis:2,medication:3,lifestyle:4,closing:5};function E(e){d.coveredDimensions.add(e);const t=d.currentStage;(!t||te[e]>=te[t])&&(d.currentStage=e)}function We(e){return`医生您好，我是${e.name}的家长。孩子${e.age}，${e.chiefComplaint}，麻烦您帮忙看看。`}function Je(){const e=document.getElementById("app");if(!e){console.error("#app element not found");return}_=e,b(e)}function b(e){if(d.submitted&&d.result){e.innerHTML=wt(d.result,d.currentCase),Ct(e);return}if(d.stage==="select"){e.innerHTML=Qe(),Ze(e);return}e.innerHTML=et(d),ut(e),M(),ze()||pe()}function Qe(){const e=n=>`
    <button class="case-card" data-case-id="${n.id}">
      <div class="flex items-center justify-between">
        <div class="text-base font-semibold" style="color:#0f172a;">${n.name}</div>
        <span class="badge badge-neutral tabular">${n.gender} · ${n.age}</span>
      </div>
      <div class="text-sm mt-3 leading-relaxed" style="color:#334155;">${n.chiefComplaint}</div>
      <div class="mt-4 flex items-center justify-between text-xs" style="color:#64748b;">
        <span>需要覆盖 ${n.requiredDimensions.length} 个诊疗阶段</span>
        <span class="inline-flex items-center gap-1" style="color:#0d9488;">
          开始问诊
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </span>
      </div>
    </button>
  `,t=W("core"),s=W("extended"),i=`
    <section class="mb-8">
      <div class="flex items-baseline gap-3 mb-3">
        <h2 class="text-base font-semibold" style="color:#0f172a;">主考核题</h2>
        <span class="text-xs" style="color:#64748b;">共 ${t.length} 例 · 建议优先完成</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${t.map(e).join("")}</div>
    </section>
  `,a=s.length?`
    <section>
      <div class="flex items-baseline gap-3 mb-3">
        <h2 class="text-base font-semibold" style="color:#0f172a;">扩展题库</h2>
        <span class="text-xs" style="color:#64748b;">共 ${s.length} 例 · 用于日常演练</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${s.map(e).join("")}</div>
    </section>`:"";return`
    <div class="min-h-screen flex flex-col">
      <header class="app-header px-4 lg:px-6 py-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg flex items-center justify-center" style="background:#0d9488;">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20">
                <path d="M12 2v6"/><path d="M9 5h6"/>
                <path d="M6 22V10a6 6 0 0112 0v12"/>
                <path d="M9 16h6"/>
              </svg>
            </div>
            <div>
              <div class="font-semibold text-base" style="color:#0f172a;">小儿内科问诊培训模拟系统</div>
              <div class="text-xs" style="color:#64748b;">请选择一个病例开始问诊 · 主考核 ${t.length} 例 · 扩展 ${s.length} 例</div>
            </div>
          </div>
          <a href="/pediatrics-static/admin.html" class="text-sm px-3 py-1.5 rounded-md border" style="color:#0f172a;border-color:#e2e8f0;background:#ffffff;transition:all 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='#ffffff'">管理后台</a>
        </div>
      </header>
      <main class="flex-1 px-4 lg:px-6 py-8">
        <div class="max-w-5xl mx-auto">
          <div class="mb-6">
            <h1 class="text-lg font-semibold" style="color:#0f172a;">选择本次培训病例</h1>
            <p class="text-sm mt-1" style="color:#64748b;">进入问诊界面后，AI 将扮演患儿家长，请按规范完成病史采集、体格检查、辅助检查、诊断与处方开具。</p>
          </div>
          ${i}
          ${a}
        </div>
      </main>
    </div>
  `}function Ze(e){e.querySelectorAll(".case-card").forEach(t=>{t.addEventListener("click",()=>{const s=t.dataset.caseId??"",i=C.find(a=>a.id===s);i&&(d=ve(i),b(e))})})}function et(e){const t=e.currentCase,s=e.messages.map(l=>at(l)).join(""),i=e.coveredDimensions.size,a=t.requiredDimensions.length,n=Math.min(100,Math.round(i/Math.max(a,1)*100)),o=e.messages.some(l=>l.role==="doctor"),r=tt(e.currentStage);return`
    <div class="min-h-screen flex flex-col">
      <button id="btn-help" class="help-fab" title="重新查看新手引导">?</button>
      <header class="app-header px-4 lg:px-6 py-3">
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <div class="flex items-center gap-3" data-tour="case-info">
            <button id="btn-back" class="btn btn-ghost" title="返回病例选择">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
              返回
            </button>
            <div class="pl-3" style="border-left:1px solid #e2e8f0;">
              <div class="font-semibold text-base" style="color:#0f172a;">${t.name} · ${t.gender} · <span class="tabular">${t.age}</span></div>
              <div class="text-xs flex items-center gap-2" style="color:#64748b;">
                <span>主诉：${t.chiefComplaint}</span>
                <span class="ai-badge" title="家长应答由 AI 模拟，回答基于本病例背景">
                  <span class="ai-dot"></span>
                  AI 模拟家长
                </span>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-3 flex-wrap">
            <a href="/pediatrics-static/admin.html" class="text-xs px-2.5 py-1 rounded-md border" style="color:#0f172a;border-color:#e2e8f0;background:#ffffff;text-decoration:none;transition:all 0.15s;" onmouseover="this.style.backgroundColor='#f8fafc'" onmouseout="this.style.backgroundColor='#ffffff'">管理后台</a>
            <div class="text-xs" style="color:#64748b;">
              诊疗流程 <span class="tabular font-medium" style="color:#0f172a;">${i}/${a}</span>
            </div>
            <div style="width:140px;" class="progress">
              <div class="progress-fill" style="width:${n}%"></div>
            </div>
            <button id="btn-submit" class="btn btn-primary" ${o?"":"disabled"} title="${o?"提交并查看评分":"请先与家长开始问诊"}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              交卷评分
            </button>
          </div>
        </div>
      </header>

      <main class="flex-1 px-4 lg:px-6 py-4">
        <div class="max-w-4xl mx-auto card flex flex-col" style="min-height: calc(100vh - 110px);">
          <div data-tour="stages">${st(e)}</div>
          <div id="chat-list" class="scroll-y flex-1 px-4 py-4 space-y-4" style="min-height: 320px;" data-tour="chat">
            ${s}
          </div>
          <div class="border-t px-3 pt-3 pb-3 space-y-3" style="border-color:#e2e8f0;">
            <div data-tour="toolbar">${it(e)}</div>
            <div class="flex items-end gap-2">
              <textarea id="chat-input" class="textarea" rows="2" placeholder="${m(r)}"></textarea>
              <button id="btn-send" class="btn btn-primary" style="height:64px;min-width:72px;">发送</button>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${nt().map(l=>`<button class="dim-chip quick-q" data-q="${l}">${l}</button>`).join("")}
            </div>
          </div>
        </div>
      </main>

      ${rt(e)}
    </div>
  `}function tt(e){switch(e){case"diagnosis":return"可以说出你的诊断... 例如：考虑急性胃肠炎伴轻度脱水";case"medication":return"点右下角『开处方』填写药品；也可以继续向家长解释";case"lifestyle":return"给家长一些护理建议... 例如：少量多次口服补液盐，清淡饮食";case"closing":return"可以说一句告别语；准备好后点『结束问诊』出报告";default:return"向家长提问... 例如：什么时候开始腹泻的？大便什么样？"}}function st(e){const t=["inquiry","diagnosis","medication","lifestyle","closing"],s={inquiry:"↓ 通过对话了解病情",diagnosis:"↓ 说出你的诊断结论",medication:"↓ 点『开处方』",lifestyle:"↓ 给出护理/复诊建议",closing:"↓ 点『结束问诊』出报告"};return`<div class="stage-guide" role="list" aria-label="诊疗流程指引">${t.map((a,n)=>{const o=e.currentStage===a,r=!o&&e.coveredDimensions.has(a);let l="stage-item",c='<span class="stage-dot"></span>';o?(l+=" stage-current",c='<span class="stage-dot stage-dot-current"><span class="stage-pulse"></span></span>'):r&&(l+=" stage-done",c='<span class="stage-dot stage-dot-done"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>');const p=n<t.length-1?`<span class="stage-connector ${r||o?"stage-connector-active":""}"></span>`:"";let u="";return o?u=`<span class="stage-sub stage-sub-current">${s[a]}</span>`:r&&(u='<span class="stage-sub stage-sub-done">✓ 已完成</span>'),`
      <div class="stage-node">
        <div class="${l}">
          ${c}
          <span class="stage-label">${ae[a]}</span>
        </div>
        ${u}
      </div>
      ${p}
    `}).join("")}</div>`}function it(e){return`<div class="flex flex-wrap gap-2">${[{key:"prescriptions",label:"开处方",count:e.prescriptions.length,icon:Mt(),tooltip:"填写诊断 + 药品 + 用法用量，可多次开药"},{key:"exams",label:"开检验单",count:e.labOrders.length,icon:Lt(),tooltip:"填写初步判断，勾选需要开的检查项目"},{key:"products",label:"商品咨询",count:e.favoriteProducts.length,icon:It(),variant:"warn",tooltip:"搜索儿科常用药品 / 保健品 / 母婴护理，可收藏"},{key:"end-consult",label:"结束问诊",count:0,icon:Dt(),variant:"danger",tooltip:"完成本次接诊，进入评分报告",badge:"完成 →"}].map(i=>{let a="action-btn";i.variant==="danger"?a="action-btn action-btn-danger":i.variant==="warn"&&(a="action-btn action-btn-warn");const n=i.key==="end-consult"?'data-action="end-consult"':i.key==="products"?'data-action="open-products"':`data-modal="${i.key}"`,o=i.badge?`<span class="action-corner-badge">${m(i.badge)}</span>`:"";return`
        <button class="${a}" ${n} data-tip="${m(i.tooltip)}">
          ${o}
          <span class="action-icon">${i.icon}</span>
          <span class="action-label">${i.label}</span>
          ${i.count>0?`<span class="action-count tabular">${i.count}</span>`:""}
        </button>
      `}).join("")}</div>`}function nt(){return["发病多久了？","体温最高多少？","有没有咳嗽？","有没有呕吐腹泻？","在家用过什么药？","有没有过敏史？","既往身体怎么样？","家里人有类似情况吗？","疫苗都打了吗？","吃饭睡觉怎么样？"]}function at(e){const t=ye(e.timestamp);if(e.role==="system")return e.hint?`
        <div class="flex flex-col items-center gap-1">
          <div class="bubble-hint">${m(e.text)}</div>
        </div>
      `:`
      <div class="flex flex-col items-center gap-1">
        <div class="text-xs tabular" style="color:#94a3b8;">${t}</div>
        <div class="bubble system" style="max-width: 90%;">${m(e.text)}</div>
      </div>
    `;const s=e.role==="doctor"?"justify-end":"justify-start",i=e.role==="doctor"?"医生":"患儿家长",a=e.role==="doctor"?"items-end":"items-start",n=e.role==="doctor"?`<span class="tabular">${t}</span><span>${i}</span>`:`<span>${i}</span><span class="tabular">${t}</span>`;let o;return e.pending?o=`<div class="bubble ${e.role} bubble-pending">
         <span class="typing-dot"></span>
         <span class="typing-dot"></span>
         <span class="typing-dot"></span>
         <span class="text-xs" style="color:#64748b;">家长思考中…</span>
       </div>`:e.action?o=ot(e.action):o=`<div class="bubble ${e.role}">${m(e.text)}</div>`,`
    <div class="flex ${s}">
      <div class="flex flex-col ${a} gap-1" style="max-width: 82%;">
        <div class="flex items-center gap-2 text-xs" style="color:#94a3b8;">${n}</div>
        ${o}
      </div>
    </div>
  `}function ot(e){return e.kind==="prescription"?`
      <div class="bubble doctor bubble-action">
        <div class="action-tag">处方</div>
        <div class="action-row"><span class="action-key">诊断</span><span class="action-val">${m(e.diagnosis)}</span></div>
        <div class="action-row"><span class="action-key">药品</span><span class="action-val">${m(e.drugName)}</span></div>
        <div class="action-row"><span class="action-key">用法</span><span class="action-val">${m(e.usage)}</span></div>
      </div>
    `:e.kind==="lab-order"?`
      <div class="bubble doctor bubble-action">
        <div class="action-tag">检验单</div>
        <div class="action-row"><span class="action-key">诊断</span><span class="action-val">${m(e.diagnosis)}</span></div>
        <div class="action-row"><span class="action-key">项目</span><span class="action-val">${e.items.map(t=>m(t)).join("、")}</span></div>
      </div>
    `:""}function ye(e){const t=new Date(e),s=i=>i.toString().padStart(2,"0");return`${s(t.getHours())}:${s(t.getMinutes())}:${s(t.getSeconds())}`}function rt(e){if(!e.activeModal)return"";const t=dt(e.activeModal),s=lt(e.activeModal,e);return`
    <div class="modal-mask" data-close="mask">
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-label="${t}">
        <div class="modal-head">
          <div class="section-title text-sm">${t}</div>
          <button class="btn btn-ghost modal-close" title="关闭">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-body scroll-y">${s}</div>
        <div class="modal-foot">
          <button class="btn btn-primary modal-close">完成</button>
        </div>
      </div>
    </div>
  `}function dt(e){switch(e){case"exams":return"开具检验/影像单";case"prescriptions":return"开具处方"}}function lt(e,t){const s=t.currentCase;if(e==="exams"){const i=ct(s),a=t.labOrders.length,n=new Set(t.labOrders.flatMap(l=>l.items)),o=i.map(l=>`
      <label class="check-item ${n.has(l)?"checked":""}">
        <input type="checkbox" class="exam-cb" data-name="${l}" ${n.has(l)?"disabled checked":""} />
        <span>${l}${n.has(l)?"（已开）":""}</span>
      </label>
    `).join("");return`
      <p class="text-xs mb-1" style="color:#64748b;">按临床流程结构化开具：填写初步判断 + 勾选项目 → 提交后写入对话流。</p>
      ${a>0?`<div class="text-xs mb-3" style="color:#0d9488;">已提交 ${a} 张检验单，共 ${n.size} 个项目；再次开单会追加到评分。</div>`:""}
      <form id="lab-form" class="space-y-3" novalidate>
        <div>
          <label class="form-label">初步判断</label>
          <input id="lab-diag" class="input" placeholder="例如：发热待查，需排除下呼吸道感染" autocomplete="off" />
        </div>
        <div>
          <label class="form-label">开具项目（可多选，含常见干扰项）</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-0.5">${o}</div>
        </div>
        <div class="pt-1">
          <button type="submit" id="lab-submit" class="btn btn-primary w-full" disabled>提交检验单</button>
        </div>
      </form>
    `}if(e==="prescriptions"){const i=t.prescriptions.length;return`
      <p class="text-xs mb-1" style="color:#64748b;">按临床流程结构化开药：一次填写一种药 → 提交后写入对话流；如需多种药请多次提交。</p>
      ${i?`<div class="prescription-history">
          <div class="text-xs mb-1" style="color:#0d9488;">已提交处方（${i} 条）</div>
          <ul class="space-y-1">
            ${t.prescriptions.map(n=>`
              <li class="text-xs" style="color:#334155;">
                <span class="tag-badge">处方</span>
                <span class="ml-1">${m(n.drugName)}</span>
                <span class="ml-1" style="color:#94a3b8;">· ${m(n.usage)}</span>
              </li>`).join("")}
          </ul>
        </div>`:""}
      <form id="presc-form" class="space-y-3 mt-3" novalidate>
        <div>
          <label class="form-label">诊断</label>
          <input id="presc-diag" class="input" placeholder="请填写针对该处方的诊断，例如：小儿急性腹泻病，轻度脱水" autocomplete="off" />
        </div>
        <div>
          <label class="form-label">药品名称</label>
          <input id="presc-drug" class="input" placeholder="例如：口服补液盐 III" autocomplete="off" />
        </div>
        <div>
          <label class="form-label">用法用量</label>
          <input id="presc-usage" class="input" placeholder="例如：口服，每日 3 次，每次 1 袋，温水冲服" autocomplete="off" />
        </div>
        <div class="pt-1">
          <button type="submit" id="presc-submit" class="btn btn-primary w-full" disabled>提交处方</button>
        </div>
      </form>
    `}return""}function ct(e){const t=["血常规","C 反应蛋白","尿常规","大便常规","胸部 X 线片","心电图","心脏彩超","肺炎支原体抗体","咽拭子培养","腹部 B 超","凝血功能","便潜血","过敏原筛查","肺功能（可耐受时）","血电解质","大便轮状病毒抗原","肠道病毒核酸（EV71 / CoxA16）","血沉","肝肾功能"],s=new Set([...e.standardExams,...t]);return Array.from(s)}function ut(e){const t=e.querySelector("#btn-send"),s=e.querySelector("#chat-input"),i=e.querySelector("#btn-back"),a=e.querySelector("#btn-submit");e.querySelector("#btn-help")?.addEventListener("click",()=>Ge()),t?.addEventListener("click",()=>R(e)),s?.addEventListener("keydown",o=>{o.key==="Enter"&&!o.shiftKey&&(o.preventDefault(),R(e))}),e.querySelectorAll(".quick-q").forEach(o=>{o.addEventListener("click",()=>{const r=o.dataset.q??"";s&&(s.value=r,R(e))})}),e.querySelectorAll(".action-btn").forEach(o=>{o.addEventListener("click",()=>{const r=o.dataset.action;if(r==="end-consult"){if(!confirm("本次接诊即将结束，AI 将根据你的问诊过程、处方、检验、诊断、生活建议给出评分和复盘报告，确认结束吗？"))return;E("closing"),se(e);return}if(r==="open-products"){gt();return}const l=o.dataset.modal;l&&(d.activeModal=l,b(e))})}),ft(e),i?.addEventListener("click",()=>{confirm("返回病例选择页？当前问诊进度将清空。")&&(d=X(),b(e))}),a?.addEventListener("click",()=>{a.hasAttribute("disabled")||d.labOrders.length===0&&d.prescriptions.length===0&&!confirm("您尚未开具任何检验单和处方，确认交卷吗？")||se(e)})}function se(e){const t=Re({caseRecord:d.currentCase,coveredDimensions:d.coveredDimensions,doctorPrescriptions:new Set(d.prescriptions.map(s=>s.drugName)),doctorExams:new Set(d.labOrders.flatMap(s=>s.items)),doctorDiagnosis:d.detectedDiagnosis,discoveredClues:d.discoveredClues});d.submitted=!0,d.result=t,d.activeModal=null,pt(d,t),b(e)}function mt(e){return e.filter(t=>!t.pending).map(t=>t.hint?{role:"system",content:t.text,kind:"notice",timestamp:t.timestamp}:t.action?.kind==="prescription"?{role:"doctor",content:t.text,kind:"prescription",timestamp:t.timestamp,meta:{diagnosis:t.action.diagnosis,drugName:t.action.drugName,usage:t.action.usage}}:t.action?.kind==="lab-order"?{role:"doctor",content:t.text,kind:"lab_order",timestamp:t.timestamp,meta:{diagnosis:t.action.diagnosis,items:t.action.items}}:t.action?.kind==="product-favorite"?{role:"doctor",content:t.text,kind:"product_favorite",timestamp:t.timestamp,meta:{productId:t.action.productId,productName:t.action.productName,category:t.action.category,spec:t.action.spec,brief:t.action.brief,action:t.action.action}}:{role:t.role,content:t.text,kind:"text",timestamp:t.timestamp})}function pt(e,t){const s=e.currentCase,i=new Date,a=e.sessionStartAt??i.getTime(),n=Math.max(0,Math.round((i.getTime()-a)/1e3)),o=(s.hiddenClues??[]).length,r=(s.hiddenClues??[]).reduce((c,p)=>e.discoveredClues.has(p.id)?c+1:c,0),l={sessionId:e.sessionId??ge(),endedAt:i.toISOString(),durationSec:n,caseId:s.id,caseName:`${s.name} · ${s.chiefComplaint}`,doctorTag:vt(),finalScore:t.total,inquiryScore:t.inquiryScore,examScore:t.examScore,diagnosisScore:t.diagnosisScore,detectedDiagnosis:e.detectedDiagnosis||"",prescriptions:e.prescriptions.map(c=>({diagnosis:c.diagnosis,drugName:c.drugName,usage:c.usage})),labOrders:e.labOrders.map(c=>({diagnosis:c.diagnosis,items:c.items})),hiddenClueHits:r,hiddenClueTotal:o,stagesCompleted:{inquiry:e.coveredDimensions.has("inquiry"),diagnosis:e.coveredDimensions.has("diagnosis"),medication:e.coveredDimensions.has("medication"),lifestyle:e.coveredDimensions.has("lifestyle"),closing:e.coveredDimensions.has("closing")},messages:mt(e.messages)};fetch("/api/pediatrics/session/save",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(l)}).then(c=>{c.ok||console.warn("[session/save] http",c.status)}).catch(c=>{console.warn("[session/save] failed:",c)})}function vt(){const e="pediatric-inquiry-doctor-tag";try{const t=localStorage.getItem(e);if(t&&/^[a-z0-9]{6}$/.test(t))return t;const s=Math.random().toString(36).slice(2,8);return localStorage.setItem(e,s),s}catch{return"anon00"}}function gt(){const e=d.favoriteProducts.map(t=>Z.find(i=>i.id===t.id)??{id:t.id,name:t.name,category:t.category,spec:t.spec,brief:t.brief});Ve.open({products:Z,favorites:e,onFavoriteChange:(t,s)=>{s==="add"?d.favoriteProducts.some(a=>a.id===t.id)||d.favoriteProducts.push({id:t.id,name:t.name,category:t.category,spec:t.spec,brief:t.brief}):d.favoriteProducts=d.favoriteProducts.filter(a=>a.id!==t.id);const i=s==="add"?"已收藏商品":"已取消收藏";d.messages.push({role:"doctor",text:`${i}：${t.name}`,timestamp:Date.now(),action:{kind:"product-favorite",productId:t.id,productName:t.name,category:t.category,spec:t.spec,brief:t.brief,action:s}}),yt(),M()}})}function yt(){const e=_.querySelector('button[data-action="open-products"]');if(!e)return;let t=e.querySelector(".action-count");d.favoriteProducts.length>0?(t||(t=document.createElement("span"),t.className="action-count tabular",e.appendChild(t)),t.textContent=String(d.favoriteProducts.length)):t&&t.remove()}function ft(e){const t=e.querySelector(".modal-mask");if(!t)return;const s=()=>{d.activeModal=null,b(e)};t.addEventListener("click",n=>{n.target.dataset.close==="mask"&&s()}),e.querySelectorAll(".modal-close").forEach(n=>{n.addEventListener("click",s)});const i=e.querySelector("#lab-form");if(i){const n=i.querySelector("#lab-diag"),o=i.querySelector("#lab-submit"),r=i.querySelectorAll(".exam-cb"),l=new Set(d.labOrders.flatMap(u=>u.items)),c=new Set,p=()=>{const u=(n?.value??"").trim().length>0;o&&(o.disabled=!(u&&c.size>0))};n?.addEventListener("input",p),r.forEach(u=>{const y=u.dataset.name??"";l.has(y)||u.addEventListener("change",()=>{u.checked?c.add(y):c.delete(y),u.checked&&d.selectedExams.add(y),u.parentElement?.classList.toggle("checked",u.checked),p()})}),i.addEventListener("submit",u=>{u.preventDefault();const y=(n?.value??"").trim(),x=Array.from(c);!y||x.length===0||(bt(y,x),s())})}const a=e.querySelector("#presc-form");if(a){const n=a.querySelector("#presc-diag"),o=a.querySelector("#presc-drug"),r=a.querySelector("#presc-usage"),l=a.querySelector("#presc-submit"),c=()=>{const p=(n?.value??"").trim().length>0&&(o?.value??"").trim().length>0&&(r?.value??"").trim().length>0;l&&(l.disabled=!p)};[n,o,r].forEach(p=>p?.addEventListener("input",c)),a.addEventListener("submit",p=>{p.preventDefault();const u=(n?.value??"").trim(),y=(o?.value??"").trim(),x=(r?.value??"").trim();!u||!y||!x||(ht(u,y,x),s())})}}function R(e){const t=e.querySelector("#chat-input");if(!t)return;const s=t.value.trim();if(!s)return;const i=Date.now();d.messages=d.messages.filter(u=>!u.hint);const a={role:"doctor",text:s,timestamp:i};d.messages.push(a),E("inquiry");const n=De(s,d.currentCase);n&&(E("diagnosis"),(!d.detectedDiagnosis||n.precise)&&(d.detectedDiagnosis=n.matched)),Ie(s,d.currentCase).forEach(u=>E(u));const o=Se(s,d.currentCase);o.dimensions.forEach(u=>E(u)),qe(s,d.currentCase).forEach(u=>{d.discoveredClues.add(u)});const r={role:"parent",text:"",timestamp:i+1,pending:!0};d.messages.push(r),t.value="",b(e),M();const l=d.messages.filter(u=>u!==r&&u!==a&&(u.role==="doctor"||u.role==="parent")),c=new AbortController,p=setTimeout(()=>c.abort(),2e4);re(d.currentCase,l,s,c.signal).then(({reply:u})=>{r.text=u,r.pending=!1}).catch(u=>{console.warn("[askParent] fallback to local dialogue:",u),r.text=o.reply,r.pending=!1}).finally(()=>{clearTimeout(p),b(e),M()})}function M(){const e=document.querySelector("#chat-list");e&&(e.scrollTop=e.scrollHeight)}function ht(e,t,s){const i=Date.now(),a={id:`presc-${i}-${Math.random().toString(36).slice(2,6)}`,diagnosis:e,drugName:t,usage:s,timestamp:i};d.prescriptions.push(a),d.selectedPrescriptions.add(t),E("medication");const n={role:"doctor",text:`[处方] 诊断：${e}；药品：${t}；用法：${s}`,timestamp:i,action:{kind:"prescription",diagnosis:e,drugName:t,usage:s}};fe(n)}function bt(e,t){const s=Date.now(),i={id:`lab-${s}-${Math.random().toString(36).slice(2,6)}`,diagnosis:e,items:t.slice(),timestamp:s};d.labOrders.push(i),t.forEach(n=>d.selectedExams.add(n));const a={role:"doctor",text:`[检验单] 诊断：${e}；开具项目：${t.join("、")}`,timestamp:s,action:{kind:"lab-order",diagnosis:e,items:t.slice()}};fe(a)}function fe(e){d.messages.push(e);const t={role:"parent",text:"",timestamp:e.timestamp+1,pending:!0};d.messages.push(t),b(_),M();const s=d.messages.filter(n=>n!==t&&n!==e&&(n.role==="doctor"||n.role==="parent")),i=new AbortController,a=setTimeout(()=>i.abort(),2e4);re(d.currentCase,s,e.text,i.signal).then(({reply:n})=>{t.text=n,t.pending=!1}).catch(n=>{console.warn("[askParent action] fallback:",n),t.text=e.action?.kind==="prescription"?"好的医生，请问这个药是治啥的？该怎么给孩子吃？":"好的医生，我们这就去化验室。这些检查大概多久能出结果？",t.pending=!1}).finally(()=>{clearTimeout(a),b(_),M()})}function wt(e,t){const s=e.total>=85?"":e.total>=60?"warn":"danger",i=e.dimensionScores.map(a=>`<span class="dim-chip ${a.hit?"hit":""}">${a.hit?"✓":"×"} ${a.label}</span>`).join("");return`
    <div class="min-h-screen flex flex-col">
      ${xt(e)}
      <main class="flex-1 px-4 lg:px-6 py-6">
        <div class="max-w-5xl mx-auto space-y-5">
          ${$t(e,s)}

          ${kt(e)}

          <div class="card p-5">
            <div class="section-title text-sm mb-3">诊疗流程覆盖（${e.inquiryScore} / ${L.inquiryFull}）</div>
            <div class="flex flex-wrap gap-1.5 mb-2">${i}</div>
            <div class="text-xs" style="color:#64748b;">共 5 个阶段：问诊 · 诊断 · 用药 · 生活建议 · 结束，每完成一个阶段获得相应分值。</div>
          </div>

          ${St(t,d.discoveredClues)}

          ${qt(d.prescriptions,t)}
          ${Et("检验单对比",`${e.examScore} / ${L.examFull}`,e.examDiff)}

          <div class="card p-5">
            <div class="section-title text-sm mb-3">诊断结论（${e.diagnosisScore} / ${L.diagnosisFull}）</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">系统识别到</div>
                <div class="px-3 py-2 rounded-md ${e.diagnosisMatchLevel==="matched"?"badge-success":e.diagnosisMatchLevel==="partial"?"badge-warn":"badge-danger"}">${m(e.doctorDiagnosis||"（未识别到明确诊断）")}</div>
              </div>
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">标准诊断</div>
                <div class="px-3 py-2 rounded-md badge-neutral">${m(t.standardDiagnosis)}</div>
              </div>
            </div>
            <div class="text-xs mt-2" style="color:#94a3b8;">诊断由系统从您的问诊消息中自动识别（命中"考虑…""诊断为…"等动词或病例的诊断关键词表）。</div>
          </div>

          <div class="card p-5">
            <div class="section-title text-sm mb-3">改进建议</div>
            <ul class="space-y-2 text-sm" style="color:#334155;">
              ${e.suggestions.map(a=>`<li class="flex gap-2"><span style="color:#0d9488;">·</span><span>${m(a)}</span></li>`).join("")}
            </ul>
          </div>

          <div class="card p-5">
            <div class="section-title text-sm mb-3">本次病例标准答案</div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm" style="color:#334155;">
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">现病史</div>
                <div class="leading-relaxed">${m(t.presentIllness)}</div>
              </div>
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">既往史</div>
                <div class="leading-relaxed">${m(t.pastHistory)}</div>
              </div>
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">标准处方</div>
                <ul class="list-disc list-inside leading-relaxed">${t.standardPrescription.map(a=>`<li>${m(a)}</li>`).join("")}</ul>
              </div>
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">标准检验/影像</div>
                <ul class="list-disc list-inside leading-relaxed">${t.standardExams.map(a=>`<li>${m(a)}</li>`).join("")}</ul>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-2 pb-6">
            <button id="btn-review" class="btn btn-secondary">查看本次对话</button>
            <button id="btn-back-select" class="btn btn-secondary">返回病例选择</button>
            <button id="btn-next-case" class="btn btn-primary">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              随机下一题
            </button>
          </div>
        </div>
      </main>
    </div>
  `}function xt(e){return`
    <header class="app-header px-4 lg:px-6 py-3">
      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg flex items-center justify-center" style="background:#0d9488;">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div>
            <div class="font-semibold text-base" style="color:#0f172a;">考核结果</div>
            <div class="text-xs" style="color:#64748b;">本次评估等级：<span class="font-medium">${e.total>=85?"优秀":e.total>=60?"及格":"不及格"}</span></div>
          </div>
        </div>
      </div>
    </header>
  `}function $t(e,t){const s=Math.min(100,Math.round(e.total)),i=e.total>=85?"":e.total>=60?"warn":"danger",a=e.hiddenClueBonus>0?`<span style="color:#10b981;">+${e.hiddenClueBonus} 隐藏线索</span>`:"",n=e.completenessPenalty>0?`<span style="color:#f97316;">-${e.completenessPenalty} 流程遗漏</span>`:"",o=[a,n].filter(Boolean).join(" · "),r=o?`<div class="text-xs mt-2 tabular" style="color:#64748b;">基础 ${e.baseScore} ${o}</div>`:"";return`
    <div class="card p-6">
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4 items-center">
        <div class="col-span-2 md:col-span-1">
          <div class="text-xs mb-1" style="color:#64748b;">总分</div>
          <div class="score-num ${t} tabular">${e.total}<span class="text-sm" style="color:#94a3b8;"> / 100</span></div>
          <div class="progress mt-3"><div class="progress-fill ${i}" style="width:${s}%"></div></div>
          ${r}
        </div>
        ${K("流程覆盖",e.inquiryScore,L.inquiryFull)}
        ${K("检验对比",e.examScore,L.examFull)}
        ${K("诊断准确",e.diagnosisScore,L.diagnosisFull)}
      </div>
    </div>
  `}function K(e,t,s){const i=t/s,a=i>=.85?"":i>=.6?"warn":"danger";return`
    <div class="score-tile">
      <div class="text-xs mb-1" style="color:#64748b;">${e}</div>
      <div class="score-num ${a} tabular text-xl">${t}<span class="text-xs" style="color:#94a3b8;"> / ${s}</span></div>
    </div>
  `}function kt(e){const{items:t,missedCount:s,penalty:i}=e.completeness,a=t.map(o=>{const r=o.done,l=r?"✓":"⚠",c=r?"completeness-item done":"completeness-item missed",p=r?"":`<div class="text-xs mt-1" style="color:#94a3b8;">建议：${m(o.suggestion)}</div>`;return`
        <li class="${c}">
          <div class="flex items-start gap-2">
            <span class="completeness-icon">${l}</span>
            <div class="flex-1">
              <div class="text-sm" style="color:${r?"#0f172a":"#475569"}; font-weight:${r?"500":"400"};">
                ${m(o.label)}
                <span class="text-xs ml-2" style="color:${r?"#10b981":"#f97316"};">${r?"已完成":"未完成"}</span>
              </div>
              ${p}
            </div>
          </div>
        </li>`}).join(""),n=s===0?'<span style="color:#10b981;">诊疗流程完整（诊断 / 用药 / 生活建议均已完成）。</span>':`<span style="color:#f97316;">共 ${s} 项未完成，从总分中扣除 ${i} 分。</span>`;return`
    <div class="card p-5">
      <div class="flex items-center justify-between mb-3">
        <div class="section-title text-sm">流程完整性检查</div>
        <div class="text-xs tabular" style="color:#64748b;">${i>0?`-${i}`:"无扣分"}</div>
      </div>
      <ul class="completeness-list space-y-2">${a}</ul>
      <div class="text-xs mt-3">${n}</div>
      <div class="text-xs mt-1" style="color:#94a3b8;">仅检查诊断 / 用药 / 生活建议三项；结束问诊按钮点击即完成，问诊为默认起点。每漏 1 项扣 3 分，最多扣 10 分。</div>
    </div>
  `}function St(e,t){const s=e.hiddenClues??[];if(s.length===0)return"";const i=s.length,a=s.filter(o=>t.has(o.id)).length,n=s.map(o=>{const r=t.has(o.id),l=r?"✓":"×",c=r?"clue-item hit":"clue-item miss",p=r?"":`<div class="text-xs mt-1" style="color:#94a3b8;">建议问：${o.triggers.slice(0,3).map(u=>`「${u}」`).join(" / ")}</div>`;return`
        <li class="${c}">
          <div class="flex items-start gap-2">
            <span class="clue-icon">${l}</span>
            <div class="flex-1">
              <div class="text-sm" style="color:${r?"#0f172a":"#475569"}; font-weight:${r?"500":"400"};">${m(o.label)}</div>
              ${p}
            </div>
          </div>
        </li>`}).join("");return`
    <div class="card p-5">
      <div class="flex items-center justify-between mb-3">
        <div class="section-title text-sm">隐藏线索问出情况</div>
        <div class="text-xs tabular" style="color:#64748b;">${a} / ${i} 已问出</div>
      </div>
      <ul class="clue-list space-y-2">${n}</ul>
      <div class="text-xs mt-3" style="color:#94a3b8;">隐藏线索模拟真实门诊中家长不主动透露的关键信息，只有当您问到相关关键词时家长才会说出。</div>
    </div>
  `}function qt(e,t){const s=e.length?e.map((a,n)=>`
        <li class="flex items-start gap-2 text-sm py-2 ${n>0?"border-t border-slate-100":""}">
          <span class="text-xs mt-0.5 tabular" style="color:#94a3b8; min-width:42px;">${new Date(a.timestamp).toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit"})}</span>
          <div class="flex-1">
            <div><span style="color:#64748b;">诊断：</span>${m(a.diagnosis)}</div>
            <div><span style="color:#64748b;">药品：</span><strong style="color:#0f172a;">${m(a.drugName)}</strong></div>
            <div><span style="color:#64748b;">用法：</span>${m(a.usage)}</div>
          </div>
        </li>`).join(""):'<li class="text-sm py-2" style="color:#94a3b8;">本次未开具处方</li>',i=(t.standardPrescription??[]).map(a=>m(a)).join("、");return`
    <div class="card p-5">
      <div class="flex items-center justify-between mb-3">
        <div class="section-title text-sm">用药记录<span class="text-xs font-normal ml-2" style="color:#94a3b8;">（不参与评分）</span></div>
      </div>
      <ul class="space-y-0">${s}</ul>
      <div class="text-xs mt-3 pt-2 border-t border-slate-100" style="color:#94a3b8;">
        参考方案：${i||"无"}
      </div>
    </div>
  `}function Et(e,t,s){return`
    <div class="card p-5">
      <div class="section-title text-sm mb-3">${e}（${t}）</div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
        <div>
          <div class="text-xs mb-1" style="color:#64748b;">命中 <span class="badge badge-success tabular">${s.hits.length}</span></div>
          <div class="space-y-1">${s.hits.map(i=>`<div class="px-2 py-1 rounded badge-success">${m(i)}</div>`).join("")||'<div class="text-xs" style="color:#94a3b8;">无</div>'}</div>
        </div>
        <div>
          <div class="text-xs mb-1" style="color:#64748b;">漏项 <span class="badge badge-danger tabular">${s.missed.length}</span></div>
          <div class="space-y-1">${s.missed.map(i=>`<div class="px-2 py-1 rounded badge-danger">${m(i)}</div>`).join("")||'<div class="text-xs" style="color:#94a3b8;">无</div>'}</div>
        </div>
        <div>
          <div class="text-xs mb-1" style="color:#64748b;">多余 <span class="badge badge-warn tabular">${s.extra.length}</span></div>
          <div class="space-y-1">${s.extra.map(i=>`<div class="px-2 py-1 rounded badge-warn">${m(i)}</div>`).join("")||'<div class="text-xs" style="color:#94a3b8;">无</div>'}</div>
        </div>
      </div>
    </div>
  `}function Ct(e){e.querySelector("#btn-next-case")?.addEventListener("click",()=>{const t=ke(d.currentCase.id);d=ve(t),b(e)}),e.querySelector("#btn-back-select")?.addEventListener("click",()=>{d=X(),b(e)}),e.querySelector("#btn-review")?.addEventListener("click",()=>{const t=d.messages.map(s=>{const i=s.role==="doctor"?"医生":s.role==="parent"?"家长":"系统";return`[${ye(s.timestamp)}] ${i}：${s.text}`});alert(t.join(`

`))})}function Lt(){return'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/></svg>'}function Mt(){return'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="8" width="20" height="8" rx="4"/><path d="M12 8v8"/></svg>'}function Dt(){return'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>'}function It(){return'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'}function m(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;")}let T=null;function g(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Tt(e){const t=new Date(e);if(Number.isNaN(t.getTime()))return"";const s=i=>String(i).padStart(2,"0");return`${s(t.getHours())}:${s(t.getMinutes())}:${s(t.getSeconds())}`}function At(e){const t=new Date(e);if(Number.isNaN(t.getTime()))return e;const s=i=>String(i).padStart(2,"0");return`${t.getFullYear()}-${s(t.getMonth()+1)}-${s(t.getDate())} ${s(t.getHours())}:${s(t.getMinutes())}`}function Pt(e){const t=e.timestamp?Tt(e.timestamp):"";if(e.kind==="notice"||e.role==="system")return`
      <div class="chat-notice">
        <div class="chat-notice-text">${g(e.content||"")}</div>
        ${t?`<div class="chat-time chat-time-center">${t}</div>`:""}
      </div>`;if(e.kind==="prescription"){const i=e.meta??{};return`
      <div class="chat-row chat-row-doctor">
        <div class="chat-bubble chat-bubble-action">
          <div class="chat-action-head">
            <span class="chat-action-tag chat-action-tag-presc">处方</span>
          </div>
          <div class="chat-action-body">
            <div class="chat-kv"><span>诊断</span>${g(i.diagnosis||"—")}</div>
            <div class="chat-kv"><span>药品</span>${g(i.drugName||"—")}</div>
            <div class="chat-kv"><span>用法</span>${g(i.usage||"—")}</div>
          </div>
          ${t?`<div class="chat-time chat-time-right">${t}</div>`:""}
        </div>
      </div>`}if(e.kind==="lab_order"){const i=e.meta??{},a=(i.items??[]).map(n=>`<li>${g(n)}</li>`).join("");return`
      <div class="chat-row chat-row-doctor">
        <div class="chat-bubble chat-bubble-action">
          <div class="chat-action-head">
            <span class="chat-action-tag chat-action-tag-lab">检验单</span>
          </div>
          <div class="chat-action-body">
            <div class="chat-kv"><span>初判</span>${g(i.diagnosis||"—")}</div>
            <div class="chat-kv chat-kv-block"><span>项目</span><ul class="chat-item-list">${a||'<li class="chat-muted">—</li>'}</ul></div>
          </div>
          ${t?`<div class="chat-time chat-time-right">${t}</div>`:""}
        </div>
      </div>`}if(e.kind==="product_favorite"){const i=e.meta??{},a=i.action==="remove"?"取消收藏":"收藏",n=i.category==="medicine"?"药品":i.category==="supplement"?"保健品":i.category==="baby_care"?"母婴护理":"—";return`
      <div class="chat-row chat-row-doctor">
        <div class="chat-bubble chat-bubble-action chat-bubble-product">
          <div class="chat-action-head">
            <span class="chat-action-tag chat-action-tag-product">商品咨询 · ${g(a)}</span>
          </div>
          <div class="chat-action-body">
            <div class="chat-kv"><span>商品</span>${g(i.productName||"—")}</div>
            <div class="chat-kv"><span>类目</span>${g(n)}</div>
            <div class="chat-kv"><span>规格</span>${g(i.spec||"—")}</div>
            <div class="chat-kv"><span>说明</span>${g(i.brief||"—")}</div>
          </div>
          ${t?`<div class="chat-time chat-time-right">${t}</div>`:""}
        </div>
      </div>`}const s=e.role==="doctor";return`
    <div class="chat-row ${s?"chat-row-doctor":"chat-row-parent"}">
      ${s?"":'<div class="chat-role-badge">家长</div>'}
      <div class="chat-bubble ${s?"chat-bubble-doctor":"chat-bubble-parent"}">
        <div class="chat-bubble-text">${g(e.content||"")}</div>
        ${t?`<div class="chat-time ${s?"chat-time-right":"chat-time-left"}">${t}</div>`:""}
      </div>
    </div>`}function he(){return'<div class="chat-loading"><div class="chat-loading-text">加载中<span class="admin-dots"></span></div></div>'}function jt(e,t){return`
    <div class="chat-empty">
      <div class="chat-empty-text">${g(e)}</div>
      <button class="admin-btn-ghost" data-act="retry" type="button">重试</button>
    </div>`}function _t(){return`
    <div class="chat-empty">
      <div class="chat-empty-text">暂无聊天记录（该会话在功能上线前完成）</div>
    </div>`}function Ht(e){return`<div class="chat-thread">${[...e].sort((s,i)=>(s.timestamp||0)-(i.timestamp||0)).map(Pt).join("")}</div>`}function ie(){const e=document.getElementById("chat-drawer-root");e&&(e.classList.remove("is-open"),setTimeout(()=>{e.remove()},180),T&&(window.removeEventListener("keydown",T),T=null))}function Bt(e){document.getElementById("chat-drawer-root")?.remove();const t=document.createElement("div");t.id="chat-drawer-root",t.className="chat-drawer-root",t.innerHTML=`
    <div class="chat-drawer-mask" data-act="close"></div>
    <aside class="chat-drawer" role="dialog" aria-label="聊天记录">
      <header class="chat-drawer-header">
        <div class="chat-drawer-title-wrap">
          <div class="chat-drawer-title">聊天记录 · ${g(e.caseName)} · ${g(e.doctorTag)}</div>
          <div class="chat-drawer-sub">Session ${g(e.sessionId)} · ${g(At(e.endedAt))}</div>
        </div>
        <button class="chat-drawer-close" data-act="close" type="button" aria-label="关闭">×</button>
      </header>
      <div class="chat-drawer-body" id="chat-drawer-body">${he()}</div>
    </aside>
  `,document.body.appendChild(t),requestAnimationFrame(()=>t.classList.add("is-open")),t.querySelectorAll('[data-act="close"]').forEach(i=>{i.addEventListener("click",ie)}),T=i=>{i.key==="Escape"&&ie()},window.addEventListener("keydown",T);const s=t.querySelector("#chat-drawer-body");if(!s)throw new Error("chat drawer body missing");return{bodyEl:s}}async function Nt(e,t){const s=await fetch(`/api/admin/session/${encodeURIComponent(e)}`,{headers:{"X-Admin-Token":t}});if(!s.ok)throw new Error(`HTTP ${s.status}`);const i=await s.json();if(!i.success||!i.session)throw new Error(i.error||"加载失败");return i.session}function Ft(e,t,s,i,a){const{bodyEl:n}=Bt({caseName:t,doctorTag:s,sessionId:e,endedAt:i}),o=async()=>{n.innerHTML=he();try{const l=(await Nt(e,a)).messages??[];n.innerHTML=l.length?Ht(l):_t()}catch(r){const l=r instanceof Error?r.message:String(r);n.innerHTML=jt(`加载失败：${l}`),n.querySelector('button[data-act="retry"]')?.addEventListener("click",()=>{o()})}};o()}const q="pediatric-admin-token",Ot={inquiry:"问诊",diagnosis:"诊断",medication:"用药",lifestyle:"生活建议",closing:"结束"};let H,B=1,N="";const j=new Set;function Rt(){const e=document.getElementById("app");if(!e)return;H=e,H.className="admin-body";const t=sessionStorage.getItem(q);t?be(t):D()}function D(){H.innerHTML=`
    <div class="admin-login">
      <div class="admin-login-card">
        <div class="admin-login-title">管理员登录</div>
        <div class="admin-login-sub">请输入管理员密码以查看使用数据</div>
        <form id="admin-login-form">
          <input id="admin-pw" type="password" placeholder="管理员密码" autocomplete="current-password" />
          <button type="submit">进入后台</button>
        </form>
        <div id="admin-login-err" class="admin-login-err"></div>
      </div>
    </div>
  `;const e=document.getElementById("admin-login-form"),t=document.getElementById("admin-login-err"),s=document.getElementById("admin-pw");e?.addEventListener("submit",async i=>{if(i.preventDefault(),!s||!t)return;const a=s.value.trim();if(a){t.textContent="";try{const n=await fetch("/api/pediatrics/admin/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:a})});if(!n.ok){t.textContent="密码错误，请重试";return}const o=await n.json();if(!o.token){t.textContent="服务返回异常";return}sessionStorage.setItem(q,o.token),be(o.token)}catch(n){t.textContent=n instanceof Error?n.message:"登录失败"}}})}async function be(e){H.innerHTML=`
    <div class="admin-shell">
      <header class="admin-header">
        <div>
          <div class="admin-title">医生问诊使用后台</div>
          <div class="admin-sub">小儿内科问诊模拟系统 · 管理视图</div>
        </div>
        <div class="admin-header-actions">
          <a class="admin-link" href="/">返回医生端</a>
          <button id="admin-logout" class="admin-btn-ghost">退出</button>
        </div>
      </header>
      <section id="admin-summary" class="admin-summary">
        <div class="admin-loading">加载中<span class="admin-dots"></span></div>
      </section>
      <section id="admin-cases" class="admin-cases"></section>
      <section class="admin-detail">
        <div class="admin-detail-head">
          <div class="admin-detail-title">明细记录</div>
          <div class="admin-detail-tools">
            <label class="admin-filter-label">病例：</label>
            <select id="admin-case-filter" class="admin-select">
              <option value="">全部病例</option>
            </select>
          </div>
        </div>
        <div id="admin-list" class="admin-list">
          <div class="admin-loading">加载中<span class="admin-dots"></span></div>
        </div>
        <div id="admin-pager" class="admin-pager"></div>
      </section>
    </div>
  `,document.getElementById("admin-logout")?.addEventListener("click",()=>{sessionStorage.removeItem(q),D()}),await Promise.all([Kt(e),F(e)])}async function Kt(e){const t=document.getElementById("admin-summary"),s=document.getElementById("admin-cases");if(!(!t||!s))try{const i=await fetch("/api/pediatrics/admin/summary",{headers:{"X-Admin-Token":e}});if(i.status===401){sessionStorage.removeItem(q),D();return}if(!i.ok)throw new Error(`HTTP ${i.status}`);const a=await i.json();zt(a.summary,t),Yt(a.caseDistribution,s);const n=document.getElementById("admin-case-filter");if(n){const o=['<option value="">全部病例</option>'].concat(a.caseDistribution.map(r=>`<option value="${k(r.caseId)}">${f(r.caseName)}（${r.count}）</option>`)).join("");n.innerHTML=o,n.value=N,n.addEventListener("change",()=>{N=n.value,B=1,F(e)})}}catch(i){t.innerHTML=`<div class="admin-error">概览加载失败：${f(i instanceof Error?i.message:String(i))}</div>`}}function zt(e,t){t.innerHTML=`
    <div class="admin-card">
      <div class="admin-card-label">累计会话数</div>
      <div class="admin-card-value">${e.total}</div>
      <div class="admin-card-hint">次问诊记录</div>
    </div>
    <div class="admin-card">
      <div class="admin-card-label">平均总分</div>
      <div class="admin-card-value">${e.avgScore}</div>
      <div class="admin-card-hint">满分 100</div>
    </div>
    <div class="admin-card">
      <div class="admin-card-label">平均时长</div>
      <div class="admin-card-value">${e.avgDurationMin}</div>
      <div class="admin-card-hint">分钟 / 会话</div>
    </div>
    <div class="admin-card">
      <div class="admin-card-label">全流程走完</div>
      <div class="admin-card-value">${e.fullFlowRate}%</div>
      <div class="admin-card-hint">5 阶段全命中占比</div>
    </div>
  `}function Yt(e,t){if(!e.length){t.innerHTML=`
      <div class="admin-panel">
        <div class="admin-panel-title">病例练习分布</div>
        <div class="admin-empty">暂无数据</div>
      </div>
    `;return}const s=Math.max(...e.map(i=>i.count),1);t.innerHTML=`
    <div class="admin-panel">
      <div class="admin-panel-title">病例练习分布</div>
      <div class="admin-bars">
        ${e.map(i=>`
          <div class="admin-bar-row">
            <div class="admin-bar-name" title="${k(i.caseName)}">${f(i.caseName)}</div>
            <div class="admin-bar-track"><div class="admin-bar-fill" style="width:${Math.round(i.count/s*100)}%"></div></div>
            <div class="admin-bar-count">${i.count}</div>
          </div>
        `).join("")}
      </div>
    </div>
  `}async function F(e){const t=e??sessionStorage.getItem(q);if(!t){D();return}const s=document.getElementById("admin-list"),i=document.getElementById("admin-pager");if(!(!s||!i)){s.innerHTML='<div class="admin-loading">加载中<span class="admin-dots"></span></div>',i.innerHTML="";try{const a=new URLSearchParams({page:String(B),size:"20"});N&&a.set("caseId",N);const n=await fetch(`/api/admin/list?${a.toString()}`,{headers:{"X-Admin-Token":t}});if(n.status===401){sessionStorage.removeItem(q),D();return}if(!n.ok)throw new Error(`HTTP ${n.status}`);const o=await n.json();Gt(o.rows,s),Xt(o.total,o.page,o.size,i,t)}catch(a){s.innerHTML=`<div class="admin-error">明细加载失败：${f(a instanceof Error?a.message:String(a))}</div>`}}}function Gt(e,t){if(!e.length){t.innerHTML='<div class="admin-empty">暂无问诊记录</div>';return}t.innerHTML=`
    <table class="admin-table">
      <thead>
        <tr>
          <th style="width:150px">时间</th>
          <th>病例</th>
          <th style="width:80px">医生</th>
          <th style="width:60px">总分</th>
          <th style="width:180px">问诊 / 检验 / 诊断</th>
          <th style="width:80px">时长</th>
        </tr>
      </thead>
      <tbody>
        ${e.map(s=>{const i=j.has(s.id);return`
          <tr class="admin-row ${i?"is-open":""}" data-id="${k(s.id)}">
            <td>${f(Vt(s.ended_at))}</td>
            <td>${f(s.case_name)}</td>
            <td><span class="admin-tag">${f(s.doctor_tag)}</span></td>
            <td class="admin-score">${s.final_score}</td>
            <td class="admin-subscore">${s.inquiry_score} / ${s.exam_score} / ${s.diagnosis_score}</td>
            <td>${Wt(s.duration_sec)}</td>
          </tr>
          ${i?Ut(s):""}
        `}).join("")}
      </tbody>
    </table>
  `,t.querySelectorAll(".admin-row").forEach(s=>{s.addEventListener("click",()=>{const i=s.dataset.id;i&&(j.has(i)?j.delete(i):j.add(i),F())})}),t.querySelectorAll('button[data-act="view-chat"]').forEach(s=>{s.addEventListener("click",i=>{i.stopPropagation();const a=sessionStorage.getItem(q);if(!a){D();return}const n=s.dataset.sessionId??"",o=s.dataset.caseName??"",r=s.dataset.doctorTag??"",l=s.dataset.endedAt??"";n&&Ft(n,o,r,l,a)})})}function Ut(e){const s=["inquiry","diagnosis","medication","lifestyle","closing"].filter(n=>!e.stages_completed?.[n]).map(n=>Ot[n]).filter(Boolean),i=e.prescriptions?.length?e.prescriptions.map(n=>`<li>${f(n.drugName)}<span class="admin-muted"> · ${f(n.usage||"—")}</span></li>`).join(""):'<li class="admin-muted">未开具</li>',a=e.lab_orders?.length?e.lab_orders.flatMap(n=>n.items).join("、"):"";return`
    <tr class="admin-expand" data-owner="${k(e.id)}">
      <td colspan="6">
        <div class="admin-expand-grid">
          <div>
            <div class="admin-kv-label">识别到的诊断</div>
            <div class="admin-kv-value">${f(e.detected_diagnosis||"未识别到")}</div>
          </div>
          <div>
            <div class="admin-kv-label">隐藏线索</div>
            <div class="admin-kv-value">${e.hidden_clue_hits} / ${e.hidden_clue_total}</div>
          </div>
          <div>
            <div class="admin-kv-label">未完成阶段</div>
            <div class="admin-kv-value">${s.length?f(s.join("、")):"全部完成"}</div>
          </div>
          <div class="admin-expand-full">
            <div class="admin-kv-label">处方</div>
            <ul class="admin-kv-list">${i}</ul>
          </div>
          <div class="admin-expand-full">
            <div class="admin-kv-label">检验项</div>
            <div class="admin-kv-value">${f(a||"未开具")}</div>
          </div>
          <div class="admin-expand-full">
            <div class="admin-kv-label">Session ID</div>
            <div class="admin-kv-value admin-muted">${f(e.session_id)}</div>
          </div>
          <div class="admin-expand-full admin-expand-actions">
            <button
              class="admin-btn-primary"
              type="button"
              data-act="view-chat"
              data-session-id="${k(e.session_id)}"
              data-case-name="${k(e.case_name)}"
              data-doctor-tag="${k(e.doctor_tag)}"
              data-ended-at="${k(e.ended_at)}"
            >查看聊天记录</button>
          </div>
        </div>
      </td>
    </tr>
  `}function Xt(e,t,s,i,a){const n=Math.max(1,Math.ceil(e/s));i.innerHTML=`
    <div class="admin-pager-info">共 ${e} 条 · 第 ${t} / ${n} 页</div>
    <div class="admin-pager-btns">
      <button data-act="prev" ${t<=1?"disabled":""}>上一页</button>
      <button data-act="next" ${t>=n?"disabled":""}>下一页</button>
    </div>
  `,i.querySelectorAll("button[data-act]").forEach(o=>{o.addEventListener("click",()=>{if(o.dataset.act==="prev"&&t>1)B=t-1;else if(o.dataset.act==="next"&&t<n)B=t+1;else return;F(a)})})}function Vt(e){const t=new Date(e);if(Number.isNaN(t.getTime()))return e;const s=i=>String(i).padStart(2,"0");return`${t.getFullYear()}-${s(t.getMonth()+1)}-${s(t.getDate())} ${s(t.getHours())}:${s(t.getMinutes())}`}function Wt(e){if(!e||e<=0)return"—";const t=Math.floor(e/60),s=e%60;return t>0?`${t}分${s}秒`:`${s}秒`}function f(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function k(e){return f(e)}const ne=window.location.pathname;ne==="/admin"||ne.startsWith("/admin/")?Rt():Je();
