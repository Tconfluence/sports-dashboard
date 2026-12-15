    const TAB_NAMES = ["football","nba","comprehensive","cups"];
    const TAB_LABELS = { football:"足球联赛", nba:"NBA", comprehensive:"综合体育", cups:"国家队" };
    const ALL_REFRESH_TASKS = [
      { name:"英超", run:loadEPL, statusId:"epl-status" },
      { name:"西甲", run:loadLaLiga, statusId:"laliga-status" },
      { name:"意甲", run:loadSerieA, statusId:"serie-status" },
      { name:"德甲", run:loadBundesliga, statusId:"bundesliga-status" },
      { name:"法甲", run:loadLigue1, statusId:"ligue1-status" },
      { name:"欧战", run:loadUEFA, statusId:"uefa-status" },
      { name:"意大利国家队", run:loadItaly, statusId:"italy-status" },
      { name:"TTBL", run:loadTTBL, statusId:"ttbl-status" },
      { name:"U17", run:loadU17, statusId:"u17-status" },
      { name:"NBA", run:loadNBA, statusId:"nba-status" },
      { name:"天气", run:loadWeather, statusId:"weather-status" }
    ];
    const TAB_TASKS = {
      football:ALL_REFRESH_TASKS.slice(0,6),
      nba:[ALL_REFRESH_TASKS[9]],
      comprehensive:[ALL_REFRESH_TASKS[7]],
      cups:ALL_REFRESH_TASKS.slice(6,7).concat(ALL_REFRESH_TASKS.slice(8,9))
    };
    let activeTab = "football";
    let refreshing = false;
    let lastRefreshSummary = null;
    const loadedTabs = new Map();
    const inFlightTasks = new Map();
    function markLastChecked() {
      $("last-updated").textContent = new Intl.DateTimeFormat("zh-CN",{timeZone:TZ,hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date());
    }
    function updateGlobalSummary() {
      if (!lastRefreshSummary) return;
      const failedSet = new Set(lastRefreshSummary.failedNames || []);
      const notes = [];
      const weatherLabel = $("weather-status")?.textContent || "";
      const ttblLabel = $("ttbl-status")?.textContent || "";
      if (lastRefreshSummary.scope.includes("综合体育") || lastRefreshSummary.scope.includes("全部")) {
        if ($("ttbl-status")?.classList.contains("error")) failedSet.add("TTBL");
      }
      if (/快照|备用快照/.test(weatherLabel)) notes.push("天气含快照");
      if (/快照/.test(ttblLabel)) notes.push("TTBL 含快照");
      if (ttblLivePending || /正在尝试实时更新/.test(ttblLabel)) notes.push("TTBL 实时查询中");
      const checked = lastRefreshSummary.checked;
      const failed = [...failedSet];
      const success = Math.max(0,checked - failed.length);
      const message = `${lastRefreshSummary.scope}检查完成：${success}/${checked} 项请求正常${failed.length ? `；需重试：${failed.join("、")}` : ""}${notes.length ? `；${notes.join("；")}` : ""}`;
      $("global-status").textContent = message;
    }
    function runModuleTask(task) {
      if (inFlightTasks.has(task.name)) return inFlightTasks.get(task.name);
      const promise = Promise.resolve().then(task.run).finally(() => inFlightTasks.delete(task.name));
      inFlightTasks.set(task.name,promise);
      return promise;
    }
    async function runTaskSet(tasks, scope) {
      const results = await Promise.allSettled(tasks.map((task) => runModuleTask(task).then((result) => { applyFavoritesFilter(); return result; })));
      const failedNames = results.flatMap((result,index) => {
        const status = $(tasks[index].statusId);
        const hasPartialError = status?.classList.contains("error") || /部分失败|更新失败/.test(status?.textContent || "");
        return result.status === "rejected" || hasPartialError ? [tasks[index].name] : [];
      });
      lastRefreshSummary = { scope, checked:tasks.length, failedNames };
      markLastChecked();
      updateGlobalSummary();
      return results;
    }
    async function refreshFootballLiveScores() {
      if (document.hidden || activeTab !== "football") return;
      const rows = [...document.querySelectorAll(".round-match[data-league][data-event-id]")];
      const now = Date.now();
      const leagues = [...new Set(rows.filter((row) => row.dataset.state === "in" || (row.dataset.state === "pre" && Number(row.dataset.startMs) > now && Number(row.dataset.startMs) - now < 4 * 3600_000)).map((row) => row.dataset.league).filter(Boolean))];
      if (!leagues.length) return;
      const dates = [dateKey(),shiftDateKey(dateKey(),-1)];
      await Promise.allSettled(leagues.map(async (league) => {
        const settled = await Promise.allSettled(dates.map((day) => fetchJSON(`${ESPN}/site/v2/sports/soccer/${league}/scoreboard?dates=${day}&limit=100`)));
        const events = new Map();
        settled.forEach((result) => { if (result.status === "fulfilled") (result.value.events || []).forEach((event) => events.set(String(event.id),event)); });
        rows.filter((row) => row.dataset.league === league).forEach((row) => {
          const raw = events.get(row.dataset.eventId);
          if (raw) row.outerHTML = roundMatchRow(parseEvent(raw),league);
        });
      }));
      applyFavoritesFilter();
      markLastChecked();
    }
    async function loadTab(name, { force = false } = {}) {
      if (!TAB_NAMES.includes(name)) return;
      const lastLoaded = loadedTabs.get(name) || 0;
      if (!force && Date.now() - lastLoaded < 5 * 60_000) return;
      const tasks = TAB_TASKS[name];
      $("global-status").textContent = `正在加载${TAB_LABELS[name]}分区…`;
      const results = await runTaskSet(tasks,`${TAB_LABELS[name]}分区`);
      loadedTabs.set(name,Date.now());
      if (name === activeTab) applyFavoritesFilter();
      return results;
    }
    function clearDataCaches() {
      [LEAGUE_DATA_CACHE,SCOREBOARD_DAY_CACHE,EURO_SCHEDULE_CACHE].forEach((cache) => Object.keys(cache).forEach((key) => delete cache[key]));
      NBA_SCOREBOARD_CACHE.clear();
      NBA_SCHEDULE_CACHE.clear();
    }
    async function refreshAll(force = true) {
      if (refreshing) return;
      refreshing = true;
      const button = $("refresh-all");
      button.disabled = true; button.classList.add("loading"); button.querySelector("span").textContent = "正在更新";
      $("global-status").textContent = "正在读取公开数据…";
      if (force) clearDataCaches();
      const results = await runTaskSet(ALL_REFRESH_TASKS,"全部模块");
      TAB_NAMES.forEach((name) => loadedTabs.set(name,Date.now()));
      updateGlobalSummary();
      button.disabled = false; button.classList.remove("loading"); button.querySelector("span").textContent = "立即刷新"; refreshing = false;
    }
    function switchTab(name, { focus = false, load = true } = {}) {
      if (!TAB_NAMES.includes(name)) return;
      activeTab = name;
      document.querySelectorAll(".tab-pane").forEach((pane) => {
        const on = pane.dataset.tab === name;
        pane.classList.toggle("active",on); pane.hidden = !on;
      });
      document.querySelectorAll(".tab-btn").forEach((button) => {
        const on = button.dataset.tab === name;
        button.classList.toggle("active",on); button.setAttribute("aria-selected",String(on)); button.tabIndex = on ? 0 : -1;
        if (focus && on) button.focus();
      });
      try { localStorage.setItem("dash-active-tab",name); } catch {}
      if (load) loadTab(name);
    }
    document.querySelectorAll(".tab-btn").forEach((button) => {
      button.addEventListener("click",() => switchTab(button.dataset.tab));
      button.addEventListener("keydown",(event) => {
        const current = TAB_NAMES.indexOf(button.dataset.tab);
        let next = null;
        if (event.key === "ArrowRight") next = (current + 1) % TAB_NAMES.length;
        if (event.key === "ArrowLeft") next = (current - 1 + TAB_NAMES.length) % TAB_NAMES.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = TAB_NAMES.length - 1;
        if (next != null) { event.preventDefault(); switchTab(TAB_NAMES[next],{focus:true}); }
      });
    });
    let initialTab = "football";
    try { const saved = localStorage.getItem("dash-active-tab"); if (TAB_NAMES.includes(saved)) initialTab = saved; } catch {}
    switchTab(initialTab,{load:false});

    ["nba-east","nba-west"].forEach((id) => {
      $(id).addEventListener("click",(event) => {
        const cell = event.target.closest && event.target.closest("[data-nba-team]");
        if (cell && cell.dataset.nbaTeam) openNBASalary(cell.dataset.nbaTeam);
      });
      $(id).addEventListener("keydown",(event) => {
        if ((event.key === "Enter" || event.key === " ") && event.target.matches && event.target.matches("[data-nba-team]") && event.target.dataset.nbaTeam) { event.preventDefault(); openNBASalary(event.target.dataset.nbaTeam); }
      });
    });
    $("sm-close").addEventListener("click",closeNBASalary);
    $("sm-backdrop").addEventListener("click",closeNBASalary);
    $("st-close").addEventListener("click",closeStandingsModal);
    $("st-backdrop").addEventListener("click",closeStandingsModal);
    document.addEventListener("click",(event) => {
      const favorite = event.target.closest("[data-favorite-team]");
      if (favorite) {
        event.preventDefault();
        const id = favorite.dataset.favoriteTeam;
        if (favoriteTeamIds.has(id)) favoriteTeamIds.delete(id); else favoriteTeamIds.add(id);
        try { localStorage.setItem(FAVORITES_KEY,JSON.stringify([...favoriteTeamIds])); } catch {}
        syncFavoriteButtons(); applyFavoritesFilter();
        return;
      }
      if (event.target.closest("#favorites-filter")) {
        if (!favoriteTeamIds.size) { $("global-status").textContent = "先在积分榜中点球队旁的 ☆ 添加关注球队。"; return; }
        favoritesOnly = !favoritesOnly; applyFavoritesFilter(); return;
      }
      const card = event.target.closest(".game-card[data-event]");
      if (card) openNBABoxModal(card.dataset.event);
    });
    $("refresh-all").addEventListener("click",() => refreshAll(true));
    $("nba-prev-day").addEventListener("click",() => selectNBADate(shiftDateKey(nbaSelectedDate,-1)));
    $("nba-next-day").addEventListener("click",() => selectNBADate(shiftDateKey(nbaSelectedDate,1)));
    $("nba-today").addEventListener("click",() => selectNBADate(dateKey()));

    document.addEventListener("keydown",(event) => {
      const activeDialog = ["salary-modal","standings-modal"].map($).find((modal) => modal && !modal.hidden);
      if (activeDialog && event.key === "Escape") {
        event.preventDefault();
        if (activeDialog.id === "salary-modal") closeNBASalary(); else closeStandingsModal();
        return;
      }
      if (activeDialog && event.key === "Tab") {
        const focusable = [...activeDialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter((el) => !el.hidden);
        if (!focusable.length) { event.preventDefault(); return; }
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
      const card = event.target.closest?.(".game-card[data-event]");
      if (card && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); openNBABoxModal(card.dataset.event); }
    });

    const REMINDER_ENABLED_KEY = "matchday-favorite-reminders-v1";
    const REMINDERS_SENT_KEY = "matchday-reminders-sent-v1";
    let remindersEnabled = false;
    let sentReminderKeys = new Set();
    try {
      remindersEnabled = localStorage.getItem(REMINDER_ENABLED_KEY) === "true";
      sentReminderKeys = new Set(JSON.parse(localStorage.getItem(REMINDERS_SENT_KEY) || "[]"));
    } catch {}
    function updateReminderButton() {
      const button = $("reminder-toggle");
      const supported = "Notification" in window && window.isSecureContext;
      button.disabled = !supported;
      if (!supported) { button.textContent = "提醒需安全页面"; button.title = "请通过 HTTPS 网站打开，或使用支持通知的安全环境"; return; }
      const enabled = remindersEnabled && Notification.permission === "granted";
      button.textContent = enabled ? "关注提醒已开启" : "开启关注提醒";
      button.setAttribute("aria-pressed",String(enabled));
      button.title = enabled ? "关闭关注球队的赛前提醒" : "点击后才会申请浏览器通知权限";
    }
    async function toggleFavoriteReminders() {
      if (!("Notification" in window) || !window.isSecureContext) { $("global-status").textContent = "浏览器通知需要 HTTPS 或受信任的本地环境。"; return; }
      if (remindersEnabled && Notification.permission === "granted") {
        remindersEnabled = false;
        try { localStorage.setItem(REMINDER_ENABLED_KEY,"false"); } catch {}
        updateReminderButton(); return;
      }
      const permission = await Notification.requestPermission();
      remindersEnabled = permission === "granted";
      try { localStorage.setItem(REMINDER_ENABLED_KEY,String(remindersEnabled)); } catch {}
      updateReminderButton();
      if (!remindersEnabled) $("global-status").textContent = permission === "denied" ? "浏览器未授予通知权限，关注提醒未开启。" : "未授予通知权限，关注提醒未开启。";
    }
    function checkFavoriteReminders() {
      if (!remindersEnabled || !favoriteTeamIds.size || !("Notification" in window) || Notification.permission !== "granted") return;
      const now = Date.now();
      document.querySelectorAll("[data-match-teams][data-start-ms]").forEach((match) => {
        const start = Number(match.dataset.startMs);
        if (!Number.isFinite(start) || start <= now || start - now > 15 * 60_000) return;
        const teams = String(match.dataset.matchTeams || "").split(",").filter(Boolean);
        if (!teams.some(isFavoriteTeam)) return;
        const key = `${teams.sort().join(",")}@${start}`;
        if (sentReminderKeys.has(key)) return;
        const title = match.textContent.replace(/\s+/g," ").trim().slice(0,100) || "关注球队比赛即将开始";
        try {
          new Notification("关注球队比赛即将开始",{ body:title });
          sentReminderKeys.add(key);
          while (sentReminderKeys.size > 200) sentReminderKeys.delete(sentReminderKeys.values().next().value);
          localStorage.setItem(REMINDERS_SENT_KEY,JSON.stringify([...sentReminderKeys]));
        } catch { remindersEnabled = false; updateReminderButton(); }
      });
    }
    $("reminder-toggle").addEventListener("click",toggleFavoriteReminders);
    updateReminderButton();

    const updateClock = () => updateCountdown();
    updateClock(); setInterval(updateClock,1000);
    renderSnooker();
    $("snooker-status").textContent = `人工快照 · ${snapshotAgeLabel("2026-12-07")}`;
    applyFavoritesFilter();
    runTaskSet(TAB_TASKS[initialTab].concat(ALL_REFRESH_TASKS[10]),`${TAB_LABELS[initialTab]}分区与天气`).then(() => {
      loadedTabs.set(initialTab,Date.now());
    });
    setInterval(refreshNBALiveScores,60_000);
    setInterval(refreshFootballLiveScores,120_000);
    setInterval(checkFavoriteReminders,60_000);
    document.addEventListener("visibilitychange",() => { if (!document.hidden) { refreshNBALiveScores(); refreshFootballLiveScores(); } });
