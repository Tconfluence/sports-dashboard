    // NBA 总冠军数按球队当前加盟的 franchise 统计，包含搬迁 / 更名之前的 NBA 冠军，不含 ABA 冠军；截至 2026 年总决赛。
    const NBA_CHAMPIONSHIP_COUNTS = {
      "Atlanta Hawks":1,"Boston Celtics":18,"Brooklyn Nets":0,"Charlotte Hornets":0,"Chicago Bulls":6,
      "Cleveland Cavaliers":1,"Dallas Mavericks":1,"Denver Nuggets":1,"Detroit Pistons":3,"Golden State Warriors":7,
      "Houston Rockets":2,"Indiana Pacers":0,"LA Clippers":0,"Los Angeles Lakers":17,"Memphis Grizzlies":0,
      "Miami Heat":3,"Milwaukee Bucks":2,"Minnesota Timberwolves":0,"New Orleans Pelicans":0,"New York Knicks":3,
      "Oklahoma City Thunder":2,"Orlando Magic":0,"Philadelphia 76ers":3,"Phoenix Suns":0,"Portland Trail Blazers":1,
      "Sacramento Kings":1,"San Antonio Spurs":5,"Toronto Raptors":1,"Utah Jazz":0,"Washington Wizards":1
    };
    // Emirates NBA Cup 获奖队（2023–2026）；0 次球队不显示徽标。
    const NBA_CUP_CHAMPIONSHIP_COUNTS = {
      "Boston Celtics":1,"Los Angeles Lakers":1,"Milwaukee Bucks":1,"New York Knicks":1
    };
    function nbaTable(data,conference) {
      const group = (data.children || []).find((item) => item.name === conference);
      const entries = [...(group?.standings?.entries || [])].sort((a,b) => numericStat(a,"playoffSeed") - numericStat(b,"playoffSeed"));
      if (!entries.length) return emptyHTML("当前分区排名尚未发布。");
      const rows = entries.map((entry) => {
        const seed = numericStat(entry,"playoffSeed"); const name = entry.team?.displayName; if (entry.team?.id) NBA_TEAM_INDEX[entry.team.id] = entry;
        const zone = seed <= 6 ? "playoff" : seed <= 10 ? "playin" : "";
        const teamId = String(entry.team?.id || "");
        const titles = NBA_CHAMPIONSHIP_COUNTS[name] ?? 0;
        const cupTitles = NBA_CUP_CHAMPIONSHIP_COUNTS[name] ?? 0;
        const titleBadges = `${titles > 0 ? `<span class="nba-title-count" title="NBA 总冠军 ${titles} 次（截至 2026 年总决赛）">${titles}冠</span>` : ""}${cupTitles > 0 ? `<span class="nba-title-count nba-cup-count" title="NBA Cup 冠军 ${cupTitles} 次（截至 2026 年 NBA Cup）">${cupTitles}杯</span>` : ""}`;
        return `<tr data-team="${esc(teamId)}"><td><span class="rank ${zone}">${seed}</span></td><td class="favorite-cell">${favoriteToggleHTML(teamId,zh(name))}</td><td class="team-name-column"><div class="team-cell clickable" data-nba-team="${esc(teamId)}" role="button" tabindex="0" title="点击查看球员薪资与合同">${logo(entry.team?.logos?.[0]?.href,name)}<span>${esc(zh(name))}</span>${titleBadges}</div></td><td>${esc(stat(entry,"wins"))}</td><td>${esc(stat(entry,"losses"))}</td><td>${esc(stat(entry,"winPercent"))}</td><td>${esc(stat(entry,"gamesBehind"))}</td></tr>`;
      }).join("");
      return `<div class="table-wrap"><table><thead><tr><th>#</th><th class="favorite-cell" title="点击星标关注球队">☆ 关注</th><th class="team-name-column">球队</th><th>胜</th><th>负</th><th>胜率</th><th>胜差</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    // NBA 对阵队名简称（均 ≤3 字），key 为 ESPN 英文全名；未命中时回退到中文全名。
    const NBA_SHORT = {
      "Atlanta Hawks":"老鹰","Boston Celtics":"凯尔特","Brooklyn Nets":"篮网","Charlotte Hornets":"黄蜂","Chicago Bulls":"公牛","Cleveland Cavaliers":"骑士","Detroit Pistons":"活塞","Indiana Pacers":"步行者","Miami Heat":"热火","Milwaukee Bucks":"雄鹿","New York Knicks":"尼克斯","Orlando Magic":"魔术","Philadelphia 76ers":"76人","Toronto Raptors":"猛龙","Washington Wizards":"奇才",
      "Dallas Mavericks":"独行侠","Denver Nuggets":"掘金","Golden State Warriors":"勇士","Houston Rockets":"火箭","LA Clippers":"快船","Los Angeles Lakers":"湖人","Memphis Grizzlies":"灰熊","Minnesota Timberwolves":"森林狼","New Orleans Pelicans":"鹈鹕","Oklahoma City Thunder":"雷霆","Phoenix Suns":"太阳","Portland Trail Blazers":"开拓者","Sacramento Kings":"国王","San Antonio Spurs":"马刺","Utah Jazz":"爵士"
    };
    const nbaShort = (name) => NBA_SHORT[name] || zh(name);
    // 连续客场段阈值：仅 5 场及以上才在列表顶部提示条中汇总；对阵卡片内不再单独标注。
    const ROADTRIP_MIN = 5;
    function nbaGamesHTML(events,dayKey,tomorrow = false,trips = null) {
      if (!events.length) return emptyHTML(`${prettyDateKey(dayKey)}（北京时间）${tomorrow ? "暂无比赛安排。" : "暂无 NBA 比赛。"}`);
      // trips 为 Map(teamId -> Map(gameId -> {run, wins, losses, played}))，由球队完整赛季赛程推算。
      const tripOf = (event, teamId) => trips?.get(String(teamId))?.get(String(event.id)) || null;
      const recordText = (t) => `${t.wins} 胜 ${t.losses} 负`;
      const stripEntries = []; const seenTeams = new Set();
      events.forEach((ev) => {
        const id = ev.away?.id;
        if (!id || seenTeams.has(id)) return;
        seenTeams.add(id);
        const trip = tripOf(ev,id);
        if (trip && trip.run >= ROADTRIP_MIN) stripEntries.push(`${esc(nbaShort(ev.away.name))} ${trip.run} 连客（本段 ${recordText(trip)}）`);
      });
      const strip = stripEntries.length ? `<div class="roadtrip-strip">✈️ 连续客场（${ROADTRIP_MIN} 场及以上）：${stripEntries.join(" · ")}</div>` : "";
      // 观赛入口已固定放「今日对阵」面板下方（NBA_WATCH_LINKS / renderNBAWatch），对阵卡片内不再按场次显示。
      return `${strip}<div class="game-grid">${events.map((event) => {
        const boxable = event.state === "in" || event.state === "post";
        const matchTeams = [event.home?.id,event.away?.id].filter(Boolean).join(",");
        const startMs = Date.parse(event.date || "");
        const card = `<article class="game-card${boxable ? " box-link" : ""}" data-match-teams="${esc(matchTeams)}" data-start-ms="${Number.isFinite(startMs) ? startMs : ""}"${boxable ? ` data-event="${esc(event.id)}" data-state="${event.state}" role="button" tabindex="0" title="点击查看球员比赛数据" aria-label="${esc(nbaShort(event.away.name))} 客场对阵 ${esc(nbaShort(event.home.name))}，${esc(event.detail || "未开赛")}。按回车查看球员数据"` : ""}><div class="game-time">${esc(formatTime(event.date))} · ${esc(event.detail || "未开赛")}${boxable ? `<span class="box-hint">球员数据 ↗</span>` : ""}</div><div class="game-team"><span><span class="venue-tag">客</span>${logo(event.away.logo,event.away.name)}${esc(nbaShort(event.away.name))}</span><span class="game-score">${esc(event.away.score)}</span></div><div class="game-team"><span><span class="venue-tag home">主</span>${logo(event.home.logo,event.home.name)}${esc(nbaShort(event.home.name))}</span><span class="game-score">${esc(event.home.score)}</span></div></article>`;
        return card;
      }).join("")}</div>`;
    }
    // NBA 球员比赛数据弹窗：进行中 / 已结束的对阵卡片点击后经 ESPN summary 接口读取技术统计。
    async function openNBABoxModal(eventId) {
      $("st-title").textContent = "球员比赛数据";
      $("st-body").innerHTML = `<div class="loading-box">正在读取球员比赛数据…</div>`;
      openDialog("standings-modal","st-close");
      try {
        const data = await fetchJSON(`${ESPN}/site/v2/sports/basketball/nba/summary?event=${eventId}`);
        const comps = data.header?.competitions?.[0]?.competitors || [];
        const homeC = comps.find((c) => c.homeAway === "home"), awayC = comps.find((c) => c.homeAway === "away");
        if (!homeC || !awayC) throw new Error("无对阵数据");
        const gameState = data.header?.competitions?.[0]?.status?.type?.state;
        const stateTag = gameState === "in" ? `<span class="box-live">进行中</span>` : `<span class="box-done">完场</span>`;
        const title = `${esc(zh(awayC.team?.displayName))} ${esc(awayC.score ?? "")} : ${esc(homeC.score ?? "")} ${esc(zh(homeC.team?.displayName))} ${stateTag}`;
        const box = data.boxscore?.players || [];
        if (!box.length) throw new Error("无球员数据");
        const teamHTML = box.map((side) => {
          const labels = side.statistics?.[0]?.labels || [];
          const col = (key) => labels.indexOf(key);
          const athletes = (side.statistics?.[0]?.athletes || []).filter((a) => !a.didNotPlay && Number(a.stats?.[0]) > 0)
            .map((a) => ({ name:a.athlete?.displayName || "", jersey:a.athlete?.jersey || "", starter:!!a.starter, stats:a.stats || [] }))
            .sort((x,y) => Number(y.stats[col("PTS")]) - Number(x.stats[col("PTS")]));
          const dnps = (side.statistics?.[0]?.athletes || []).filter((a) => a.didNotPlay).map((a) => a.athlete?.displayName).filter(Boolean);
          const rows = athletes.map((a) => `<tr class="${a.starter ? "starter" : ""}"><td><div class="player-cell"><span class="pnum">${esc(a.jersey)}</span><span>${esc(a.name)}</span></div></td><td>${esc(a.stats[col("MIN")] ?? "—")}</td><td class="pts">${esc(a.stats[col("PTS")] ?? "—")}</td><td>${esc(a.stats[col("REB")] ?? "—")}</td><td>${esc(a.stats[col("AST")] ?? "—")}</td><td>${esc(a.stats[col("FG")] ?? "—")}</td><td>${esc(a.stats[col("3PT")] ?? "—")}</td><td>${esc(a.stats[col("FT")] ?? "—")}</td><td>${esc(a.stats[col("+/-")] ?? "—")}</td></tr>`).join("");
          const dnp = dnps.length ? `<p class="dnp-line">未出场：${esc(dnps.join("、"))}</p>` : "";
          return `<div class="box-team"><div class="panel-title"><h3>${esc(zh(side.team?.displayName))}</h3></div><div class="table-wrap box-table"><table><thead><tr><th>球员</th><th>时间</th><th>得分</th><th>篮板</th><th>助攻</th><th>投篮</th><th>三分</th><th>罚球</th><th>+/-</th></tr></thead><tbody>${rows}</tbody></table></div>${dnp}</div>`;
        }).join("");
        $("st-title").innerHTML = title; // title 含状态徽章 HTML（队名/比分已 esc），textContent 会把标签当文本显示
        $("st-body").innerHTML = `${teamHTML}<p class="auto-note">数据来源 ESPN 实时技术统计；按得分排序，首发行加粗显示。</p>`;
      } catch (error) {
        $("st-body").innerHTML = errorHTML("球员数据加载失败，请稍后重试（未开赛场次暂无数据）。");
      }
    }
    const nbaMoney = (value) => `$${new Intl.NumberFormat("en-US").format(Math.round(value))}`;
    const nbaMoneyM = (value) => `$${new Intl.NumberFormat("en-US",{maximumFractionDigits:2,minimumFractionDigits:2}).format(value/1e6)}M`;
    // 合同标签：客观字段来自 ESPN 合同数据；"量级"分档按本季工资金额划分（非官方签约类型）。
    function nbaContractTags(c) {
      if (!c || !c.salary) return `<span class="ctag muted">工资未公布</span>`;
      const tags = [];
      if (c.salary >= 30000000) tags.push(`<span class="ctag tier-top" title="2026-27 工资达到顶薪量级（按金额分档）">顶薪量级</span>`);
      else if (c.salary >= 12000000) tags.push(`<span class="ctag" title="按 2026-27 工资金额分档">中产量级</span>`);
      else if (c.salary < 3300000) tags.push(`<span class="ctag tier-min" title="按 2026-27 工资金额分档">底薪量级</span>`);
      if (c.yearsRemaining) tags.push(`<span class="ctag">剩余 ${c.yearsRemaining} 年</span>`);
      if (c.optionType === 1) tags.push(`<span class="ctag">含球员选项</span>`);
      if (c.optionType === 2) tags.push(`<span class="ctag">含球队选项</span>`);
      if (c.minimumSalaryException) tags.push(`<span class="ctag">底薪特例签约</span>`);
      if (c.poisonPillProvision?.active) tags.push(`<span class="ctag">毒药丸条款</span>`);
      if (c.baseYearCompensation?.active) tags.push(`<span class="ctag">BYC 限制</span>`);
      if (c.tradeKicker?.active) tags.push(`<span class="ctag">交易补偿 ${Math.round((c.tradeKicker.percentage || 0) * 100)}%</span>`);
      if (c.unsignedForeignPick) tags.push(`<span class="ctag">未签约海外选秀权</span>`);
      return tags.join("") || `<span class="ctag muted">标准合同</span>`;
    }
    function nbaScaleHTML(total) {
      const min = Math.min(80e6, Math.floor(total / 1e7) * 1e7 - 1e7), max = 235e6;
      const pos = (v) => Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100));
      const bar = `linear-gradient(90deg, #bfe8d4 0% ${pos(NBA_CAPS.cap)}%, #f6e7ab ${pos(NBA_CAPS.cap)}% ${pos(NBA_CAPS.tax)}%, #f6d9a8 ${pos(NBA_CAPS.tax)}% ${pos(NBA_CAPS.apron1)}%, #f2c49a ${pos(NBA_CAPS.apron1)}% ${pos(NBA_CAPS.apron2)}%, #eeb0a0 ${pos(NBA_CAPS.apron2)}% 100%)`;
      // 阈值只在色带上留刻度线，名称与金额放入下方图例卡片，避免标线文字在窄区间内互相重叠
      const defs = [["工资帽", NBA_CAPS.cap, "#f6e7ab"], ["奢侈税线", NBA_CAPS.tax, "#f6d9a8"], ["第一土豪线", NBA_CAPS.apron1, "#f2c49a"], ["第二土豪线", NBA_CAPS.apron2, "#eeb0a0"]];
      const marks = defs.map(([, v]) => `<span class="mark" style="left:${pos(v)}%"></span>`).join("");
      const chips = defs.map(([label, v, color]) => {
        const over = total >= v;
        return `<div class="sm-cap-chip"><div class="cap-name"><i style="background:${color}"></i>${label}${over ? " · 已超" : ""}</div><div class="cap-val${over ? " over" : ""}">${nbaMoneyM(v)}</div></div>`;
      }).join("");
      return `<div class="sm-scale" style="background:${bar}">${marks}<span class="total-pin" style="left:${pos(total)}%"><small>本队 ${nbaMoneyM(total)}</small></span></div><div class="sm-cap-grid">${chips}</div>`;
    }
    // ESPN displayName -> 快照 slug：小写、去重音、去撇号/句点、空格转连字符；Jr/II/III 后缀生成变体（公开数据站处理不一致）
    const salDeacc = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const salSlug = (name) => salDeacc(String(name || "")).toLowerCase().replace(/[^a-z0-9\-\s]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    function salVariants(name) {
      const base = salSlug(name); const set = new Set([base]);
      for (const suf of ["jr","ii","iii","iv"]) {
        if (base.endsWith("-" + suf)) set.add(base.slice(0, -(suf.length + 1)));
        else if (!base.includes("-" + suf + "-") && !base.endsWith(suf)) set.add(base + "-" + suf);
      }
      return [...set];
    }
    // 工资合并：公开快照优先（补全 ESPN 缺口），无快照时用 ESPN 合同工资，两者皆无视为无公开数据
    function salaryOf(athlete) {
      const esp = (athlete.contract || {}).salary || 0;
      const snapData = NBA_SALARY_SNAPSHOT.data;
      for (const s of salVariants(athlete.displayName)) {
        if (snapData[s] != null) return { salary: snapData[s], from: "snapshot" };
      }
      return { salary: esp, from: esp ? "espn" : "none" };
    }
    function renderNBASalaryModal(roster, entry) {
      const rows = (roster.athletes || []).map((a) => ({ a, ...salaryOf(a) })).sort((x,y) => y.salary - x.salary);
      if (!rows.length) { $("sm-body").innerHTML = errorHTML("该队暂无在册球员数据。"); return; }
      const total = rows.reduce((s,x) => s + x.salary, 0);
      const missing = rows.filter((x) => !x.salary).length;
      const fromSnap = rows.filter((x) => x.from === "snapshot").length;
      const overCap = total - NBA_CAPS.cap, overTax = total - NBA_CAPS.tax;
      const deltaCap = overCap >= 0 ? `<span class="cap-delta over">超工资帽 ${nbaMoneyM(Math.abs(overCap))}</span>` : `<span class="cap-delta under">低于工资帽 ${nbaMoneyM(Math.abs(overCap))}</span>`;
      const deltaTax = overTax >= 0 ? `<span class="cap-delta over">已超奢侈税线 ${nbaMoneyM(Math.abs(overTax))}</span>` : `<span class="cap-delta under">距奢侈税线 ${nbaMoneyM(Math.abs(overTax))}</span>`;
      const tableRows = rows.map((x) => {
        const a = x.a, c = a.contract || null;
        return `<tr><td>${esc(String(a.jersey || "—"))}</td><td><div class="player-cell">${logo(a.headshot?.href,a.displayName)}<span>${esc(a.displayName || "—")}</span></div></td><td>${esc((a.position || {}).abbreviation || "—")}</td><td>${a.age ?? "—"}</td><td class="points">${x.salary ? nbaMoney(x.salary) : "无公开数据"}</td><td>${nbaContractTags(c)}</td></tr>`;
      }).join("");
      $("sm-body").innerHTML = `
        <div class="sm-summary">
          <div class="sm-total">
            <div class="eyebrow">在册球员工资估算 · 2026-27</div>
            <div class="num">${nbaMoney(total)}</div>
            <div class="cap-line">在册 ${rows.length} 人 · 快照补全 ${fromSnap} 人${missing ? ` · ${missing} 人无公开工资` : " · 工资数据完整"}<br>${deltaCap}　${deltaTax}</div>
          </div>
          <div class="sm-scale-wrap">
            ${nbaScaleHTML(total)}
            <p class="sm-scale-legend">色带由浅到深：低于工资帽 → 帽上但未到税线 → 超税线 → 超第一土豪线 → 超第二土豪线。工资帽 / 奢侈税线 / 土豪线为 ${esc(NBA_CAPS.note)}。</p>
          </div>
        </div>
        <div class="table-wrap sm-table"><table><thead><tr><th>#</th><th>球员</th><th>位置</th><th>年龄</th><th>2026-27 工资</th><th>合同</th></tr></thead><tbody>${tableRows}</tbody></table></div>
        <p class="sm-note">这是在册球员工资估算，不等同球队完整工资帽核算。工资总额由公开薪资快照（${esc(NBA_SALARY_SNAPSHOT.source)}，全量 ${Object.keys(NBA_SALARY_SNAPSHOT.data).length} 人，${snapshotAgeLabel(NBA_SALARY_SNAPSHOT.verifiedAt)}）与 ESPN 合同接口合并：快照收录球员优先按快照计入（${fromSnap} 人），其余按 ESPN 合同工资计入；无工资数据的球员不计入总额。死钱、帽占、签约奖金摊销和其他调整可能改变官方球队工资帽口径。合同标签中的"量级"仅按工资金额分档。工资帽与土豪线来源：${esc(NBA_CAPS.note)}。</p>`;
    }
    async function openNBASalary(teamId) {
      const entry = NBA_TEAM_INDEX[teamId];
      const team = entry?.team || {};
      const img = $("sm-logo");
      const logoURL = team.logos?.[0]?.href || "";
      img.hidden = !logoURL; if (logoURL) img.src = logoURL;
      $("sm-title").textContent = `${zh(team.displayName || "")} · 球员薪资与合同`;
      $("sm-sub").textContent = "2026-27 赛季 · 点击排名表球队名称可随时切换";
      $("sm-body").innerHTML = `<div class="loading-box">正在读取球员薪资…</div>`;
      openDialog("salary-modal","sm-close");
      try {
        const roster = await fetchJSON(`${ESPN_SITE}/teams/${teamId}/roster`, 30000);
        renderNBASalaryModal(roster, entry);
      } catch {
        $("sm-body").innerHTML = errorHTML("薪资数据加载失败，请稍后重试。");
      }
    }
    function closeNBASalary() { closeDialog("salary-modal"); }
    let nbaSelectedDate = dateKey();
    let lastNBATrips = new Map();
    const NBA_SCOREBOARD_CACHE = new Map();
    const NBA_SCHEDULE_CACHE = new Map();
    async function fetchNBAScoreboards(selectedDate, force = false) {
      const cached = NBA_SCOREBOARD_CACHE.get(selectedDate);
      if (!force && cached && Date.now() - cached.savedAt < 30_000) return cached;
      const dates = [shiftDateKey(selectedDate,-1),selectedDate,shiftDateKey(selectedDate,1)];
      const boards = await Promise.all(dates.map((day) => fetchJSON(`${ESPN}/site/v2/sports/basketball/nba/scoreboard?dates=${day}&limit=100`)));
      const unique = new Map();
      boards.flatMap((board) => board.events || []).forEach((event) => unique.set(String(event.id),event));
      const allGames = [...unique.values()].map(parseEvent);
      const tomorrowDate = shiftDateKey(selectedDate,1);
      const games = allGames.filter((event) => dateKey(new Date(event.date)) === selectedDate).sort((a,b) => new Date(a.date) - new Date(b.date));
      const tomorrowGames = allGames.filter((event) => dateKey(new Date(event.date)) === tomorrowDate).sort((a,b) => new Date(a.date) - new Date(b.date));
      const result = { games, tomorrowGames, savedAt:Date.now() };
      NBA_SCOREBOARD_CACHE.set(selectedDate,result);
      return result;
    }
    async function nbaRoadTrips(games, tomorrowGames, season) {
      const isAwayGame = (raw, teamId) => (raw.competitions?.[0]?.competitors || []).some((c) => String(c.team?.id) === String(teamId) && c.homeAway === "away");
      const isPost = (raw) => raw.competitions?.[0]?.status?.type?.state === "post";
      const wonGame = (raw, teamId) => (raw.competitions?.[0]?.competitors || []).some((c) => String(c.team?.id) === String(teamId) && c.winner === true);
      const events = [...games,...tomorrowGames];
      const tripTeams = [...new Set(events.flatMap((ev) => [ev.home?.id,ev.away?.id]).filter(Boolean).map(String))];
      const trips = new Map();
      await runPool(tripTeams.map((teamId) => async () => {
        try {
          const key = `${season}:${teamId}`;
          let runs = NBA_SCHEDULE_CACHE.get(key);
          if (!runs || Date.now() - runs.savedAt > 15 * 60_000) {
            const sched = await fetchJSON(`${ESPN}/site/v2/sports/basketball/nba/teams/${teamId}/schedule?season=${season}`);
            const list = (sched.events || []).slice().sort((a,b) => new Date(a.date) - new Date(b.date));
            const idxById = new Map(list.map((raw,idx) => [String(raw.id),idx]));
            runs = new Map();
            events.filter((ev) => String(ev.away?.id) === teamId).forEach((ev) => {
              const idx = idxById.get(String(ev.id));
              if (idx == null || !isAwayGame(list[idx],teamId)) return;
              let lo = idx, hi = idx;
              while (lo > 0 && isAwayGame(list[lo - 1],teamId)) lo--;
              while (hi < list.length - 1 && isAwayGame(list[hi + 1],teamId)) hi++;
              const run = hi - lo + 1;
              if (run < ROADTRIP_MIN) return;
              let wins = 0, losses = 0, played = 0;
              for (let k = lo; k <= hi; k++) { if (!isPost(list[k])) continue; played++; if (wonGame(list[k],teamId)) wins++; else losses++; }
              runs.set(String(ev.id),{ run,wins,losses,played });
            });
            NBA_SCHEDULE_CACHE.set(key,{ runs,savedAt:Date.now() });
          } else runs = runs.runs;
          if (runs.size) trips.set(teamId,runs);
        } catch { /* 单队赛程失败时隐藏该队连客提示，不影响其他比赛 */ }
      }),6);
      return trips;
    }
    async function loadNBADay(selectedDate, season = nbaSeason(), force = false, includeTrips = true) {
      const {games,tomorrowGames} = await fetchNBAScoreboards(selectedDate,force);
      const trips = includeTrips ? await nbaRoadTrips(games,tomorrowGames,season) : lastNBATrips;
      if (includeTrips) lastNBATrips = trips;
      const tomorrowDate = shiftDateKey(selectedDate,1);
      $("nba-games").innerHTML = nbaGamesHTML(games,selectedDate,false,trips);
      $("nba-tomorrow").innerHTML = nbaGamesHTML(tomorrowGames,tomorrowDate,true,trips);
      $("nba-date-label").textContent = prettyDateKey(selectedDate);
      $("nba-tomorrow-label").textContent = prettyDateKey(tomorrowDate);
      $("nba-today").disabled = selectedDate === dateKey();
      applyFavoritesFilter();
      return {games,tomorrowGames};
    }
    async function selectNBADate(selectedDate) {
      nbaSelectedDate = selectedDate;
      $("nba-prev-day").disabled = $("nba-next-day").disabled = true;
      setStatus("nba-status",`ESPN · 正在读取 ${prettyDateKey(selectedDate)}`);
      try {
        await loadNBADay(selectedDate,nbaSeason(),true,true);
        setStatus("nba-status","ESPN · NBA 赛程已更新","ok");
        markLastChecked?.();
      } catch {
        $("nba-games").innerHTML = errorHTML("所选日期赛程加载失败，请稍后重试。");
        $("nba-tomorrow").innerHTML = errorHTML("次日赛程加载失败，请稍后重试。");
        setStatus("nba-status","ESPN · 赛程加载失败","error");
      } finally { $("nba-prev-day").disabled = $("nba-next-day").disabled = false; }
    }
    async function refreshNBALiveScores() {
      if (document.hidden || !$("panel-nba").classList.contains("active") || nbaSelectedDate !== dateKey()) return;
      if (!document.querySelector("#nba-games .game-card[data-state='in'], #nba-tomorrow .game-card[data-state='in']")) return;
      try {
        const {games,tomorrowGames} = await fetchNBAScoreboards(nbaSelectedDate,true);
        const tomorrowDate = shiftDateKey(nbaSelectedDate,1);
        $("nba-games").innerHTML = nbaGamesHTML(games,nbaSelectedDate,false,lastNBATrips);
        $("nba-tomorrow").innerHTML = nbaGamesHTML(tomorrowGames,tomorrowDate,true,lastNBATrips);
        applyFavoritesFilter();
        markLastChecked?.();
      } catch { /* 自动轮询失败不覆盖仍可用的上一份比分 */ }
    }
    async function loadNBA() {
      setStatus("nba-status","ESPN · 正在更新");
      try {
        const season = nbaSeason();
        const standings = await fetchJSON(`${ESPN}/v2/sports/basketball/nba/standings?season=${season}`);
        Object.keys(NBA_TEAM_INDEX).forEach((id) => delete NBA_TEAM_INDEX[id]);
        $("nba-east").innerHTML = nbaTable(standings,"Eastern Conference");
        $("nba-west").innerHTML = nbaTable(standings,"Western Conference");
        await loadNBADay(nbaSelectedDate,season,true,true);
        setStatus("nba-status",`ESPN · ${season - 1}/${String(season).slice(-2)} 赛季已更新` ,"ok");
      } catch (error) {
        $("nba-east").innerHTML = errorHTML("东部排名加载失败"); $("nba-west").innerHTML = errorHTML("西部排名加载失败"); $("nba-games").innerHTML = errorHTML("NBA 对阵加载失败"); $("nba-tomorrow").innerHTML = errorHTML("次日 NBA 对阵加载失败"); setStatus("nba-status","ESPN · 更新失败","error"); throw error;
      }
    }
