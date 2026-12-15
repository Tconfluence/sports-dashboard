    // ---------- 德甲乒乓球 / 杜塞尔多夫 / 樊振东 ----------
    const DUS_ID = "51a2bbfe-4158-447c-8515-53c830df44a8";
    const FAN_ID = "bc154694-5ffc-4d35-9619-ff68a8a66825";
    const TTBL_TEAM_NAMES = {
      "51a2bbfe-4158-447c-8515-53c830df44a8":"杜塞尔多夫","3146fcf3-b731-4639-9b3a-d24f010ad613":"萨尔布吕肯",
      "7b035960-6002-4e57-94e6-f73a057a3fe4":"云达不来梅","966eb2c4-9970-41a8-93e9-b235eb5b2a14":"奥克森豪森",
      "0f6444ae-5f99-4ab3-bd1d-22fd80721530":"米尔豪森","3df1bc6d-0f85-42a4-8438-624359e5e479":"巴特洪堡",
      "55803118-289f-416c-92cc-61c1b5cfcd3f":"多特蒙德","5f1971dd-48d5-4810-9fdf-d817005ec9b0":"富尔达-马伯采尔",
      "53d1dd63-865b-4d7e-aa62-49ea1c2d361b":"贝格诺伊施塔特","368d37d9-46a2-43a3-9d29-eb783e0de592":"格伦察乌",
      "a5251614-e7fb-4ef0-8645-8d6005d9c6e1":"巴特柯尼希斯霍芬","8eb9b359-8255-4e48-b543-ab5b243d6c51":"格伦韦特斯巴赫"
    };
    const ttblTeam = (id, fallback) => TTBL_TEAM_NAMES[id] || fallback || "—";
    const ttblWhen = (ts) => { if (!ts) return "待定"; const n = Number(ts); const date = n > 1e12 ? new Date(n) : new Date(n * 1000); return formatTime(date.toISOString(),true); };
    // 内置快照：数据来自 TTBL 官方 _next/data 结构化数据，核实于 2026-12-01。
    // 仅当所有公共代理实时请求都失败时作为降级显示，并在界面明确标注。
    const TTBL_SNAPSHOT = {
      verifiedAt: "2026-12-01",
      next: { home:"TTC RhönSprudel Fulda-Maberzell", away:"Borussia Düsseldorf", homeId:"5f1971dd-48d5-4810-9fdf-d817005ec9b0", awayId:DUS_ID, timeStamp:1797179400, venue:"Hubtex-Arena", gameday:10 },
      // 下一轮全部 6 场对阵（12 队），不再只显示杜塞尔多夫
      upcoming: [{"home":"8eb9b359-8255-4e48-b543-ab5b243d6c51","away":"3df1bc6d-0f85-42a4-8438-624359e5e479","homeId":"8eb9b359-8255-4e48-b543-ab5b243d6c51","awayId":"3df1bc6d-0f85-42a4-8438-624359e5e479","timeStamp":1797012000,"gameday":10,"venue":"ASC Arena"},{"home":"7b035960-6002-4e57-94e6-f73a057a3fe4","away":"a5251614-e7fb-4ef0-8645-8d6005d9c6e1","homeId":"7b035960-6002-4e57-94e6-f73a057a3fe4","awayId":"a5251614-e7fb-4ef0-8645-8d6005d9c6e1","timeStamp":1797170400,"gameday":10,"venue":"Klaus-Dieter-Fischer-Halle"},{"home":"5f1971dd-48d5-4810-9fdf-d817005ec9b0","away":"51a2bbfe-4158-447c-8515-53c830df44a8","homeId":"5f1971dd-48d5-4810-9fdf-d817005ec9b0","awayId":"51a2bbfe-4158-447c-8515-53c830df44a8","timeStamp":1797179400,"gameday":10,"venue":"Hubtex-Arena"},{"home":"55803118-289f-416c-92cc-61c1b5cfcd3f","away":"368d37d9-46a2-43a3-9d29-eb783e0de592","homeId":"55803118-289f-416c-92cc-61c1b5cfcd3f","awayId":"368d37d9-46a2-43a3-9d29-eb783e0de592","timeStamp":1797271200,"gameday":10,"venue":"Brügmann Sporthalle"},{"home":"966eb2c4-9970-41a8-93e9-b235eb5b2a14","away":"0f6444ae-5f99-4ab3-bd1d-22fd80721530","homeId":"966eb2c4-9970-41a8-93e9-b235eb5b2a14","awayId":"0f6444ae-5f99-4ab3-bd1d-22fd80721530","timeStamp":1797357600,"gameday":10,"venue":"Dr.-Hans-Liebherr-Sporthalle"},{"home":"53d1dd63-865b-4d7e-aa62-49ea1c2d361b","away":"3146fcf3-b731-4639-9b3a-d24f010ad613","homeId":"53d1dd63-865b-4d7e-aa62-49ea1c2d361b","awayId":"3146fcf3-b731-4639-9b3a-d24f010ad613","timeStamp":1797445800,"gameday":10,"venue":"Burstenhalle"}],
      last: {
        home:"1. FC Saarbrücken-TT", away:"Borussia Düsseldorf", homeId:"3146fcf3-b731-4639-9b3a-d24f010ad613", awayId:DUS_ID, timeStamp:1795357800, venue:"SWT Arena Trier",
        homeGames:1, awayGames:3, homeSets:7, awaySets:10, homeBalls:159, awayBalls:164,
        games: [
          { index:1, homePlayer:"Patrick Franziska", awayPlayer:"Anton Källberg", homeSets:2, awaySets:3, sets:[[10,12],[11,6],[11,9],[7,11],[7,11]] },
          { index:2, homePlayer:"Eduard Ionescu", awayPlayer:"Zhendong Fan", homeSets:3, awaySets:1, sets:[[11,9],[11,8],[8,11],[11,8]] },
          { index:3, homePlayer:"Alvaro Robles", awayPlayer:"Kanak Jha", homeSets:2, awaySets:3, sets:[[11,8],[11,2],[9,11],[7,11],[8,11]] },
          { index:4, homePlayer:"Patrick Franziska", awayPlayer:"Zhendong Fan", homeSets:0, awaySets:3, sets:[[12,14],[7,11],[7,11]] },
          { index:5, homePlayer:"双打", awayPlayer:"未进行", inactive:true, sets:[] }
        ]
      }
    };

    // ---------- TTBL 联赛积分榜 / 个人胜率榜 ----------
    const TTBL_PLAYER_CN = {
      "Zhendong Fan":"樊振东","Yongyin Li":"李永胤","Liang Yanning":"梁俨宁","Tao-Yu Chang":"陶育畅",
      "Dang Qiu":"邱党","Dimitrij Ovtcharov":"迪米特里·奥恰洛夫","Patrick Franziska":"帕特里克·弗朗西斯卡",
      "Hugo Calderano":"雨果·卡尔德拉诺","Liam Pitchford":"利亚姆·皮奇福德","Anton Källberg":"安东·卡尔伯格",
      "Kanak Jha":"卡纳克·贾哈","Benedikt Duda":"贝内迪克特·杜达","Marcos Freitas":"马科斯·弗雷塔斯",
      "Ruwen Filus":"鲁文·菲鲁斯","Shunsuke Togami":"户上隼辅","Cheng-Ting Liao":"廖振廷","Yi-Hsin Feng":"冯翊新",
      "Csaba Andras":"乔鲍·安德拉什","Filip Zeljko":"菲利普·热利科","Alvaro Robles":"阿尔瓦罗·罗夫莱斯",
      "Wim Verdonschot":"维姆·费尔东斯霍特","Ovidiu Ionescu":"奥维迪乌·约内斯库","Irvin Bertrand":"埃尔万·贝特朗",
      "Mattias Karlsson":"马蒂亚斯·卡尔松","Kristian Karlsson":"克里斯蒂安·卡尔松","Eduard Ionescu":"爱德华·约内斯库",
      "Xiang Peng":"向鹏","Peng Xiang":"向鹏","Youzheng Huang":"黄友政","Huang Youzheng":"黄友政",
      "Bo Fang":"方博","Fang Bo":"方博"
    };
    const TTBL_CN_NAMES = new Set(["Zhendong Fan","Yongyin Li","Liang Yanning","Tao-Yu Chang","Xiang Peng","Peng Xiang","Youzheng Huang","Huang Youzheng","Bo Fang","Fang Bo"]);
    // 2026-11-27 / 11-30 官宣：三位中国球员将于本赛季下半程登场，当前官方胜率榜尚无他们的数据。
    const TTBL_NEW_SIGNINGS = [
      { name:"向鹏", teamId:"a5251614-e7fb-4ef0-8645-8d6005d9c6e1", date:"11-30", note:"下半程加盟 · 暂无单盘数据" },
      { name:"黄友政", teamId:"a5251614-e7fb-4ef0-8645-8d6005d9c6e1", date:"11-30", note:"下半程加盟 · 暂无单盘数据" },
      { name:"方博", teamId:"5f1971dd-48d5-4810-9fdf-d817005ec9b0", date:"11-27", note:"下半程加盟 · 前国手，代表哈萨克斯坦参赛 · 暂无单盘数据" }
    ];
    const ttblPlayerCN = (raw) => { const n = String(raw || "").replace(/\s+/g," ").trim(); return TTBL_PLAYER_CN[n] || TTBL_PLAYER_CN[String(raw||"").trim()] || n || "—"; };
    const ttblIsCN = (p) => String(p?.c || p?.nationality || "").toUpperCase() === "CHN" || TTBL_CN_NAMES.has(String(p?.n || p?.name || "").replace(/\s+/g," ").trim());
    const ttblRate = (w, l) => (w + l) > 0 ? `${Math.round((w / (w + l)) * 100)}%` : "—";
    const ttblNormalizePlayer = (p) => ({
      name: ttblPlayerCN(p.n || p.name), raw: String(p.n || p.name || "").replace(/\s+/g," ").trim(),
      teamId: p.t || p.leagueTeamId, w: Number(p.w ?? p.gameWins ?? 0), l: Number(p.l ?? p.gameLosses ?? 0),
      cn: ttblIsCN(p)
    });
    function ttblCNTeams(players) {
      const map = new Map();
      const add = (teamId, name) => {
        if (!teamId) return;
        if (!map.has(teamId)) map.set(teamId, []);
        if (!map.get(teamId).includes(name)) map.get(teamId).push(name);
      };
      (players || []).forEach((raw) => {
        const p = raw.cn == null ? ttblNormalizePlayer(raw) : raw;
        if (!p.cn) return;
        add(p.teamId || raw.t || raw.leagueTeamId, p.name);
      });
      // 官宣下半程加盟的新援：即使官方榜单尚无其单盘数据，所属球队也要高亮。
      TTBL_NEW_SIGNINGS.forEach((p) => add(p.teamId, p.name));
      return map;
    }
    function renderTTBLRankings(data, snapshotMode) {
      const teams = data?.teams || [], players = (data?.players || []).map(ttblNormalizePlayer);
      const cnTeams = ttblCNTeams(players);
      const roundLabel = data?.gameday ? `第 ${data.gameday} 轮后 · ${snapshotMode ? `快照 · ${snapshotAgeLabel(data.verifiedAt)}` : "TTBL 官方数据"}` : "TTBL 官方数据";
      $("ttbl-rank-label").textContent = roundLabel;
      if (!teams.length) { $("ttbl-table").innerHTML = emptyHTML("积分榜暂不可用。"); }
      else {
        const rows = [...teams].sort((a,b) => Number(a.rank) - Number(b.rank)).map((t) => {
          const cn = cnTeams.get(t.id) || [];
          const name = t.name || TTBL_TEAM_NAMES[t.id] || "—";
          const cls = `${cn.length ? " ttbl-cn-row" : ""}${t.id === DUS_ID ? " ttbl-dus-row" : ""}`;
          const teamName = ttblTeam(t.id,name);
            return `<tr class="${cls.trim()}" data-team="${esc(t.id)}"><td><span class="rank ${Number(t.rank) <= 4 ? "ucl" : Number(t.rank) >= 11 ? "drop" : ""}">${esc(t.rank)}</span></td><td class="favorite-cell">${favoriteToggleHTML(t.id,teamName)}</td><td class="team-name-column"><div class="team-cell"><span>${esc(teamName)}</span>${cn.length ? `<span class="ttbl-team-flag" title="${esc(cn.join(" / "))}">中国球员 · ${esc(cn.join(" / "))}</span>` : ""}</div></td><td>${esc(t.matchCount)}</td><td>${esc(t.matchWins)}</td><td>${esc(t.matchLosses)}</td><td>${esc(t.gameWins)}:${esc(t.gameLosses)}</td><td class="points">${esc(t.plusPoints)}</td></tr>`;
        }).join("");
          $("ttbl-table").innerHTML = `<div class="table-wrap league-table"><table><thead><tr><th>#</th><th class="favorite-cell" title="点击星标关注球队">☆ 关注</th><th class="team-name-column">球队</th><th>场</th><th>胜</th><th>负</th><th>局</th><th>分</th></tr></thead><tbody>${rows}</tbody></table></div><p class="auto-note">绿色底纹为阵中有中国球员（含下半程新援）的球队；杜塞尔多夫带绿框。积分规则：胜 2 分 / 负 0 分。</p>`;
      }
      const ranked = players.filter((p) => p.w + p.l >= 3).sort((a,b) => (b.w/(b.w+b.l)) - (a.w/(a.w+a.l)) || (b.w+b.l) - (a.w+a.l) || a.name.localeCompare(b.name)).slice(0,10);
      const rows = ranked.map((p, i) => `<tr class="${p.cn ? "china-row" : ""}"><td><span class="rank ${i < 3 ? "ucl" : ""}">${i + 1}</span></td><td><div class="team-cell"><span class="${p.cn ? "ttbl-player-cn" : ""}" title="${esc(p.raw)}">${esc(p.name)}</span>${p.cn ? '<span class="ttbl-team-flag">中国</span>' : ""}</div></td><td>${esc(ttblTeam(p.teamId))}</td><td>${p.w}</td><td>${p.l}</td><td class="points">${esc(ttblRate(p.w,p.l))}</td></tr>`).join("");
      const cnList = players.filter((p) => p.cn).sort((a,b) => (b.w/(b.w+b.l||1)) - (a.w/(a.w+a.l||1))).map((p) => ({ name:p.name, team:ttblTeam(p.teamId), detail:`${p.w} 胜 ${p.l} 负 · 胜率 ${esc(ttblRate(p.w,p.l))}`, pending:false }));
      const liveNames = new Set(cnList.map((p) => p.name));
      TTBL_NEW_SIGNINGS.filter((p) => !liveNames.has(p.name)).forEach((p) => cnList.push({ name:p.name, team:ttblTeam(p.teamId), detail:`官宣 ${p.date} · ${p.note}`, pending:true }));
      const cnStrip = cnList.map((p) => `<div class="ttbl-cn-chip"><b>${esc(p.name)}</b><span>${esc(p.team)} · ${p.detail}</span></div>`).join("");
      $("ttbl-players").innerHTML = (rows ? `<div class="table-wrap league-table"><table><thead><tr><th>#</th><th>球员</th><th>球队</th><th>胜</th><th>负</th><th>胜率</th></tr></thead><tbody>${rows}</tbody></table></div>` : emptyHTML("球员单盘数据尚未公布。")) + (cnStrip ? `<div class="ttbl-cn-strip"><div class="rel-title">中国球员<span>本赛季单盘战绩 / 新援官宣</span></div>${cnStrip}</div>` : "");
      applyFavoritesFilter();
    }
    const TTBL_RANK_SNAPSHOT = { verifiedAt:"2026-12-01", gameday:9, teams:[{"id":"51a2bbfe-4158-447c-8515-53c830df44a8","rank":1,"plusPoints":18,"minusPoints":0,"matchCount":9,"matchWins":9,"matchLosses":0,"gameWins":27,"gameLosses":6},{"id":"3146fcf3-b731-4639-9b3a-d24f010ad613","rank":2,"plusPoints":12,"minusPoints":6,"matchCount":9,"matchWins":6,"matchLosses":3,"gameWins":20,"gameLosses":14},{"id":"7b035960-6002-4e57-94e6-f73a057a3fe4","rank":3,"plusPoints":12,"minusPoints":6,"matchCount":9,"matchWins":6,"matchLosses":3,"gameWins":21,"gameLosses":16},{"id":"966eb2c4-9970-41a8-93e9-b235eb5b2a14","rank":4,"plusPoints":12,"minusPoints":6,"matchCount":9,"matchWins":6,"matchLosses":3,"gameWins":19,"gameLosses":15},{"id":"0f6444ae-5f99-4ab3-bd1d-22fd80721530","rank":5,"plusPoints":10,"minusPoints":8,"matchCount":9,"matchWins":5,"matchLosses":4,"gameWins":19,"gameLosses":19},{"id":"3df1bc6d-0f85-42a4-8438-624359e5e479","rank":6,"plusPoints":10,"minusPoints":8,"matchCount":9,"matchWins":5,"matchLosses":4,"gameWins":19,"gameLosses":20},{"id":"55803118-289f-416c-92cc-61c1b5cfcd3f","rank":7,"plusPoints":8,"minusPoints":10,"matchCount":9,"matchWins":4,"matchLosses":5,"gameWins":17,"gameLosses":18},{"id":"5f1971dd-48d5-4810-9fdf-d817005ec9b0","rank":8,"plusPoints":6,"minusPoints":12,"matchCount":9,"matchWins":3,"matchLosses":6,"gameWins":19,"gameLosses":20},{"id":"53d1dd63-865b-4d7e-aa62-49ea1c2d361b","rank":9,"plusPoints":6,"minusPoints":12,"matchCount":9,"matchWins":3,"matchLosses":6,"gameWins":19,"gameLosses":22},{"id":"368d37d9-46a2-43a3-9d29-eb783e0de592","rank":10,"plusPoints":6,"minusPoints":12,"matchCount":9,"matchWins":3,"matchLosses":6,"gameWins":16,"gameLosses":24},{"id":"a5251614-e7fb-4ef0-8645-8d6005d9c6e1","rank":11,"plusPoints":4,"minusPoints":14,"matchCount":9,"matchWins":2,"matchLosses":7,"gameWins":15,"gameLosses":24},{"id":"8eb9b359-8255-4e48-b543-ab5b243d6c51","rank":12,"plusPoints":4,"minusPoints":14,"matchCount":9,"matchWins":2,"matchLosses":7,"gameWins":12,"gameLosses":25}], players:[{"n":"Csaba Andras","c":"HUN","t":"3df1bc6d-0f85-42a4-8438-624359e5e479","w":12,"l":4,"r":1},{"n":"Zhendong Fan","c":"CHN","t":"51a2bbfe-4158-447c-8515-53c830df44a8","w":9,"l":1,"r":2},{"n":"Dimitrij Ovtcharov","c":"DEU","t":"5f1971dd-48d5-4810-9fdf-d817005ec9b0","w":8,"l":3,"r":3},{"n":"Wim Verdonschot","c":"DEU","t":"55803118-289f-416c-92cc-61c1b5cfcd3f","w":8,"l":3,"r":4},{"n":"Liam Pitchford","c":"GBR","t":"368d37d9-46a2-43a3-9d29-eb783e0de592","w":6,"l":1,"r":5},{"n":"Hugo Calderano","c":"PRT","t":"3146fcf3-b731-4639-9b3a-d24f010ad613","w":5,"l":0,"r":6},{"n":"Kanak Jha","c":"DEU","t":"51a2bbfe-4158-447c-8515-53c830df44a8","w":6,"l":2,"r":7},{"n":"Filip Zeljko","c":"HRV","t":"a5251614-e7fb-4ef0-8645-8d6005d9c6e1","w":6,"l":2,"r":8},{"n":"Dang Qiu","c":"DEU","t":"51a2bbfe-4158-447c-8515-53c830df44a8","w":4,"l":0,"r":9},{"n":"Patrick Franziska","c":"DEU","t":"3146fcf3-b731-4639-9b3a-d24f010ad613","w":6,"l":3,"r":10},{"n":"Ovidiu Ionescu","c":"ROU","t":"0f6444ae-5f99-4ab3-bd1d-22fd80721530","w":6,"l":3,"r":11},{"n":"Irvin Bertrand","c":"FRA","t":"7b035960-6002-4e57-94e6-f73a057a3fe4","w":6,"l":3,"r":12},{"n":"Alvaro Robles","c":"ESP","t":"3146fcf3-b731-4639-9b3a-d24f010ad613","w":5,"l":2,"r":13},{"n":"Anton Källberg","c":"SWE","t":"51a2bbfe-4158-447c-8515-53c830df44a8","w":5,"l":2,"r":14},{"n":"Shunsuke Togami","c":"JPN","t":"966eb2c4-9970-41a8-93e9-b235eb5b2a14","w":4,"l":2,"r":15},{"n":"Ruwen Filus","c":"DEU","t":"5f1971dd-48d5-4810-9fdf-d817005ec9b0","w":4,"l":2,"r":16},{"n":"Benedikt Duda","c":"DEU","t":"53d1dd63-865b-4d7e-aa62-49ea1c2d361b","w":9,"l":8,"r":17},{"n":"Kirill Gerassimenko","c":"KAZ","t":"7b035960-6002-4e57-94e6-f73a057a3fe4","w":7,"l":6,"r":18},{"n":"Iulian Chirita","c":"ROU","t":"966eb2c4-9970-41a8-93e9-b235eb5b2a14","w":6,"l":5,"r":19},{"n":"Yi-Hsin Feng","c":"TWN","t":"368d37d9-46a2-43a3-9d29-eb783e0de592","w":5,"l":4,"r":20},{"n":"Mattias Karlsson","c":"SWE","t":"7b035960-6002-4e57-94e6-f73a057a3fe4","w":5,"l":4,"r":21},{"n":"Eduard Ionescu","c":"ROU","t":"3146fcf3-b731-4639-9b3a-d24f010ad613","w":4,"l":3,"r":22},{"n":"Kristian Karlsson","c":"SWE","t":"55803118-289f-416c-92cc-61c1b5cfcd3f","w":3,"l":2,"r":23},{"n":"Yongyin Li","c":"CHN","t":"51a2bbfe-4158-447c-8515-53c830df44a8","w":2,"l":1,"r":24},{"n":"Darius Movileanu","c":"ROU","t":"966eb2c4-9970-41a8-93e9-b235eb5b2a14","w":2,"l":1,"r":25},{"n":"Bastian Steger","c":"DEU","t":"a5251614-e7fb-4ef0-8645-8d6005d9c6e1","w":5,"l":5,"r":26},{"n":"Romain Ruiz","c":"FRA","t":"53d1dd63-865b-4d7e-aa62-49ea1c2d361b","w":4,"l":4,"r":27},{"n":"Cedric Meissner","c":"DEU","t":"53d1dd63-865b-4d7e-aa62-49ea1c2d361b","w":3,"l":3,"r":28},{"n":"Daniel Berzosa","c":"ESP","t":"966eb2c4-9970-41a8-93e9-b235eb5b2a14","w":2,"l":2,"r":29},{"n":"Anders Lind","c":"DNK","t":"55803118-289f-416c-92cc-61c1b5cfcd3f","w":1,"l":1,"r":30},{"n":"Adam Szudi","c":"HUN","t":"55803118-289f-416c-92cc-61c1b5cfcd3f","w":1,"l":1,"r":31},{"n":"Liang Yanning","c":"CHN","t":"368d37d9-46a2-43a3-9d29-eb783e0de592","w":0,"l":0,"r":38},{"n":"Tao-Yu Chang","c":"CHN","t":"8eb9b359-8255-4e48-b543-ab5b243d6c51","w":0,"l":0,"r":39},{"n":"Tom Jarvis","c":"GBR","t":"8eb9b359-8255-4e48-b543-ab5b243d6c51","w":5,"l":6,"r":43},{"n":"Kay Stumper","c":"DEU","t":"0f6444ae-5f99-4ab3-bd1d-22fd80721530","w":4,"l":5,"r":44},{"n":"Tiago Abiodun","c":"PRT","t":"966eb2c4-9970-41a8-93e9-b235eb5b2a14","w":3,"l":4,"r":45},{"n":"Marcos Freitas","c":"PRT","t":"0f6444ae-5f99-4ab3-bd1d-22fd80721530","w":3,"l":4,"r":46},{"n":"Jonathan Groth","c":"DNK","t":"5f1971dd-48d5-4810-9fdf-d817005ec9b0","w":3,"l":4,"r":47},{"n":"Steffen Mengel","c":"DEU","t":"0f6444ae-5f99-4ab3-bd1d-22fd80721530","w":3,"l":4,"r":48},{"n":"Adrien Rassenfosse","c":"BEL","t":"53d1dd63-865b-4d7e-aa62-49ea1c2d361b","w":2,"l":3,"r":49},{"n":"Finn Luu","c":"AUS","t":"3df1bc6d-0f85-42a4-8438-624359e5e479","w":1,"l":2,"r":50},{"n":"Florian Bluhm","c":"DEU","t":"8eb9b359-8255-4e48-b543-ab5b243d6c51","w":1,"l":2,"r":51},{"n":"Juan Perez","c":"ESP","t":"3df1bc6d-0f85-42a4-8438-624359e5e479","w":3,"l":5,"r":58},{"n":"Fanbo Meng","c":"DEU","t":"5f1971dd-48d5-4810-9fdf-d817005ec9b0","w":3,"l":5,"r":59},{"n":"Tobias Hippler","c":"DEU","t":"8eb9b359-8255-4e48-b543-ab5b243d6c51","w":1,"l":3,"r":60},{"n":"Danilo Faso","c":"FRA","t":"3146fcf3-b731-4639-9b3a-d24f010ad613","w":0,"l":2,"r":61},{"n":"Benno Oehme","c":"DEU","t":"3df1bc6d-0f85-42a4-8438-624359e5e479","w":0,"l":2,"r":62},{"n":"Cedric Nuytinck","c":"BEL","t":"55803118-289f-416c-92cc-61c1b5cfcd3f","w":0,"l":2,"r":63},{"n":"Marcelo Aguirre","c":"ITA","t":"7b035960-6002-4e57-94e6-f73a057a3fe4","w":0,"l":2,"r":64},{"n":"Tiago Apolonia","c":"PRT","t":"8eb9b359-8255-4e48-b543-ab5b243d6c51","w":1,"l":4,"r":65},{"n":"Daniel Habesohn","c":"AUT","t":"a5251614-e7fb-4ef0-8645-8d6005d9c6e1","w":1,"l":4,"r":66},{"n":"Cheng-Ting Liao","c":"TWN","t":"a5251614-e7fb-4ef0-8645-8d6005d9c6e1","w":0,"l":3,"r":67},{"n":"Albert Vilardell","c":"ESP","t":"3146fcf3-b731-4639-9b3a-d24f010ad613","w":0,"l":3,"r":68},{"n":"Joao Geraldo","c":"PRT","t":"55803118-289f-416c-92cc-61c1b5cfcd3f","w":3,"l":7,"r":69},{"n":"Ricardo Walther","c":"DEU","t":"8eb9b359-8255-4e48-b543-ab5b243d6c51","w":2,"l":6,"r":70},{"n":"Martin Allegro","c":"BEL","t":"368d37d9-46a2-43a3-9d29-eb783e0de592","w":1,"l":5,"r":71},{"n":"Andre Bertelsmeier","c":"DEU","t":"a5251614-e7fb-4ef0-8645-8d6005d9c6e1","w":2,"l":7,"r":72},{"n":"Maciej Kubik","c":"POL","t":"368d37d9-46a2-43a3-9d29-eb783e0de592","w":1,"l":6,"r":73},{"n":"Samuel Walker","c":"GBR","t":"368d37d9-46a2-43a3-9d29-eb783e0de592","w":0,"l":6,"r":74},{"n":"Ivor Ban","c":"HRV","t":"3df1bc6d-0f85-42a4-8438-624359e5e479","w":0,"l":6,"r":75}] };

    // 读取 TTBL 官方积分榜 + 球员单盘排名（根路径会 307 到当前赛季 / 轮次）。
    async function loadTTBLRankings(buildId = ttblBuildIdCache.id) {
      const target = `${TTBL}/_next/data/${buildId}/bundesliga/ranking/all/single.json`;
      const data = await fetchTTBLJson(target, true);
      const pp = data.pageProps || data.props?.pageProps || {};
      const teams = (pp.teams || []).map((t) => ({
        id:t.id, name:(t.seasonTeam || {}).name || t.name || "", rank:t.rank,
        plusPoints:t.plusPoints, minusPoints:t.minusPoints, matchCount:t.matchCount,
        matchWins:t.matchWins, matchLosses:t.matchLosses, gameWins:t.gameWins, gameLosses:t.gameLosses
      }));
      const players = (pp.players || []).map((x) => {
        const sp = x.seasonPlayer || {};
        return { n:String(`${sp.firstName || ""} ${sp.lastName || ""}`.replace(/\s+/g," ").trim()), c:sp.nationality,
          t:x.leagueTeamId, w:x.gameWins, l:x.gameLosses, r:x.rank };
      });
      if (!teams.length || !players.length) throw new Error("TTBL 排名数据为空");
      return { teams, players, gameday:pp.selectedGameday || null, verifiedAt:null };
    }
    function isFan(nameOrId) { return /Zhendong Fan|樊振东/i.test(String(nameOrId || "")) || String(nameOrId) === FAN_ID; }
    function renderTTBL(data, snapshotMode) {
      const next = data.next, upcoming = data.upcoming || [], last = data.last;
      const roundNo = upcoming[0]?.gameday || next?.gameday || "—";
      $("ttbl-upcoming-label").textContent = `第 ${roundNo} 轮 · 全部 ${upcoming.length || 0} 场`;
      if (!next) {
        $("ttbl-next").innerHTML = emptyHTML("杜塞尔多夫下一场联赛赛程尚未公布，官方发布后刷新即可填入。");
      } else {
        const homeCN = ttblTeam(next.homeId, next.home), awayCN = ttblTeam(next.awayId, next.away);
        const dusIsAway = next.awayId ? next.awayId === DUS_ID : /Düsseldorf/i.test(next.away);
        const matchTeams = [next.homeId,next.awayId].filter(Boolean).join(",");
        const startMs = Number(next.timeStamp) * (Number(next.timeStamp) > 1e12 ? 1 : 1000);
        $("ttbl-next").innerHTML = `<div class="ttbl-next-card" data-match-teams="${esc(matchTeams)}" data-start-ms="${Number.isFinite(startMs) ? startMs : ""}"><div class="tn-label">NEXT BUNDESLIGA MATCH · 第 ${next.gameday || "—"} 轮</div><div class="tn-vs">${esc(homeCN)}<span>vs</span>${esc(awayCN)}</div><div class="tn-time">${esc(ttblWhen(next.timeStamp))}</div><div class="tn-meta">${dusIsAway ? "客场作战" : "主场作战"} · ${esc(next.venue || "场地待确认")}（北京时间）</div></div>${snapshotMode ? `<p class="snapshot-note">当前显示快照：${esc(snapshotAgeLabel(data.verifiedAt))}。实时数据通过公共代理读取；代理不可用时会保留此快照。</p>` : ""}`;
      }
      $("ttbl-upcoming").innerHTML = upcoming.length ? upcoming.map((m) => {
        const dus = m.homeId === DUS_ID || m.awayId === DUS_ID;
        const startMs = Number(m.timeStamp) * (Number(m.timeStamp) > 1e12 ? 1 : 1000);
        return `<div class="ttbl-upcoming-row${dus ? " dus-highlight" : ""}" data-match-teams="${esc([m.homeId,m.awayId].filter(Boolean).join(","))}" data-start-ms="${Number.isFinite(startMs) ? startMs : ""}"><span>${esc(ttblTeam(m.homeId,m.home))}<span class="uvs">vs</span>${esc(ttblTeam(m.awayId,m.away))}</span><span>${esc(ttblWhen(m.timeStamp))}</span></div>`;
      }).join("") : emptyHTML("下一轮对阵尚未公布。");
      applyFavoritesFilter();
      $("ttbl-next-label").textContent = "Borussia Düsseldorf";
      if (!last) { $("ttbl-last").innerHTML = emptyHTML("暂无上一场比赛数据。"); return; }
      const lHome = ttblTeam(last.homeId,last.home), lAway = ttblTeam(last.awayId,last.away);
      const isDusHome = last.homeId ? last.homeId === DUS_ID : /Düsseldorf/i.test(last.home || "");
      const isDusAway = last.awayId ? last.awayId === DUS_ID : /Düsseldorf/i.test(last.away || "");
      const fanTeam = isDusHome ? lHome : isDusAway ? lAway : "球队未识别";
      const head = `<div class="ttbl-match-head"><div class="tmh-score"><span>${esc(lHome)}</span><b>${last.homeGames} : ${last.awayGames}</b><span>${esc(lAway)}</span></div><div class="tmh-meta">${esc(ttblWhen(last.timeStamp))} · ${esc(last.venue || "场地待确认")}　|　总局分 ${last.homeSets}:${last.awaySets}　总小分 ${last.homeBalls}:${last.awayBalls}　|　樊振东效力 ${esc(fanTeam)}</div></div>`;
      let fanWins = 0, fanLosses = 0;
      const games = (last.games || []).map((g) => {
        const fanHome = isFan(g.homePlayer), fanAway = isFan(g.awayPlayer), fan = fanHome || fanAway;
        if (g.inactive) return `<div class="game-detail inactive"><div class="gd-head"><span class="gd-index">第 ${g.index} 盘</span><span class="gd-result" style="color:var(--muted);font-size:11px">双打未进行</span></div><div class="gd-players" style="color:var(--muted)">${esc(g.homePlayer)}<span class="v">vs</span>${esc(g.awayPlayer)}</div></div>`;
        const hName = fanHome ? `<span class="fan-name">樊振东</span>` : esc(g.homePlayer);
        const aName = fanAway ? `<span class="fan-name">樊振东</span>` : esc(g.awayPlayer);
        // 樊振东出场时，比分与每局小分统一换算为「樊振东 : 对手」视角
        const fanSets = fanHome ? g.homeSets : g.awaySets;
        const oppSets = fanHome ? g.awaySets : g.homeSets;
        if (fan) { if (fanSets > oppSets) fanWins++; else fanLosses++; }
        const resultText = fan
          ? `${fanSets} : ${oppSets} <span class="sn-result-tag ${fanSets > oppSets ? "win" : "lose"}">${fanSets > oppSets ? "胜" : "负"}</span>`
          : `${g.homeSets} : ${g.awaySets}`;
        const chips = (g.sets || []).map((s,i) => {
          const fs = fanHome ? s[0] : s[1], os = fanHome ? s[1] : s[0];
          const won = fan ? fs > os : false;
          const shown = fan ? `${fs}:${os}` : `${s[0]}:${s[1]}`;
          return `<span class="set-chip ${fan ? (won ? "win" : "lose") : ""}"><span class="lbl">第${i+1}局</span>${esc(shown)}</span>`;
        }).join("");
        return `<div class="game-detail ${fan ? "fan" : ""}"><div class="gd-head"><span class="gd-index">第 ${g.index} 盘${fan ? '<span class="fan-tag">樊振东</span>' : ""}</span><span class="gd-result">${resultText}</span></div><div class="gd-players">${hName}<span class="v">vs</span>${aName}</div>${fan ? '<div class="gd-players" style="color:var(--muted);font-size:10px;margin-top:4px">比分为樊振东 : 对手视角</div>' : ""}<div class="set-list">${chips}</div></div>`;
      }).join("");
      const summary = (fanWins + fanLosses) ? `<div class="ttbl-match-head" style="margin-bottom:12px;background:#eef7f1;border-color:#b6d8c5"><div class="tmh-score" style="font-size:12px"><span>樊振东本场出场 ${fanWins + fanLosses} 盘</span><b style="font-size:15px;color:var(--green)">${fanWins} 胜 ${fanLosses} 负</b></div></div>` : "";
      $("ttbl-last").innerHTML = head + summary + games;
      $("ttbl-last-label").textContent = `樊振东 ${fanWins} 胜 ${fanLosses} 负 · 逐局小分`;
    }
    // 实时解析 TTBL _next/data JSON：并行探测赛程轮次 + 上一场逐盘详情。
    // 全部请求走公共代理，超时短、失败即跳过，整体控制在数秒内。
    async function loadTTBLLive() {
      const {year,month} = beijingYearMonth();
      const seasonStart = month >= 8 ? year : year - 1;
      const season = `${seasonStart}-${seasonStart + 1}`;
      const buildId = await getTTBLBuildId();
      const nd = (path) => `${TTBL}/_next/data/${buildId}/${path}.json`;
      let ranks = null;
      try { ranks = await loadTTBLRankings(buildId); } catch { /* 赛程仍可独立尝试 */ }
      const seasonStartUTC = Date.UTC(seasonStart,7,1);
      const approxRound = Math.max(1,Math.min(22,Math.floor((Date.now() - seasonStartUTC) / (12 * 86400000)) + 1));
      const centerRound = Number(ranks?.gameday) || approxRound;
      const gds = Array.from({length:6},(_,i) => centerRound - 2 + i).filter((n) => n >= 1 && n <= 22);
      const settled = await Promise.allSettled(gds.map((gd) => fetchTTBLJson(nd(`bundesliga/gameschedule/${season}/${gd}/all`), true)));
      let next = null; let lastMatchId = null, lastGameday = null;
      const teamNames = {};
      const roundMap = new Map();
      const cutoff = Date.now() - 3 * 3600 * 1000;
      settled.forEach((res, i) => {
        if (res.status !== "fulfilled") return;
        const pp = res.value.pageProps || res.value.props?.pageProps || {};
        (pp.tableTeams || pp.teams || []).forEach((t) => { if (t.id) teamNames[t.id] = t.seasonTeam?.name || t.name; });
        (pp.matches || []).forEach((m) => {
          const item = {
            home:m.homeTeamId, away:m.awayTeamId, homeId:m.homeTeamId, awayId:m.awayTeamId,
            homeName:teamNames[m.homeTeamId] || m.homeTeam?.name, awayName:teamNames[m.awayTeamId] || m.awayTeam?.name,
            timeStamp:m.timeStamp, gameday:gds[i], matchState:m.matchState, venue:m.venue?.name || ""
          };
          item.home = item.homeName || item.home; item.away = item.awayName || item.away;
          if (!roundMap.has(gds[i])) roundMap.set(gds[i], []);
          roundMap.get(gds[i]).push(item);
          if (m.homeTeamId !== DUS_ID && m.awayTeamId !== DUS_ID) return;
          if (/Finished|Completed/i.test(String(m.matchState))) {
            if (!lastMatchId || (m.timeStamp || 0) > (lastMatchId.timeStamp || 0)) { lastMatchId = { ...item, id:m.id }; lastGameday = gds[i]; }
          } else if (m.timeStamp && m.timeStamp * 1000 > cutoff) {
            if (!next || (m.timeStamp || 0) < (next.timeStamp || 0)) next = item;
          }
        });
      });
      // 最近的未来轮次即「下一轮」，返回该轮全部对阵（12 队 / 6 场），不再只取杜塞尔多夫
      const futureRounds = [...roundMap.entries()]
        .filter(([, ms]) => ms.some((m) => m.timeStamp && m.timeStamp * 1000 > cutoff))
        .sort((a,b) => a[0] - b[0]);
      const upcoming = futureRounds.length ? [...futureRounds[0][1]].sort((a,b) => (a.timeStamp||0) - (b.timeStamp||0)) : [];
      // 上一场逐盘明细
      let last = null;
      if (lastMatchId && lastMatchId.id && lastGameday) {
        try {
          const detail = await fetchTTBLJson(nd(`bundesliga/gameday/${season}/${lastGameday}/${lastMatchId.id}`), true);
          const sm = (detail.pageProps || detail.props?.pageProps || {}).selectedMatch;
          if (sm && sm.games) {
            last = {
              home:sm.homeTeam?.name || lastMatchId.home, away:sm.awayTeam?.name || lastMatchId.away,
              homeId:lastMatchId.homeId, awayId:lastMatchId.awayId,
              timeStamp:sm.timeStamp || lastMatchId.timeStamp, venue:lastMatchId.venue || "",
              homeGames:sm.homeGames, awayGames:sm.awayGames, homeSets:sm.homeSets, awaySets:sm.awaySets,
              homeBalls:sm.homeBalls, awayBalls:sm.awayBalls,
              games:sm.games.map((g) => {
                const inactive = g.gameState === "Inactive" || (!g.homePlayer && !g.awayPlayer);
                return {
                  index:g.index, inactive,
                  homePlayer:inactive ? "双打" : `${(g.homePlayer?.firstName||"").trim()} ${(g.homePlayer?.lastName||"").trim()}`.trim(),
                  awayPlayer:inactive ? "未进行" : `${(g.awayPlayer?.firstName||"").trim()} ${(g.awayPlayer?.lastName||"").trim()}`.trim(),
                  homeSets:g.homeSets, awaySets:g.awaySets,
                  sets:[1,2,3,4,5].map((j) => [g[`set${j}HomeScore`],g[`set${j}AwayScore`]]).filter((s) => s[0] != null || s[1] != null)
                };
              })
            };
          }
        } catch {}
      }
      if (!next && !last) throw new Error("TTBL 实时数据为空");
      return { next, upcoming, last, ranks, season, verifiedAt:null };
    }
    let ttblLivePending = false;
    async function refreshTTBLLive() {
      if (ttblLivePending) return;
      ttblLivePending = true;
      try {
        const live = await loadTTBLLive();
        const ranks = live.ranks;
        const fix = (m) => { if (m) { m.home = ttblTeam(m.homeId, /^[0-9a-f-]{36}$/i.test(m.home) ? m.homeName : m.home); m.away = ttblTeam(m.awayId, /^[0-9a-f-]{36}$/i.test(m.away) ? m.awayName : m.away); } };
        // 下一轮对阵优先用实时完整轮次；代理不完整时回退已核实快照，不再把不同轮次混排。
        const cutoff = Date.now() - 3 * 3600 * 1000;
        const snapshotUpcoming = TTBL_SNAPSHOT.upcoming.filter((m) => Number(m.timeStamp) * 1000 > cutoff);
        const mergedNext = live.next || (TTBL_SNAPSHOT.next.timeStamp * 1000 > cutoff ? TTBL_SNAPSHOT.next : null);
        const mergedUpcoming = (live.upcoming && live.upcoming.length) ? live.upcoming : snapshotUpcoming;
        const mergedLast = live.last || TTBL_SNAPSHOT.last;
        fix(mergedNext); fix(mergedLast);
        mergedUpcoming.forEach(fix);
        const snapshotMode = !live.next || !live.upcoming?.length || !live.last;
        renderTTBL({ next:mergedNext, upcoming:mergedUpcoming, last:mergedLast, verifiedAt:snapshotMode ? TTBL_SNAPSHOT.verifiedAt : null },snapshotMode);
        renderTTBLRankings(ranks || TTBL_RANK_SNAPSHOT,!ranks);
        const fallbackLabels = [!live.next || !live.upcoming?.length || !live.last ? "部分赛程/赛果使用快照" : "",!ranks ? "排名使用快照" : ""].filter(Boolean);
        setStatus("ttbl-status",fallbackLabels.length ? `TTBL · 实时赛程已读（公共代理），${fallbackLabels.join("；")}（${snapshotAgeLabel(TTBL_SNAPSHOT.verifiedAt)}）` : "TTBL · 官方数据已更新（公共代理）","ok");
      } catch {
        setStatus("ttbl-status",`TTBL · 快照（${snapshotAgeLabel(TTBL_SNAPSHOT.verifiedAt)}；实时源受限）`,"error");
      } finally { ttblLivePending = false; markLastChecked?.(); updateGlobalSummary?.(); }
    }
    function loadTTBL() {
      // 先用已核实快照即时填充，保证页面任何网络情况下都有完整内容；实时更新在后台进行，不阻塞整页刷新。
      // 焦点卡片里过期的下一场自动剔除；下一轮对阵保留快照完整轮次，待实时数据覆盖。
      const cutoff = Date.now() - 3 * 3600 * 1000;
      const freshNext = TTBL_SNAPSHOT.next && TTBL_SNAPSHOT.next.timeStamp * 1000 > cutoff ? TTBL_SNAPSHOT.next : null;
      const freshUpcoming = TTBL_SNAPSHOT.upcoming.filter((m) => Number(m.timeStamp) * 1000 > cutoff);
      renderTTBL({ ...TTBL_SNAPSHOT, next:freshNext, upcoming:freshUpcoming },true);
      renderTTBLRankings(TTBL_RANK_SNAPSHOT,true);
      setStatus("ttbl-status",`TTBL · 快照（${snapshotAgeLabel(TTBL_SNAPSHOT.verifiedAt)}）· 正在尝试实时更新`);
      refreshTTBLLive();
      return { snapshot:true, pending:true };
    }
