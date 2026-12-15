    // ---------- 排名升降箭头：本地快照对比（ESPN 无现成数据）。每轮全部完赛（全联盟最小已赛场次增大）时，
    // 相对上一轮完赛快照计算各队名次变化并持久化；在本轮期间持续显示，下一轮完赛后更新。红▲升 / 绿▼降。
    // 首次访问（无快照）时：用各队前 minGp 场已赛比赛重建「上一轮完赛」积分榜，推导出当前升降，不留全"—"空窗。
    // key 带 v3：与旧版空快照隔离（v1 首版全"—"脏数据 / v2 比分对象不兼容产生的全持平快照），避免历史脏数据让箭头永久为"—"。
    const moveStateKey = (league) => `fb-move3:${league}`;
    function loadMoveState(league) { try { return JSON.parse(localStorage.getItem(moveStateKey(league)) || "null"); } catch { return null; } }
    function saveMoveState(league, st) { try { localStorage.setItem(moveStateKey(league), JSON.stringify(st)); } catch {} }
    function moveContext(sorted) {
      const ranks = {}; let minGp = Infinity, maxGp = 0;
      for (const entry of sorted) {
        const id = String(entry.team?.id ?? ""); if (!id) continue;
        const gpn = numericStat(entry, "gamesPlayed");
        ranks[id] = Number(numericStat(entry, "rank"));
        minGp = Math.min(minGp, gpn); maxGp = Math.max(maxGp, gpn);
      }
      return Number.isFinite(minGp) && Object.keys(ranks).length ? { ranks, minGp, maxGp } : null;
    }
    // 渲染路径（表格首帧）：有快照 → 直接用；轮次推进 → 用上一轮快照名次求差并落盘；
    // 首次访问 / 换季 → 返回空但不落盘，等待 refreshMoveState 用已赛赛程回填。
    function moveDisplayMoves(league, season, sorted) {
      const ctx = moveContext(sorted); if (!ctx) return {};
      const prev = loadMoveState(league);
      if (!prev || prev.season !== season || prev.minGp > ctx.minGp) return {}; // 不落盘，留给回填
      if (prev.minGp === ctx.minGp) return prev.moves || {};
      const moves = {};
      for (const [id, rank] of Object.entries(ctx.ranks)) moves[id] = (prev.ranks[id] ?? rank) - rank;
      saveMoveState(league, { season, minGp: ctx.minGp, ranks: ctx.ranks, moves });
      return moves;
    }
    // 用各队已赛赛程重建「上一轮完赛」（每队前 minGp 场 = 第 1..minGp 轮）的积分榜名次。
    // 任一队赛程缺失（抓取失败）则放弃重建，避免污染全部名次。积分 3/1/0，平局以净胜球、进球数排序。
    function simulatePrevRanks(pastByTeam, minGp) {
      if (!minGp || minGp < 1) return null;
      const rows = [];
      for (const [id, events] of Object.entries(pastByTeam || {})) {
        if (!id || !Array.isArray(events)) return null;
        // 只统计完赛场次（进行中 / 未赛 / 延期场次可能无比分），取时间序前 minGp 场 = 第 1..minGp 轮
        const played = events.filter((raw) => (raw.status?.type?.state || raw.competitions?.[0]?.status?.type?.state) === "post");
        if (played.length < minGp) return null;
        let pts = 0, gf = 0, ga = 0;
        for (const raw of played.slice(0, minGp)) {
          const comp = raw.competitions?.[0] || {};
          const teams = comp.competitors || [];
          const home = teams.find((x) => x.homeAway === "home"), away = teams.find((x) => x.homeAway === "away");
          if (!home || !away) return null;
          const hs = rawScoreNum(home.score), as = rawScoreNum(away.score);
          if (!Number.isFinite(hs) || !Number.isFinite(as)) return null;
          const isHome = String(home.team?.id) === id;
          const my = isHome ? hs : as, opp = isHome ? as : hs;
          gf += my; ga += opp;
          if (my > opp) pts += 3; else if (my === opp) pts += 1;
        }
        rows.push({ id, pts, gd: gf - ga, gf });
      }
      if (!rows.length) return null;
      rows.sort((a,b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
      const ranks = {}; rows.forEach((r, i) => { ranks[r.id] = i + 1; });
      return ranks;
    }
    // 权威刷新（loadLeagueParts / 欧战回填拿到已赛赛程后调用）：首次访问时重建上一轮快照，
    // 推导「相对上一轮完赛」的升降并落盘；此后每轮推进由快照名次直接求差，不再依赖赛程重建。
    function refreshMoveState(league, season, sorted, pastByTeam) {
      const ctx = moveContext(sorted); if (!ctx) return {};
      const prev = loadMoveState(league);
      if (prev && prev.season === season && prev.minGp >= ctx.minGp) return prev.moves || {};
      const advanced = moveDisplayMoves(league, season, sorted); // 轮次推进分支（prev.minGp < ctx.minGp）由其落盘并返回
      if (prev && prev.season === season) return advanced;
      // 首次访问 / 换季 / 快照异常：重建「上一轮完赛」名次。
      // 场次不齐（新一轮已开打）→ 对比上一完整轮（每队前 minGp 场）；场次一致（上一轮刚完赛、下一轮未开打）→
      // 若仍对比前 minGp 场，重建结果与当前榜完全相同而全"—"，需对比再上一轮（前 minGp-1 场）才能体现刚结束轮次的升降。
      const midRound = ctx.maxGp > ctx.minGp;
      const sim = simulatePrevRanks(pastByTeam, midRound ? ctx.minGp : ctx.minGp - 1);
      const moves = {};
      for (const [id, rank] of Object.entries(ctx.ranks)) moves[id] = sim ? (sim[id] ?? rank) - rank : 0;
      // 快照名次存「上一轮完赛时」基准：进行中 → 存重建名次（下一轮完赛后可对比出完整轮次变化）；刚完赛 → 存当前名次
      saveMoveState(league, { season, minGp: ctx.minGp, ranks: midRound && sim ? sim : ctx.ranks, moves });
      return moves;
    }
    // 表格已按名次序渲染，行上带 data-team：回填后就地替换球队列内的升降箭头，无需重渲染整表。
    function patchTableArrows(containerId, moves) {
      const table = $(containerId); if (!table) return;
      table.querySelectorAll("tr[data-team]").forEach((tr) => {
        const cell = tr.querySelector(".mv-tag");
        if (cell) cell.innerHTML = moveArrowHTML(moves[tr.dataset.team] ?? 0);
      });
    }
    const moveArrowHTML = (delta) => delta > 0
      ? `<span class="mv-arrow up" title="较上一轮完赛上升 ${delta} 位">▲${delta}</span>`
      : delta < 0
        ? `<span class="mv-arrow down" title="较上一轮完赛下降 ${-delta} 位">▼${-delta}</span>`
        : `<span class="mv-arrow flat" title="与上一轮完赛持平">—</span>`;
    const tableHeadHTML = `<thead><tr><th>#</th><th class="favorite-cell" title="点击星标关注球队">☆ 关注</th><th class="team-name-column">球队</th><th>赛</th><th>胜</th><th>平</th><th>负</th><th>净胜</th><th>分</th></tr></thead>`;
    const standingRowHTML = (entry, opts = {}) => {
      const rank = Number(numericStat(entry,"rank"));
      const name = entry.team?.displayName;
      // AC 米兰在意甲 / 欧战任何榜单中出现都高亮
      const highlight = entry.team?.id === "103" ? "milan-row" : entry.team?.id === COMO_TEAM_ID ? "como-row" : "";
      return `<tr class="${highlight}" data-team="${esc(String(entry.team?.id || ""))}"><td><span class="rank ${opts.zone ? opts.zone(rank) : ""}">${rank}</span></td><td class="favorite-cell">${favoriteToggleHTML(entry.team?.id,zh(name))}</td><td class="team-name-column"><div class="team-cell">${logo(entry.team?.logos?.[0]?.href,name)}<span>${esc(zh(name))}</span><span class="mv-tag">${moveArrowHTML(opts.move)}</span></div></td><td>${esc(stat(entry,"gamesPlayed"))}</td><td>${esc(stat(entry,"wins"))}</td><td>${esc(stat(entry,"ties"))}</td><td>${esc(stat(entry,"losses"))}</td><td>${esc(stat(entry,"pointDifferential"))}</td><td class="points">${esc(stat(entry,"points"))}</td></tr>`;
    };
    // 积分榜：页面内直接展示全部球队（替代原前六 + 点击浮窗）；升降列基于本地轮次快照。
    function footballTable(data, league, label) {
      const entries = standingsEntries(data);
      if (!entries.length) return emptyHTML("当前赛季积分榜尚未发布。");
      const all = [...entries].sort((a,b) => numericStat(a,"rank") - numericStat(b,"rank"));
      const moves = moveDisplayMoves(league, footballSeason(), all);
      const dropStart = all.length - 3;
      const rows = all.map((entry, i) => standingRowHTML(entry,{ zone: (r) => r <= 4 ? "ucl" : r === 5 ? "euro" : i >= dropStart ? "drop" : "", move: moves[String(entry.team?.id)] })).join("");
      return `<div class="table-wrap league-table"><table>${tableHeadHTML}<tbody>${rows}</tbody></table></div>`;
    }
    // 欧战联赛阶段全量积分榜（36 队）：1–8 直接晋级十六强 / 9–24 附加赛 / 25–36 淘汰，三档着色。
    // 球队单元格可点击 → 弹窗查看该队本赛季欧战全部比赛记录（区分主客场）。
    function europeTableHTML(data, league) {
      const entries = standingsEntries(data);
      if (!entries.length) return emptyHTML("联赛阶段积分尚未发布。");
      const sorted = [...entries].sort((a,b) => numericStat(a,"rank") - numericStat(b,"rank"));
      const moves = moveDisplayMoves(league, footballSeason(), sorted);
      const rows = sorted.map((entry) => {
        const rank = Number(numericStat(entry,"rank"));
        const zone = rank <= 8 ? "direct" : rank <= 24 ? "playoff" : "out";
        const bar = rank <= 8 ? "ucl" : rank <= 24 ? "euro" : "drop";
        const name = entry.team?.displayName;
        const highlight = entry.team?.id === "103" ? " milan-row" : entry.team?.id === COMO_TEAM_ID ? " como-row" : "";
          return `<tr class="zone-${zone}${highlight}" data-team="${esc(String(entry.team?.id || ""))}"><td><span class="rank ${bar}">${rank}</span></td><td class="favorite-cell">${favoriteToggleHTML(entry.team?.id,zh(name))}</td><td class="team-name-column"><div class="team-cell euro-click" data-league="${esc(league)}" data-team="${esc(String(entry.team?.id || ""))}" data-name="${esc(zh(name))}" title="点击查看该队本赛季欧战全部比赛记录">${logo(entry.team?.logos?.[0]?.href,name)}<span>${esc(zh(name))}</span><span class="mv-tag">${moveArrowHTML(moves[String(entry.team?.id)])}</span></div></td><td>${esc(stat(entry,"gamesPlayed"))}</td><td>${esc(stat(entry,"wins"))}</td><td>${esc(stat(entry,"ties"))}</td><td>${esc(stat(entry,"losses"))}</td><td>${esc(stat(entry,"pointDifferential"))}</td><td class="points">${esc(stat(entry,"points"))}</td></tr>`;
      }).join("");
        return `<div class="table-wrap europe-table"><table><thead><tr><th>#</th><th class="favorite-cell" title="点击星标关注球队">☆ 关注</th><th class="team-name-column">球队</th><th>赛</th><th>胜</th><th>平</th><th>负</th><th>净胜</th><th>分</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    // 点击欧战积分榜球队 → 弹窗显示该队本赛季全部比赛记录（按时间序，区分主客场，含比分与胜负结果）。
    // 合并已赛（无 fixture 参数）与未赛（fixture=true）两个变体，按 id 去重；结果按弹窗打开时实时请求，同队同赛季结果缓存。
    const EURO_SCHEDULE_CACHE = {};
    const EURO_COMP_LABEL = { "uefa.champions": "欧冠", "uefa.europa": "欧联杯" };
    function euroEventRows(teamId, events) {
      const id = String(teamId);
      const tally = { home: { w:0, d:0, l:0, p:0 }, away: { w:0, d:0, l:0, p:0 } };
      const rows = events.map((ev, index) => {
        const isHome = String(ev.home.id) === id;
        const my = isHome ? ev.home : ev.away, opp = isHome ? ev.away : ev.home;
        const myScore = parseInt(my.score, 10), oppScore = parseInt(opp.score, 10);
        const played = ev.state !== "pre" && Number.isFinite(myScore) && Number.isFinite(oppScore);
        let res = "";
        if (played) {
          const t = tally[isHome ? "home" : "away"]; t.p++;
          if (myScore > oppScore) { res = "win"; t.w++; }
          else if (myScore === oppScore) { res = "draw"; t.d++; }
          else { res = "loss"; t.l++; }
        }
        const badge = res ? `<span class="euro-res ${res}">${res === "win" ? "胜" : res === "draw" ? "平" : "负"}</span>` : `<span class="euro-res pending">未赛</span>`;
        const score = ev.state === "pre" ? `<span class="rm-score vs">vs</span>` : `<span class="rm-score">${esc(String(my.score || "0"))} : ${esc(String(opp.score || "0"))}</span>`;
        const when = `<div class="euro-when">第 ${index + 1} 轮 · ${ev.state === "in" ? "进行中" : ev.state === "pre" ? "未赛" : "完场"} · ${esc(formatTime(ev.date))}</div>`;
        return `<div class="euro-mrow"><span class="venue-tag${isHome ? " home" : ""}" title="${isHome ? "本场该队为主场" : "本场该队为客场"}">${isHome ? "主" : "客"}</span><div class="rm-team rm-opp">${logo(opp.logo,opp.name)}<span>${esc(zh(opp.name))}</span></div>${score}${badge}${when}</div>`;
      }).join("");
      const fmt = (t) => `${t.p ? `${t.w}胜${t.d}平${t.l}负` : "暂无"}`;
      const summary = `<p class="euro-summary">共 <b>${events.length}</b> 场（第 1–${events.length} 轮对应联赛阶段赛程序）· 主场 <b>${fmt(tally.home)}</b> · 客场 <b>${fmt(tally.away)}</b></p>`;
      return `${summary}<div class="round-groups">${rows}</div>`;
    }
    async function openEuroTeamModal(league, teamId, teamName) {
      const compLabel = EURO_COMP_LABEL[league] || "欧战";
      $("st-title").textContent = `${teamName} · ${compLabel}比赛记录`;
      openDialog("standings-modal","st-close");
      $("st-body").innerHTML = `<div class="loading-box">正在读取${teamName}${compLabel}比赛记录…</div>`;
      const season = footballSeason();
      const cacheKey = `${league}:${teamId}:${season}`;
      try {
        if (!EURO_SCHEDULE_CACHE[cacheKey] || Date.now() - EURO_SCHEDULE_CACHE[cacheKey].savedAt > 5 * 60_000) {
          const [past, future] = await Promise.all([
            fetchTeamSchedule(league, teamId, season, false),
            fetchTeamSchedule(league, teamId, season, true)
          ]);
          EURO_SCHEDULE_CACHE[cacheKey] = { past, future, savedAt:Date.now() };
        }
        const { past, future } = EURO_SCHEDULE_CACHE[cacheKey];
        const seen = new Set(); const events = [];
        [past, future].forEach((data) => (data?.events || []).forEach((raw) => {
          if (!raw || seen.has(String(raw.id))) return;
          seen.add(String(raw.id)); events.push(parseEvent(raw));
        }));
        events.sort((a,b) => new Date(a.date) - new Date(b.date));
        $("st-body").innerHTML = events.length
          ? euroEventRows(teamId, events)
          : emptyHTML(`${teamName}本赛季${compLabel}联赛阶段暂无比赛记录。`);
      } catch (error) {
        $("st-body").innerHTML = errorHTML(`${teamName} ${compLabel}比赛记录加载失败，请稍后重试。`);
      }
    }
    function roundMatchRow(event, league) {
      const started = event.state !== "pre";
      const milan = event.home.id === "103" || event.away.id === "103";
      const matchTeams = [event.home.id,event.away.id].filter(Boolean).join(",");
      const startMs = Date.parse(event.date || "");
      const mid = started
        ? `<span class="rm-score">${esc(String(event.home.score ?? "0"))} : ${esc(String(event.away.score ?? "0"))}</span><span>${event.state === "in" ? "进行中 · " : "完场 · "}${esc(formatTime(event.date))}</span>`
        : `<span class="rm-score vs">vs</span><span>未开赛 · ${esc(formatTime(event.date))}</span>`;
      return `<div class="round-match${milan ? " milan-row" : ""}" data-event-id="${esc(event.id)}" data-league="${esc(league || "")}" data-state="${esc(event.state)}" data-match-teams="${esc(matchTeams)}" data-start-ms="${Number.isFinite(startMs) ? startMs : ""}"><div class="rm-team rm-home"><span>${esc(zh(event.home.name))}</span>${logo(event.home.logo,event.home.name)}</div><div class="rm-mid">${mid}</div><div class="rm-team">${logo(event.away.logo,event.away.name)}<span>${esc(zh(event.away.name))}</span></div></div>`;
    }
    function roundGroupHTML(roundNo, events, tag, league) {
      const dates = events.map((e) => e.date).sort();
      const range = dates.length ? `${formatShortDay(dates[0])} – ${formatShortDay(dates[dates.length - 1])}` : "";
      return `<div class="round-group"><div class="round-head"><b>第 ${roundNo} 轮</b><span class="round-tag">${esc(tag)}</span><span class="round-range">${esc(range)} · 共 ${events.length} 场</span></div>${events.map((event) => roundMatchRow(event,league)).join("")}</div>`;
    }
    // 统一获取某队赛程（重试一次，ESPN 偶发 TLS 抖动）。
    // futureOnly=true 仅返回未赛场次（俱乐部联赛轮次推算用）；false 返回全部（国家队与欧战全量用——国家队带 fixture=true 会返回空）。
    async function fetchTeamSchedule(league, teamId, season, futureOnly = true) {
      const url = `${ESPN}/site/v2/sports/soccer/${league}/teams/${teamId}/schedule?season=${season}${futureOnly ? "&fixture=true" : ""}`;
      try { return await fetchJSON(url); } catch { try { return await fetchJSON(url); } catch { return null; } }
    }

    // ---------- 联赛数据层：全队已赛赛程（连胜/连负 + 轮次精确推算） + 未赛对阵（比赛日 scoreboard） ----------
    // 固定并发任务池（保持结果顺序）——请求分批跑，避免并发突发触发 ESPN 边缘节点限流。
    async function runPool(jobs, size) {
      const results = new Array(jobs.length);
      let idx = 0;
      await Promise.all(Array.from({ length: Math.min(size, jobs.length) }, async () => {
        while (idx < jobs.length) { const i = idx++; results[i] = await jobs[i](); }
      }));
      return results;
    }
    // 缓存键 = 联赛 + 赛季 + 全联盟最小/最大已赛场次：轮次未变化时刷新直接复用，不重复请求。
    const LEAGUE_DATA_CACHE = {};
    const SCOREBOARD_DAY_CACHE = {}; // league|date -> parseEvent[]（当日比赛在赛程定稿后不变）
    // 全部球队已赛赛程（无 fixture 参数只返回已赛场次）：供连胜连负统计与轮次推算；单队失败不拖垮整体。
    async function fetchLeaguePastSchedules(league, standings, season) {
      const entries = standingsEntries(standings);
      const jobs = entries.map((entry) => async () => {
        try { return { id: String(entry.team?.id), data: await fetchTeamSchedule(league, entry.team.id, season, false) }; }
        catch { return { id: String(entry.team?.id), data: null }; }
      });
      const results = await runPool(jobs, 6);
      const byTeam = {}; let failed = 0;
      for (const { id, data } of results) {
        if (!data) { failed++; byTeam[id] = []; continue; }
        byTeam[id] = (data.events || []).slice().sort((a,b) => new Date(a.date) - new Date(b.date));
      }
      return { byTeam, failed };
    }
    // 未赛对阵：普通 scoreboard 附带全赛季比赛日历 → 对 [今天, 今天+21 天] 内的比赛日逐日请求（约 2–6 天）。
    // 国际比赛日等空窗期轮次顺延时，21 天窗口保证「下一轮」仍可显示。
    async function fetchUpcomingEvents(league) {
      const plain = await fetchJSON(`${ESPN}/site/v2/sports/soccer/${league}/scoreboard`);
      const calendar = (((plain.leagues || [])[0] || {}).calendar || []).map((iso) => String(iso).slice(0, 10));
      const days = [];
      for (let offset = 0; offset <= 21; offset++) {
        const key = dateKeyISO(shiftDateKey(dateKey(), offset));
        if (calendar.includes(key)) days.push(key);
      }
      const jobs = days.map((day) => async () => {
        const ck = `${league}|${day}`;
        const cached = SCOREBOARD_DAY_CACHE[ck];
        if (cached && Date.now() - cached.savedAt < (cached.events.length ? 5 * 60_000 : 60_000)) return cached.events;
        // 单日失败重试一次：某天请求失败会静默丢掉当天全部比赛（如补赛当天仅一场时表现为「少一场」），必须重试
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const data = await fetchJSON(`${ESPN}/site/v2/sports/soccer/${league}/scoreboard?dates=${day.replace(/-/g, "")}`);
            const events = data.events || []; // 保留原始事件，由 renderLeagueFixtures 统一 parseEvent
            SCOREBOARD_DAY_CACHE[ck] = { events, savedAt:Date.now() };
            return events;
          } catch (e) { if (attempt) throw e; }
        }
      });
      const lists = await runPool(jobs, 6);
      return lists.flat();
    }
    // 连胜 / 连负：从各队已赛赛程扫描末段连续相同结果，保留 ≥3 场。
    function computeStreaks(pastByTeam) {
      const out = [];
      for (const [teamId, events] of Object.entries(pastByTeam)) {
        const results = [];
        for (const raw of events) {
          const comp = raw.competitions?.[0] || {};
          const teams = comp.competitors || [];
          const home = teams.find((x) => x.homeAway === "home"), away = teams.find((x) => x.homeAway === "away");
          if (!home || !away) continue;
          const st = raw.status?.type || comp.status?.type || {};
          if (st.state !== "post") continue;
          const hs = rawScoreNum(home.score), as = rawScoreNum(away.score);
          if (!Number.isFinite(hs) || !Number.isFinite(as)) continue;
          const isHome = String(home.team?.id) === teamId;
          const my = isHome ? hs : as, opp = isHome ? as : hs;
          results.push(my > opp ? "win" : my < opp ? "loss" : "draw");
        }
        if (!results.length) continue;
        const kind = results[results.length - 1];
        let count = 0;
        for (let i = results.length - 1; i >= 0 && results[i] === kind; i--) count++;
        out.push({ teamId, kind, count });
      }
      return out.filter((s) => s.count >= 3).sort((a,b) => b.count - a.count);
    }
    function renderStreaks(containerId, standings, pastByTeam) {
      const meta = {};
      for (const entry of standingsEntries(standings)) meta[String(entry.team?.id)] = { name: entry.team?.displayName, logoHref: entry.team?.logos?.[0]?.href };
      const streaks = computeStreaks(pastByTeam);
      const items = streaks.map((s) => {
        const m = meta[s.teamId] || {};
        const label = s.kind === "win" ? "连胜" : s.kind === "loss" ? "连负" : "连平";
        return `<div class="streak-item"><div class="team-cell">${logo(m.logoHref, m.name)}<span>${esc(zh(m.name))}</span></div><span class="streak-badge ${s.kind}">${label} <b>${s.count}</b> 场</span></div>`;
      }).join("");
      $(containerId).innerHTML = `<div class="scorers-title">连胜 / 连负<span>≥3 场 · 每轮更新</span></div>` + (items ? `<div class="streak-list">${items}</div>` : emptyHTML("当前没有球队达成 3 场以上连胜或连负。"));
    }
    // 本轮 / 下一轮全量对阵：无顶部表头，主队默认居左、客队居右。
    function renderLeagueFixtures(containerId, diagStart, gpMap, pastByTeam, upcoming, league) {
      // 已赛：每队时间序第 k 场（0 起）即第 k+1 轮，两队同场取较大轮次兜底
      const roundById = new Map();
      for (const eventsOfTeam of Object.values(pastByTeam)) eventsOfTeam.forEach((raw, k) => { const id = String(raw.id); if (!roundById.has(id) || roundById.get(id) < k + 1) roundById.set(id, k + 1); });
      const seen = new Set(); const events = [];
      const ingest = (raw, fallbackRound) => {
        const id = String(raw.id); if (seen.has(id)) return;
        seen.add(id);
        const ev = parseEvent(raw);
        ev.round = roundById.get(id) || fallbackRound;
        events.push(ev);
      };
      for (const eventsOfTeam of Object.values(pastByTeam)) eventsOfTeam.forEach((raw, k) => ingest(raw, k + 1));
      // 未赛：每队按日期排序的第 k 场未赛 = 该队已赛场次 + k + 1 轮（与已赛「第 k 场 = k+1 轮」推法衔接，
      // 本轮打到一半（各队已赛场次不齐）时依然准确，不受 max(gp) 混淆）。
      const futureByTeam = {}; const futureSeen = new Set();
      for (const raw of upcoming) {
        const id = String(raw.id); if (futureSeen.has(id)) continue; // 比赛日 scoreboard 同日多次返回，先去重再按队重组
        futureSeen.add(id);
        const state = raw.status?.type?.state || raw.competitions?.[0]?.status?.type?.state || "pre";
        if (state !== "pre") continue;
        for (const side of (raw.competitions?.[0]?.competitors || [])) {
          const tid = String(side.team?.id ?? ""); if (!tid) continue;
          (futureByTeam[tid] = futureByTeam[tid] || []).push(raw);
        }
      }
      for (const [tid, list] of Object.entries(futureByTeam)) {
        list.sort((a,b) => new Date(a.date) - new Date(b.date));
        const gp = gpMap[tid] ?? 0;
        list.forEach((raw, k) => { const id = String(raw.id), roundNo = gp + k + 1; if (!roundById.has(id) || roundById.get(id) < roundNo) roundById.set(id, roundNo); });
      }
      // 未赛 / 进行中：两队已赛场次都不含该场 → 轮次 = 较大值 + 1；已赛：已含 → 较大值
      for (const raw of upcoming) {
        const teams = raw.competitions?.[0]?.competitors || [];
        const gpH = gpMap[String(teams.find((x) => x.homeAway === "home")?.team?.id)] ?? 0;
        const gpA = gpMap[String(teams.find((x) => x.homeAway === "away")?.team?.id)] ?? 0;
        const state = raw.status?.type?.state || raw.competitions?.[0]?.status?.type?.state || "pre";
        ingest(raw, state === "post" ? Math.max(gpH, gpA) : Math.max(gpH, gpA) + 1);
      }
      const groups = new Map();
      for (const ev of events) {
        if (!groups.has(ev.round)) groups.set(ev.round, []);
        groups.get(ev.round).push(ev);
      }
      const ordered = [...groups.entries()].sort((a,b) => a[0] - b[0]).map(([no,list]) => [no, list.sort((x,y) => new Date(x.date) - new Date(y.date))]);
      // 下一轮 = 最早含未赛场次的轮次；本轮默认为其前一轮（完赛比分保留展示），直到下一轮开赛当天才切换
      let nextIdx = ordered.findIndex(([,list]) => list.some((ev) => ev.state === "pre"));
      if (nextIdx === -1) nextIdx = ordered.length - 1;
      let curIdx = nextIdx - 1;
      if (curIdx >= 0) {
        const firstKick = new Date(ordered[nextIdx][1][0].date);
        if (dateKey(firstKick) <= dateKey()) curIdx = nextIdx;
      }
      if (curIdx < 0) curIdx = nextIdx;
      const current = ordered[curIdx], next = ordered[curIdx + 1];
      if (!current) {
        const diag = netDiagText(diagStart);
        $(containerId).innerHTML = diag ? `<div class="error-box">赛程加载失败<br>${esc(diag)}<br>请检查网络后点击“立即刷新”。</div>` : emptyHTML("本轮联赛对阵尚未公布。");
        return;
      }
      // 主队默认居左、客队居右（对阵行自身已带布局，无需顶部表头说明）
      $(containerId).innerHTML = roundGroupHTML(current[0], current[1], "本轮",league) + (next ? roundGroupHTML(next[0], next[1], "下一轮",league) : emptyHTML("下一轮赛程尚未公布。"));
    }
    // 五大联赛公共加载：连胜连负与对阵各自独立报错，互不连带；对阵失败 6 秒后自动重试一次（应对 ESPN 边缘节点瞬时 403 / 抖动）。
    // 返回是否部分失败（供状态条标注；积分榜失败走外层 catch，不受此影响）。
    async function loadLeagueParts(code, standings, key, season) {
      let partial = false;
      const diagStart = NET_DIAG.length;
      const fixturesError = () => {
        const diag = netDiagText(diagStart);
        $(`${key}-fixtures`).innerHTML = `<div class="error-box">赛程加载失败${diag ? `<br>${esc(diag)}` : ""}<br>请检查网络后点击“立即刷新”。</div>`;
      };
      const gpMap = gamesPlayedMap(standings);
      const gpValues = Object.values(gpMap);
      const minGp = gpValues.length ? Math.min(...gpValues) : 0;
      const maxGp = gpValues.length ? Math.max(...gpValues) : 0;
      // 数据层：轮次未变化时直接复用缓存
      const cacheKey = `${code}:${season}`;
      const cachedLeague = LEAGUE_DATA_CACHE[cacheKey];
      let data = cachedLeague && cachedLeague.minGp === minGp && cachedLeague.maxGp === maxGp && Date.now() - cachedLeague.savedAt < 5 * 60_000 ? cachedLeague : null;
      let schedFailed = 0, upcomingFailed = false;
      let upcoming = [];
      if (!data) {
        const [pastRes, upRes] = await Promise.allSettled([
          fetchLeaguePastSchedules(code, standings, season),
          fetchUpcomingEvents(code)
        ]);
        if (pastRes.status === "fulfilled") { schedFailed = pastRes.value.failed; }
        else { schedFailed = gpValues.length; }
        upcoming = upRes.status === "fulfilled" ? upRes.value : [];
        // 未赛对阵拉取失败：等 6 秒整体重拉一次（单日请求失败会漏掉当天全部比赛）；仍失败才放弃并标注部分失败
        if (upRes.status === "rejected") {
          await new Promise((resolve) => setTimeout(resolve, 6000));
          try { upcoming = await fetchUpcomingEvents(code); } catch { upcomingFailed = true; }
        }
        data = {
          minGp, maxGp,
          pastByTeam: pastRes.status === "fulfilled" ? pastRes.value.byTeam : {},
          upcoming
        };
        // 未赛数据残缺时不写缓存：否则本轮内刷新会一直复用缺场次的旧数据
        if (!upcomingFailed) LEAGUE_DATA_CACHE[cacheKey] = { ...data, savedAt:Date.now() };
      }
      // 升降箭头权威刷新：首次访问时用已赛赛程重建「上一轮完赛」快照，回填箭头（此后各轮走快照求差，无需赛程）
      try { patchTableArrows(`${key}-table`, refreshMoveState(code, season, standingsEntries(standings).slice().sort((a,b) => numericStat(a,"rank") - numericStat(b,"rank")), data.pastByTeam)); }
      catch {}
      // 连胜 / 连负（依赖已赛赛程；失败独立标注，不拖垮对阵）
      try { renderStreaks(`${key}-streak`, standings, data.pastByTeam); }
      catch { $(`${key}-streak`).innerHTML = errorHTML("连胜连负统计失败"); partial = true; }
      if (schedFailed > 0 || upcomingFailed) partial = true;
      // 对阵（失败自动重试一次）
      const runFixtures = () => renderLeagueFixtures(`${key}-fixtures`, diagStart, gpMap, data.pastByTeam, data.upcoming, code);
      try { runFixtures(); }
      catch { fixturesError(); await new Promise((resolve) => setTimeout(resolve, 6000)); try { runFixtures(); } catch { fixturesError(); partial = true; } }
      return partial;
    }
    const seasonLabel = (season) => `${season}/${String(season + 1).slice(-2)} 赛季`;
    async function loadEPL() {
      setStatus("epl-status","ESPN · 正在更新");
      try {
        const season = footballSeason();
        const standings = await fetchJSON(`${ESPN}/v2/sports/soccer/eng.1/standings?season=${season}`);
        $("epl-table").innerHTML = footballTable(standings,"eng.1","英超");
        const partial = await loadLeagueParts("eng.1",standings,"epl",season);
        setStatus("epl-status", partial ? `ESPN · ${seasonLabel(season)}部分失败` : `ESPN · ${seasonLabel(season)}已更新`, partial ? "error" : "ok");
      } catch (error) {
        $("epl-table").innerHTML = errorHTML("英超数据加载失败"); $("epl-fixtures").innerHTML = errorHTML("赛程加载失败"); setStatus("epl-status","ESPN · 更新失败","error"); throw error;
      }
    }
    async function loadSerieA() {
      setStatus("serie-status","ESPN · 正在更新");
      try {
        const season = footballSeason();
        const standings = await fetchJSON(`${ESPN}/v2/sports/soccer/ita.1/standings?season=${season}`);
        $("serie-table").innerHTML = footballTable(standings,"ita.1","意甲");
        const partial = await loadLeagueParts("ita.1",standings,"serie",season);
        setStatus("serie-status", partial ? `ESPN · ${seasonLabel(season)}部分失败` : `ESPN · ${seasonLabel(season)}已更新`, partial ? "error" : "ok");
      } catch (error) {
        $("serie-table").innerHTML = errorHTML("意甲数据加载失败"); $("serie-fixtures").innerHTML = errorHTML("赛程加载失败"); setStatus("serie-status","ESPN · 更新失败","error"); throw error;
      }
    }

    // ---------- 西甲 ----------
    async function loadLaLiga() {
      setStatus("laliga-status","ESPN · 正在更新");
      try {
        const season = footballSeason();
        const standings = await fetchJSON(`${ESPN}/v2/sports/soccer/esp.1/standings?season=${season}`);
        $("laliga-table").innerHTML = footballTable(standings,"esp.1","西甲");
        const partial = await loadLeagueParts("esp.1",standings,"laliga",season);
        setStatus("laliga-status", partial ? `ESPN · ${seasonLabel(season)}部分失败` : `ESPN · ${seasonLabel(season)}已更新`, partial ? "error" : "ok");
      } catch (error) {
        $("laliga-table").innerHTML = errorHTML("西甲数据加载失败"); $("laliga-fixtures").innerHTML = errorHTML("赛程加载失败"); setStatus("laliga-status","ESPN · 更新失败","error"); throw error;
      }
    }

    // ---------- 德甲 / 法甲：与英超西甲意甲同款结构 ----------
    async function loadFootballLeague(key, code, label) {
      setStatus(`${key}-status`,"ESPN · 正在更新");
      try {
        const season = footballSeason();
        const standings = await fetchJSON(`${ESPN}/v2/sports/soccer/${code}/standings?season=${season}`);
        $(`${key}-table`).innerHTML = footballTable(standings,code,label);
        const partial = await loadLeagueParts(code,standings,key,season);
        setStatus(`${key}-status`, partial ? `ESPN · ${seasonLabel(season)}部分失败` : `ESPN · ${seasonLabel(season)}已更新`, partial ? "error" : "ok");
      } catch (error) {
        $(`${key}-table`).innerHTML = errorHTML(`${label}数据加载失败`);
        $(`${key}-fixtures`).innerHTML = errorHTML("赛程加载失败");
        setStatus(`${key}-status`,"ESPN · 更新失败","error");
        throw error;
      }
    }
    const loadBundesliga = () => loadFootballLeague("bundesliga","ger.1","德甲");
    const loadLigue1 = () => loadFootballLeague("ligue1","fra.1","法甲");

    // ---------- 欧冠 / 欧联杯 ----------
    // 米兰（意甲+欧联）/ 科莫（意甲+欧冠）为关注球队，榜单中持续高亮
    const COMO_TEAM_ID = "2572";
    async function loadUEFA() {
      setStatus("uefa-status","ESPN · 正在更新");
      try {
        const season = footballSeason();
        const [ucl,uel] = await Promise.all([
          fetchJSON(`${ESPN}/v2/sports/soccer/uefa.champions/standings?season=${season}`),
          fetchJSON(`${ESPN}/v2/sports/soccer/uefa.europa/standings?season=${season}`)
        ]);
        const uclCount = standingsEntries(ucl).length, uelCount = standingsEntries(uel).length;
        $("ucl-table").innerHTML = uclCount ? europeTableHTML(ucl,"uefa.champions") : emptyHTML("欧冠联赛阶段积分尚未发布。");
        $("uel-table").innerHTML = uelCount ? europeTableHTML(uel,"uefa.europa") : emptyHTML("欧联杯联赛阶段积分尚未发布。");
        // 点击积分榜球队 → 查看该队欧战全部比赛记录（事件委托，整表一个监听）
        const bindEuroClick = (containerId, league) => {
          $(containerId).onclick = (event) => {
            const cell = event.target.closest(".euro-click");
            if (cell && cell.dataset.team) openEuroTeamModal(league, cell.dataset.team, cell.dataset.name || cell.textContent.trim());
          };
        };
        bindEuroClick("ucl-table","uefa.champions");
        bindEuroClick("uel-table","uefa.europa");
        // 欧战首次访问回填升降箭头：仅当本地无快照时拉一次全队已赛赛程重建上一轮名次（之后各轮走快照求差）
        const backfillEuro = async (comp, containerId, data) => {
          try {
            const entries = standingsEntries(data);
            if (!entries.length || loadMoveState(comp)) return;
            const sorted = [...entries].sort((a,b) => numericStat(a,"rank") - numericStat(b,"rank"));
            const { byTeam } = await fetchLeaguePastSchedules(comp, data, season);
            patchTableArrows(containerId, refreshMoveState(comp, season, sorted, byTeam));
          } catch {}
        };
        await Promise.allSettled([
          backfillEuro("uefa.champions","ucl-table",ucl),
          backfillEuro("uefa.europa","uel-table",uel)
        ]);
        setStatus("uefa-status",`ESPN · ${season}/${String(season + 1).slice(-2)} 联赛阶段已更新`,"ok");
      } catch (error) {
        $("ucl-table").innerHTML = errorHTML("欧冠排名加载失败"); $("uel-table").innerHTML = errorHTML("欧联排名加载失败"); setStatus("uefa-status","ESPN · 更新失败","error"); throw error;
      }
    }
