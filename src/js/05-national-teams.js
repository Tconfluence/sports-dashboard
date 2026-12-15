    // ---------- 意大利国家队 ----------
    const ITALY_TEAM_ID = "162";
    const INTL_COMP_NAMES = { "uefa.nations":"欧国联", "fifa.friendly":"国际友谊赛", "fifa.world":"世界杯", "uefa.euro":"欧洲杯", "fifa.worldq.uefa":"世预赛" };
    const italyEventList = async (league, season) => {
      // 国家队赛程：带 fixture=true 会返回空列表，需同时取"全量"与"仅未赛"两个变体并按 id 去重合并
      const variants = await Promise.allSettled([
        fetchTeamSchedule(league, ITALY_TEAM_ID, season, false),
        fetchTeamSchedule(league, ITALY_TEAM_ID, season, true)
      ]);
      const seen = new Set(); const list = [];
      variants.forEach((result) => {
        if (result.status !== "fulfilled") return;
        (result.value?.events || []).forEach((event) => {
          if (event.id && !seen.has(String(event.id))) { seen.add(String(event.id)); list.push({ ...parseEvent(event), comp:league }); }
        });
      });
      return list;
    };
    function renderItaly(upcoming, results) {
      const nextBox = $("italy-next"), resBox = $("italy-results");
      if (upcoming.length) {
        const [first, ...rest] = upcoming;
        const stageLabel = INTL_COMP_NAMES[first.comp] || "国家队赛事";
        const firstStart = Date.parse(first.date || "");
        nextBox.innerHTML = `<div class="featured-match ita" data-match-teams="${esc([first.home.id,first.away.id].filter(Boolean).join(","))}" data-start-ms="${Number.isFinite(firstStart) ? firstStart : ""}"><div class="featured-label">ITALY · NEXT MATCH · ${esc(stageLabel)}</div><div class="featured-teams"><div class="featured-team">${logo(first.home.logo,first.home.name)}${esc(zh(first.home.name))}</div><div class="versus">VS</div><div class="featured-team">${logo(first.away.logo,first.away.name)}${esc(zh(first.away.name))}</div></div><div class="featured-time">${esc(formatTime(first.date,true))}</div><div class="featured-venue">${esc(first.venue || "场地待确认")} · ${esc(first.detail || "未开赛")}</div></div>${rest.length ? `<div class="next-list">${rest.map((event) => { const start = Date.parse(event.date || ""); return `<div class="next-row" data-match-teams="${esc([event.home.id,event.away.id].filter(Boolean).join(","))}" data-start-ms="${Number.isFinite(start) ? start : ""}"><span>${esc(zh(event.home.name))} vs ${esc(zh(event.away.name))}</span><span>${esc(formatTime(event.date))} · ${esc(INTL_COMP_NAMES[event.comp] || "")}</span></div>`; }).join("")}</div>` : ""}`;
      } else {
        nextBox.innerHTML = emptyHTML("官方尚未公布意大利队下一场比赛；赛程公布后刷新页面会自动显示。");
      }
      resBox.innerHTML = results.length ? results.map((event) => `<div class="italy-row"><div class="ir-team ir-home"><span class="${event.home.name === "Italy" ? "ita-side" : ""}">${esc(zh(event.home.name))}</span>${logo(event.home.logo,event.home.name)}</div><div class="ir-score">${esc(event.home.score || "—")} : ${esc(event.away.score || "—")}</div><div class="ir-team">${logo(event.away.logo,event.away.name)}<span class="${event.away.name === "Italy" ? "ita-side" : ""}">${esc(zh(event.away.name))}</span></div><div class="ir-meta">${esc(formatTime(event.date))} · ${esc(INTL_COMP_NAMES[event.comp] || "国家队赛事")}${event.venue ? ` · ${esc(event.venue)}` : ""}</div></div>`).join("") : emptyHTML("近期暂无已结束的国家队比赛。");
    }
    async function loadItaly() {
      setStatus("italy-status","ESPN · 正在更新");
      try {
        const season = footballSeason();
        const combos = [["uefa.nations",season],["uefa.nations",season + 1],["fifa.friendly",season],["fifa.friendly",season + 1]];
        const settled = await Promise.allSettled(combos.map(([lg,se]) => italyEventList(lg,se)));
        const seen = new Map();
        settled.forEach((result) => { if (result.status === "fulfilled") result.value.forEach((event) => { if (event.id && !seen.has(event.id)) seen.set(event.id,event); }); });
        const all = [...seen.values()];
        if (!all.length) throw new Error("意大利队赛程数据为空");
        const cutoff = Date.now() - 3 * 60 * 60 * 1000;
        const upcoming = all.filter((event) => event.state !== "post" && new Date(event.date).getTime() >= cutoff).sort((a,b) => new Date(a.date) - new Date(b.date));
        const results = all.filter((event) => event.state === "post").sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0,4);
        renderItaly(upcoming,results);
        setStatus("italy-status",`ESPN · ${upcoming.length ? "已有下一场预告" : "暂无未来赛程"} / 近期赛果 ${results.length} 场`,upcoming.length || results.length ? "ok" : "");
      } catch (error) {
        $("italy-next").innerHTML = errorHTML("意大利队赛程加载失败"); $("italy-results").innerHTML = errorHTML("近期赛果加载失败"); setStatus("italy-status","ESPN · 更新失败","error"); throw error;
      }
    }

    // ---------- 意大利 U17 · 世界杯征程（Azzurri 专版，只保留意大利相关内容） ----------
    // FIFA 无公开的单场球员统计接口（live/football 对已完赛场次已下线），关键球员为本项目核实的内嵌快照。
    const U17_ITALY_PLAYERS = {
      verifiedAt: "2026-12-11",
      source: "FIFA 官方赛程 · 腾讯新闻/新浪体育/网易体育报道交叉核实",
        note: "球员表现为半决赛后核实快照；决赛赛果请以比赛记录为准",
      players: [
        { name:"费德里科·克罗奇", role:"前锋", cn:"Federico Croci", stat:"半决赛传射建功（24' 首开纪录 + 助攻），本届已入 5 球" },
        { name:"雅科波·兰迪", role:"中场", cn:"Jacopo Landi", stat:"半决赛 61'、80' 梅开二度，锁定决赛席位" },
        { name:"迭戈·佩里洛", role:"边锋", cn:"Diego Perillo", stat:"半决赛边路传中助攻首球，边路冲击力突出" },
        { name:"卡洛·加列拉", role:"门将", cn:"Carlo Gallera", stat:"淘汰赛连续 4 场零封（塔吉克斯坦 / 比利时 / 巴西 / 法国），半决赛 6 次扑救" },
        { name:"里卡多·卡萨诺", role:"中场", cn:"Riccardo Cassano", stat:"半决赛任意球配合回做，助攻兰迪远射破门" }
      ]
    };
    function renderU17Players() {
      $("u17-snapshot-label").textContent = `${snapshotAgeLabel(U17_ITALY_PLAYERS.verifiedAt)} · 半决赛后人工快照`;
      $("u17-players").innerHTML = `<div class="u17-player-grid">${U17_ITALY_PLAYERS.players.map((player) => `<div class="u17-player"><div class="up-head"><strong>${esc(player.name)}</strong><span class="up-role">${esc(player.role)}</span></div><div class="up-cn">${esc(player.cn)}</div><p class="up-stat">${esc(player.stat)}</p></div>`).join("")}</div><p class="auto-note">快照说明：${esc(U17_ITALY_PLAYERS.note)}。${esc(snapshotAgeLabel(U17_ITALY_PLAYERS.verifiedAt))}（${esc(U17_ITALY_PLAYERS.source)}）；FIFA 无公开的单场球员统计接口，此处为编辑部核实快照。</p>`;
    }
    let u17Matches = [];
    const flagURL = (side) => side?.PictureUrl ? side.PictureUrl.replace("{format}","sq").replace("{size}","4") : "";
    const U17_STAGE_CN = { "First stage":"小组赛","Round of 32":"1/16 决赛","Round of 16":"1/8 决赛","Quarter-final":"1/4 决赛","Semi-final":"半决赛","Final":"决赛","Bronze final":"季军赛" };
    const u17Stage = (match) => {
      const names = (match.StageName || []).map((x) => String(x.Description || ""));
      return U17_STAGE_CN[Object.keys(U17_STAGE_CN).find((key) => names.some((n) => n === key))] || names[0] || "比赛";
    };
    function renderU17Italy() {
      const italy = u17Matches.filter((match) => match.Home?.Abbreviation === "ITA" || match.Away?.Abbreviation === "ITA").sort((a,b) => new Date(a.Date || 0) - new Date(b.Date || 0));
      if (!italy.length) { $("u17-table").innerHTML = emptyHTML("FIFA 赛程中暂无意大利队比赛记录。"); return; }
      const played = italy.filter((m) => m.MatchStatus === 0 && m.HomeTeamScore != null && String(m.HomeTeamScore) !== "");
      let wins = 0, draws = 0, losses = 0, drawWins = 0;
      played.forEach((m) => {
        const home = m.Home?.Abbreviation === "ITA";
        const my = Number(home ? m.HomeTeamScore : m.AwayTeamScore), opp = Number(home ? m.AwayTeamScore : m.HomeTeamScore);
        if (my > opp) wins++;
        else if (my < opp) losses++;
        else { draws++; const myPen = Number(home ? m.HomeTeamPenaltyScore : m.AwayTeamPenaltyScore), oppPen = Number(home ? m.AwayTeamPenaltyScore : m.HomeTeamPenaltyScore); if (myPen > oppPen) drawWins++; }
      });
      const rows = italy.map((match, index) => {
        const home = match.Home?.Abbreviation === "ITA";
        const my = home ? match.HomeTeamScore : match.AwayTeamScore, opp = home ? match.AwayTeamScore : match.HomeTeamScore;
        const oppSide = home ? match.Away : match.Home;
        const oppName = zh(oppSide?.ShortClubName || localized(oppSide?.TeamName));
        const stage = u17Stage(match);
        const pens = match.HomeTeamPenaltyScore != null && match.AwayTeamPenaltyScore != null && String(match.HomeTeamPenaltyScore) !== "" && String(match.AwayTeamPenaltyScore) !== "";
        const myPen = home ? match.HomeTeamPenaltyScore : match.AwayTeamPenaltyScore, oppPen = home ? match.AwayTeamPenaltyScore : match.HomeTeamPenaltyScore;
        let badge = `<span class="euro-res pending">未赛</span>`;
        if (match.MatchStatus === 0 && my != null && String(my) !== "") {
          const myN = Number(my), oppN = Number(opp);
          const res = myN > oppN ? "win" : myN < oppN ? "loss" : "draw";
          badge = `<span class="euro-res ${res}">${res === "win" ? "胜" : res === "draw" ? "平" : "负"}</span>`;
        }
        const score = match.MatchStatus === 0
          ? `<span class="rm-score">${esc(String(my ?? "—"))} : ${esc(String(opp ?? "—"))}</span><span>${stage} · ${pens ? `点球 ${esc(myPen)}:${esc(oppPen)} · ` : ""}${esc(formatTime(match.Date))}</span>`
          : `<span class="rm-score vs">vs</span><span>${stage} · ${esc(formatTime(match.Date,true))}</span>`;
        return `<div class="euro-mrow"><span class="venue-tag${home ? " home" : ""}">${home ? "主" : "客"}</span><div class="rm-team rm-opp">${logo(flagURL(oppSide),oppName,"flag")}<span>${esc(oppName)}</span></div><div class="rm-mid">${score}</div>${badge}</div>`;
      }).join("");
      $("u17-table").innerHTML = `<div class="u17-summary">已赛 <b>${played.length}</b> 场 · ${wins} 胜 ${draws} 平 ${losses} 负${drawWins ? `（${drawWins} 场点球战取胜）` : ""} · 淘汰赛连续 4 场零封</div><div class="round-groups">${rows}</div>`;
      const finalMatch = italy.find((m) => u17Stage(m) === "决赛");
      $("u17-italy-label").textContent = finalMatch && finalMatch.MatchStatus !== 0 ? `决赛 vs ${zh((finalMatch.Home?.Abbreviation === "ITA" ? finalMatch.Away : finalMatch.Home)?.ShortClubName || "Spain")} · ${formatTime(finalMatch.Date,true)}` : "2026 卡塔尔 U17 世界杯";
    }
    async function loadU17() {
      setStatus("u17-status","FIFA · 正在更新");
      renderU17Players();
      try {
        const seasonsData = await fetchJSON(`${FIFA}/seasons?idCompetition=102&language=en&count=100`);
        const seasons = (seasonsData.Results || []).filter((season) => season.IdCompetition === "102").sort((a,b) => new Date(b.StartDate) - new Date(a.StartDate));
        const now = Date.now();
        const season = seasons.find((item) => new Date(item.StartDate).getTime() <= now && now <= new Date(item.EndDate).getTime() + 86400000) || seasons.find((item) => new Date(item.StartDate).getTime() <= now) || seasons[0];
        if (!season) throw new Error("未找到 U17 赛季");
        const matchesData = await fetchJSON(`${FIFA}/calendar/matches?idCompetition=102&idSeason=${season.IdSeason}&language=en&count=200`);
        u17Matches = matchesData.Results || [];
        renderU17Italy(); renderU17Players();
        setStatus("u17-status",`FIFA · ${localized(season.Name).replace("FIFA U-17 World Cup ","") || season.IdSeason} 已更新`,"ok");
      } catch (error) {
        $("u17-table").innerHTML = errorHTML("U17 数据加载失败"); setStatus("u17-status","FIFA · 更新失败","error"); throw error;
      }
    }
