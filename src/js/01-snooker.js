    // ---------- 斯诺克（综合体育页签）：公开数据快照，无实时 API（api.snooker.org 需 X-Requested-By 白名单授权） ----------
    // 更新方法：① 排名——每站排名赛结束后查 WPBSA 官方排名（微信公众号"斯诺克世界排名"月更文章含中文全表），更新 TOP16 与中国球员两表；
    // ② 冠亚军——新增大赛后在 SNOOKER_EVENTS_2026 追加一行；③ 对阵图——下一站大赛（如大师赛）参照 SNOOKER_UK_BRACKET 结构重填。
    // 排名来源：2026-12-07 官方更新（扣除 2024 英锦赛积分、计入 2026 英锦赛积分）；英锦赛签表来源：WST / 新浪体育 / 台球HQ 公开赛果（核实于 2026-12-07）。
    const SNOOKER_TOP16 = [
      { rank:1, name:"吴宜泽", pts:1348900, cn:1 }, { rank:2, name:"赵心童", pts:1296300, cn:1 },
      { rank:3, name:"特鲁姆普", pts:1122550 }, { rank:4, name:"尼尔·罗伯逊", pts:1095750 },
      { rank:5, name:"塞尔比", pts:1084250 }, { rank:6, name:"希金斯", pts:961750 },
      { rank:7, name:"墨菲", pts:886400 }, { rank:8, name:"凯伦·威尔逊", pts:838550 },
      { rank:9, name:"马克·威廉姆斯", pts:786450 }, { rank:10, name:"霍金斯", pts:570800 },
      { rank:11, name:"奥沙利文", pts:536000 }, { rank:12, name:"马克·艾伦", pts:502900 },
      { rank:13, name:"韦克林", pts:490150 }, { rank:14, name:"肖国栋", pts:470900, cn:1 },
      { rank:15, name:"常冰玉", pts:445700, cn:1 }, { rank:16, name:"卡特", pts:390400 }
    ];
    const SNOOKER_CHINA = [
      { rank:17, name:"张安达", pts:375500 }, { rank:18, name:"周跃龙", pts:363700 },
      { rank:23, name:"丁俊晖", pts:330600 }, { rank:25, name:"斯佳辉", pts:306875 },
      { rank:26, name:"袁思俊", pts:302300 }, { rank:29, name:"雷佩凡", pts:265050 },
      { rank:31, name:"庞俊旭", pts:255750 }, { rank:41, name:"范争一", pts:167100 },
      { rank:48, name:"徐思", pts:154300 }, { rank:49, name:"贺国强", pts:147250 },
      { rank:53, name:"刘宏宇", pts:122950 }, { rank:57, name:"龙泽煌", pts:112825 },
      { rank:62, name:"江俊", pts:102100 }, { rank:66, name:"傅家俊", pts:95850 },
      { rank:68, name:"吕昊天", pts:95125 }, { rank:73, name:"高阳", pts:70850 },
      { rank:75, name:"姚朋成", pts:68300 }, { rank:79, name:"王信伯", pts:44150 },
      { rank:81, name:"蓝裕豪", pts:41800 }, { rank:83, name:"许医尘", pts:38475 },
      { rank:86, name:"赵翰洋", pts:32225 }, { rank:89, name:"刘文炜", pts:26100 },
      { rank:91, name:"巩晨智", pts:23850 }, { rank:94, name:"张家玮", pts:22850 },
      { rank:97, name:"黄佳浩", pts:20425 }, { rank:99, name:"罗泽涛", pts:19850 },
      { rank:113, name:"邓壕辉", pts:10325 }, { rank:119, name:"吴安仪", pts:7000, ev:"女子" },
      { rank:121, name:"刘杨", pts:6000 }, { rank:124, name:"白雨露", pts:3000, ev:"女子" }
    ];
    const SNOOKER_EVENTS_2026 = [
      { event:"大师赛", month:"1月", champ:"凯伦·威尔逊", score:"10-6", runner:"希金斯", inv:1 },
      { event:"德国大师赛", month:"2月", champ:"特鲁姆普", score:"10-4", runner:"墨菲" },
      { event:"世界大奖赛", month:"2月", champ:"赵心童", score:"10-6", runner:"张安达" },
      { event:"球员锦标赛", month:"2月", champ:"赵心童", score:"10-7", runner:"希金斯" },
      { event:"巡回锦标赛", month:"4月", champ:"赵心童", score:"10-3", runner:"特鲁姆普" },
      { event:"世锦赛", month:"4-5月", champ:"吴宜泽", score:"18-17", runner:"墨菲" },
      { event:"上海大师赛", month:"8月", champ:"特鲁姆普", score:"11-6", runner:"凯伦·威尔逊", inv:1 },
      { event:"武汉公开赛", month:"8月", champ:"常冰玉", score:"10-7", runner:"赵心童" },
      { event:"深圳公开赛", month:"10月", champ:"吴宜泽", score:"10-5", runner:"袁思俊" },
      { event:"英锦赛", month:"12月", champ:"特鲁姆普", score:"10-6", runner:"吴宜泽" }
    ];
    const SNOOKER_CN_PLAYERS = new Set(["吴宜泽","赵心童","肖国栋","常冰玉","张安达","周跃龙","丁俊晖","斯佳辉","袁思俊","雷佩凡","庞俊旭","范争一","徐思","贺国强","刘宏宇","龙泽煌","江俊","傅家俊","吕昊天","高阳","姚朋成","王信伯","蓝裕豪","许医尘","赵翰洋","刘文炜","巩晨智","张家玮","黄佳浩","罗泽涛","邓壕辉","吴安仪","刘杨","白雨露"]);
    // 英锦赛签表：R16 → QF → SF → F，每场 [上, 下, 上比分, 下比分]；r32 为 32 强赛果（胜者, 比分, 负者）
    const SNOOKER_UK_BRACKET = {
      r16: [
        ["常冰玉", "塞尔比", 6, 4], ["马克·威廉姆斯", "凯伦·威尔逊", 6, 4],
        ["奥沙利文", "尼尔·罗伯逊", 6, 3], ["特鲁姆普", "乔·奥康纳", 6, 2],
        ["墨菲", "霍金斯", 6, 2], ["吴宜泽", "丁俊晖", 6, 5],
        ["张安达", "赵心童", 6, 1], ["马克·艾伦", "希金斯", 6, 4]
      ],
      qf: [
        ["常冰玉", "马克·威廉姆斯", 6, 0], ["特鲁姆普", "奥沙利文", 6, 4],
        ["吴宜泽", "墨菲", 6, 2], ["张安达", "马克·艾伦", 6, 4]
      ],
      sf: [
        ["特鲁姆普", "常冰玉", 6, 4], ["吴宜泽", "张安达", 6, 4]
      ],
      f: ["特鲁姆普", "吴宜泽", 10, 6],
      champion: "特鲁姆普",
      r32: [
        ["塞尔比", "6-2", "塞尔特"], ["马克·威廉姆斯", "6-5", "马奎尔"],
        ["常冰玉", "6-5", "周跃龙"], ["凯伦·威尔逊", "6-3", "范争一"],
        ["奥沙利文", "6-4", "利索夫斯基"], ["尼尔·罗伯逊", "6-4", "海菲尔德"],
        ["乔·奥康纳", "6-5", "韦克林"], ["特鲁姆普", "6-3", "瓦菲"],
        ["丁俊晖", "6-5", "卡特"], ["吴宜泽", "6-5", "霍尔特"],
        ["霍金斯", "6-0", "汤姆·福德"], ["墨菲", "6-3", "塔猜亚"],
        ["赵心童", "6-3", "埃默里"], ["马克·艾伦", "6-3", "袁思俊"],
        ["希金斯", "6-4", "齐津斯"], ["张安达", "6-3", "肖国栋"]
      ]
    };
    const snPlayer = (name) => SNOOKER_CN_PLAYERS.has(name) ? `<span class="sn-cn">${name}<i class="sn-cn-tag">中</i></span>` : name;
    function renderSnooker() {
      const pts = (n) => n.toLocaleString("en-US");
      $("snooker-top16").innerHTML = `<table class="sn-table"><thead><tr><th>#</th><th>球员</th><th>积分 (£)</th></tr></thead><tbody>${SNOOKER_TOP16.map((r) => `<tr class="${r.rank === 1 ? "sn-rank-1" : ""}"><td>${r.rank}</td><td>${snPlayer(r.name)}</td><td class="sn-pts">${pts(r.pts)}</td></tr>`).join("")}</tbody></table>`;
      $("snooker-china").innerHTML = `<div class="sn-cn-grid">${SNOOKER_CHINA.map((r) => `<div class="sn-cn-item"><b>${r.rank}</b>${r.name}${r.ev ? `<i class="ev">${r.ev}</i>` : ""}<span>${pts(r.pts)}</span></div>`).join("")}</div>`;
      $("snooker-events").innerHTML = `<table class="sn-table"><thead><tr><th>赛事</th><th>冠军</th><th>决赛</th><th>亚军</th></tr></thead><tbody>${SNOOKER_EVENTS_2026.map((e) => `<tr><td>${e.event}${e.inv ? ` <i class="ev" style="background:#5b7a6e">邀请</i>` : ""}<small style="color:var(--muted)"> ${e.month}</small></td><td class="sn-cn-td">${snPlayer(e.champ)}</td><td class="sn-pts">${e.score}</td><td>${snPlayer(e.runner)}</td></tr>`).join("")}</tbody></table>`;
      const rowHTML = (name, s, win) => `<div class="sn-row ${win ? "win" : ""}">${snPlayer(name)}<span class="sn-score">${s}</span></div>`;
      const matchHTML = (m) => `<div class="sn-match">${rowHTML(m[0], m[2], m[2] > m[3])}${rowHTML(m[1], m[3], m[3] > m[2])}</div>`;
      const colHTML = (title, matches) => `<div class="sn-br-col"><div class="sn-round-label">${title}</div>${matches.map(matchHTML).join("")}</div>`;
      const f = SNOOKER_UK_BRACKET.f;
      $("snooker-bracket").innerHTML = colHTML("16 强", SNOOKER_UK_BRACKET.r16) + colHTML("1/4 决赛", SNOOKER_UK_BRACKET.qf) + colHTML("半决赛", SNOOKER_UK_BRACKET.sf) + `<div class="sn-br-col"><div class="sn-round-label">决赛</div>${matchHTML(f)}<div class="sn-champ-card"><div class="t">CHAMPION · 冠军</div><div class="n">${snPlayer(SNOOKER_UK_BRACKET.champion)}</div><div class="s">第 3 座英锦赛冠军 · 第 32 冠</div></div></div>`;
      $("snooker-r32").innerHTML = SNOOKER_UK_BRACKET.r32.map((m) => `<div class="sn-r32-item"><span class="win-name">${snPlayer(m[0])}</span><span class="sc">${m[1]}</span><span class="lose-name">${snPlayer(m[2])}</span></div>`).join("");
    }
