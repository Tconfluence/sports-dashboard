    // ---------- 下班倒计时：每天 17:30（北京时间） ----------
    const OFFWORK_HOUR = 17, OFFWORK_MINUTE = 30;
    const LUNAR_DAYS = ["初一","初二","初三","初四","初五","初六","初七","初八","初九","初十","十一","十二","十三","十四","十五","十六","十七","十八","十九","二十","廿一","廿二","廿三","廿四","廿五","廿六","廿七","廿八","廿九","三十"];
    function lunarText(date) {
      try {
        const parts = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", { timeZone:TZ, month:"long", day:"numeric" }).formatToParts(date);
        const month = parts.find((p) => p.type === "month")?.value || "";
        const day = Number(parts.find((p) => p.type === "day")?.value) || 1;
        return `${month}${LUNAR_DAYS[Math.min(30, Math.max(1, day)) - 1]}`;
      } catch { return "—"; }
    }
    function partsInBeijing(date) {
      const f = new Intl.DateTimeFormat("en-GB", { timeZone:TZ, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit", hour12:false });
      const p = Object.fromEntries(f.formatToParts(date).filter((x) => x.type !== "literal").map((x) => [x.type, x.value]));
      return { y:+p.year, m:+p.month, d:+p.day, h:+p.hour, mi:+p.minute, s:+p.second };
    }
    function updateCountdown() {
      const now = new Date();
      const b = partsInBeijing(now);
      const isAfter = b.h > OFFWORK_HOUR || (b.h === OFFWORK_HOUR && b.mi >= OFFWORK_MINUTE);
      // 以北京时间 17:30 构造目标时刻（UTC 减 8 小时），跨日由 Date.UTC 自动处理
      const targetParts = { y:b.y, m:b.m, d:isAfter ? b.d + 1 : b.d, h:OFFWORK_HOUR, mi:OFFWORK_MINUTE, s:0 };
      const utc = Date.UTC(targetParts.y, targetParts.m - 1, targetParts.d, targetParts.h - 8, targetParts.mi, targetParts.s);
      const remain = Math.max(0, Math.floor((utc - now.getTime()) / 1000));
      const hh = String(Math.floor(remain / 3600)).padStart(2,"0");
      const mm = String(Math.floor((remain % 3600) / 60)).padStart(2,"0");
      const ss = String(remain % 60).padStart(2,"0");
      $("countdown-time").textContent = `${hh}:${mm}:${ss}`;
      $("cd-date").textContent = new Intl.DateTimeFormat("zh-CN", { timeZone:TZ, month:"long", day:"numeric" }).format(now);
      $("cd-week").textContent = new Intl.DateTimeFormat("zh-CN", { timeZone:TZ, weekday:"long" }).format(now);
      $("cd-lunar").textContent = `农历 ${lunarText(now)}`;
      $("cd-clock").textContent = new Intl.DateTimeFormat("zh-CN", { timeZone:TZ, hour:"2-digit", minute:"2-digit", second:"2-digit", hour12:false }).format(now);
    }

    // ---------- 三城市天气（wttr.in，CORS 开放） ----------
    const WEATHER_SNAPSHOT = { harbin:{temp:-8,feels:-14,humidity:77,wind:12,code:"113",desc:"Sunny",max:-3,min:-8,date:"2026-12-01",observed:"01:30 AM"}, sanya:{temp:25,feels:27,humidity:80,wind:16,code:"176",desc:"Patchy rain nearby",max:28,min:23,date:"2026-12-01",observed:"01:31 AM"}, rongcheng:{temp:9,feels:7,humidity:48,wind:15,code:"122",desc:"Overcast",max:10,min:4,date:"2026-12-01",observed:"02:12 AM"} };
    const WEATHER_CITIES = [["哈尔滨","Harbin","harbin"],["三亚","Sanya","sanya"],["荣成","Rongcheng","rongcheng"]];
    const WEATHER_CN = { "113":"晴","116":"少云","119":"多云","122":"阴","143":"薄雾","176":"小雨","179":"中雨","182":"大雨","185":"暴雨","200":"雷阵雨","227":"阵雪","230":"中雪","248":"雾","263":"小雪","266":"中雪","281":"大雪","293":"冰雹" };
    const weatherIcon = (code) => ({ "113":"☀️","116":"🌤️","119":"⛅","122":"☁️","143":"🌫️","176":"🌦️","179":"🌧️","182":"🌧️","185":"⛈️","200":"⛈️","227":"🌨️","230":"❄️","248":"🌫️","263":"🌨️","266":"❄️","281":"❄️","293":"🧊" }[code] || "🌡️");
    function parseWeather(data) {
      const cc = data?.current_condition?.[0], day = data?.weather?.[0];
      if (!cc) return null;
      const num = (v) => Math.round(Number(v) || 0);
      return { temp:num(cc.temp_C), feels:num(cc.FeelsLikeC), humidity:num(cc.humidity), wind:num(cc.windspeedKmph),
        code:String(cc.weatherCode || ""), desc:(cc.weatherDesc?.[0]?.value || "").trim(),
        max:num(day?.maxtempC), min:num(day?.mintempC), date:day?.date || "", observed:cc.observation_time || "" };
    }
    function renderWeather(items, label) {
      $("weather-grid").innerHTML = WEATHER_CITIES.map(([cn,,key], i) => {
        const w = items[i];
        if (!w) return `<div class="weather-item"><div class="wi-city">${esc(cn)}</div><div class="wi-temp">--°</div><div class="wi-desc">暂不可用</div></div>`;
        const desc = WEATHER_CN[w.code] || w.desc || "—";
        return `<div class="weather-item" title="${esc(w.desc)}"><div class="wi-city">${weatherIcon(w.code)} ${esc(cn)}</div><div class="wi-temp">${w.temp}°</div><div class="wi-desc">${esc(desc)} · 体感 ${w.feels}°</div><div class="wi-extra">今日 ${w.min}~${w.max}° · 湿度 ${w.humidity}% · 风速 ${w.wind} km/h</div></div>`;
      }).join("");
      $("weather-status").textContent = label;
    }
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    async function fetchWeather(en) {
      // wttr.in 不支持额外查询参数（会 500），必须原样请求；偶发 429/5xx 重试一次。
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const data = await fetchJSON(`https://wttr.in/${en}?format=j1`, 15000, false);
          const parsed = parseWeather(data);
          if (parsed) return parsed;
        } catch { /* 继续重试 */ }
        if (attempt === 0) await sleep(700);
      }
      return null;
    }
    async function loadWeather() {
      // 先渲染已核实快照，保证任何网络环境（含预览面板 CSP 拦截）下都有数据，再尝试实时更新
      renderWeather(WEATHER_CITIES.map(([, , key]) => WEATHER_SNAPSHOT[key]), `快照 · ${snapshotAgeLabel(WEATHER_SNAPSHOT.harbin.date)} · 正在尝试实时`);
      // 串行请求，避免同一 IP 并发触发 wttr.in 限流
      const items = [];
      for (const [, en] of WEATHER_CITIES) {
        items.push(await fetchWeather(en));
        await sleep(300);
      }
      const liveCount = items.filter(Boolean).length;
      if (liveCount === 0) {
        renderWeather(WEATHER_CITIES.map(([, , key]) => WEATHER_SNAPSHOT[key]), `快照 · ${snapshotAgeLabel(WEATHER_SNAPSHOT.harbin.date)}（实时接口不可用）`);
        return 0;
      }
      // 部分失败时用已核实快照补齐，并在状态里说明，不把快照伪装成实时值
      renderWeather(
        items.map((w, i) => w || WEATHER_SNAPSHOT[WEATHER_CITIES[i][2]]),
        liveCount === WEATHER_CITIES.length ? "wttr.in · 实时数据" : `wttr.in · ${liveCount}/3 实时 · ${snapshotAgeLabel(WEATHER_SNAPSHOT.harbin.date)} 备用快照`
      );
      return liveCount;
    }

    // 网络诊断：记录最终失败的请求（路径 + 错误码），用于加载失败时向用户展示真实原因。最多保留 40 条。
    const NET_DIAG = [];
    const netDiagText = (start, limit = 3) => NET_DIAG.slice(start).map((d) => `${d.msg}（${d.url}）`).slice(0, limit).join("；");

    // 所有数据源共享一个小型并发闸门，避免五个联赛、NBA 与代理同时打满浏览器和公共接口。
    const MAX_NETWORK_CONCURRENCY = 8;
    let activeNetworkRequests = 0;
    const networkWaiters = [];
    async function acquireNetworkSlot() {
      if (activeNetworkRequests < MAX_NETWORK_CONCURRENCY) { activeNetworkRequests++; return; }
      await new Promise((resolve) => networkWaiters.push(resolve));
    }
    function releaseNetworkSlot() {
      const next = networkWaiters.shift();
      if (next) next(); else activeNetworkRequests = Math.max(0, activeNetworkRequests - 1);
    }
    async function limitedFetch(url, options, timeout) {
      await acquireNetworkSlot();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeout);
      try { return await fetch(url, { ...options, signal:controller.signal }); }
      finally { clearTimeout(timer); releaseNetworkSlot(); }
    }
    async function fetchJSON(url, timeout = 18000, cacheBust = true) {
      const attempt = async (target) => {
        const separator = target.includes("?") ? "&" : "?";
        // wttr.in 不支持额外查询参数（会返回 500），此类接口传 cacheBust=false
        const requestUrl = cacheBust ? `${target}${separator}_=${Date.now()}` : target;
        const response = await limitedFetch(requestUrl, { cache:"no-store", headers:{ "Accept":"application/json" } }, timeout);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
      };
      try {
        return await attempt(url);
      } catch (error) {
        // ESPN 主机被边缘节点拦截（403）或网络异常时，自动换到另一台 ESPN 主机重试一次；非 ESPN 请求照常抛错
        const isEspn = /^https:\/\/site\.[a-z]+\.api\.espn\.com\/apis/.test(url);
        const alt = isEspn ? ESPN_HOSTS.find((host) => !url.startsWith(host)) : null;
        const blocked = error.name === "TypeError" || /HTTP (403|429|5\d\d)/.test(String(error.message || ""));
        let finalError = error;
        if (alt && blocked) {
          try { return await attempt(url.replace(/^https:\/\/site\.[a-z]+\.api\.espn\.com\/apis/, alt)); }
          catch (fallbackError) { finalError = fallbackError; }
        }
        NET_DIAG.push({ url: String(url).replace(/^https:\/\/[^/]+/, "").slice(0, 90), msg: String(finalError.message || finalError).slice(0, 60) });
        if (NET_DIAG.length > 40) NET_DIAG.splice(0, NET_DIAG.length - 40);
        throw finalError;
      }
    }
    async function fetchText(url, timeout = 16000) {
      const separator = url.includes("?") ? "&" : "?";
      const response = await limitedFetch(`${url}${separator}_=${Date.now()}`, { cache:"no-store" }, timeout);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    }
    // 依次尝试多个公共只读代理；TTBL 官网未开放 CORS，需借助代理读取其 _next/data JSON。
    // 任一代理成功即返回；全部失败时由调用方回退到内置快照。
    const TTBL_LOCAL_PROXY_AVAILABLE = location.protocol === "http:" && ["localhost","127.0.0.1"].includes(location.hostname);
    const TTBL_PROXIES = [
      ...(TTBL_LOCAL_PROXY_AVAILABLE ? [(target) => `/ttbl-proxy?url=${encodeURIComponent(target)}`] : []),
      (target) => `https://api.cors.lol/?url=${encodeURIComponent(target)}`,
      (target) => `https://api.allorigins.win/get?url=${encodeURIComponent(target)}`,
      (target) => `https://api.allorigins.win/raw?url=${encodeURIComponent(target)}`,
      (target) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(target)}`
    ];
    async function getTTBLBuildId() {
      if (Date.now() - ttblBuildIdCache.checkedAt < 6 * 3600_000) return ttblBuildIdCache.id;
      const discoveryProxies = TTBL_LOCAL_PROXY_AVAILABLE ? [TTBL_PROXIES[0],TTBL_PROXIES[1]] : [TTBL_PROXIES[1],TTBL_PROXIES[0]];
      for (const makeURL of discoveryProxies) {
        try {
          let body = await fetchText(makeURL(`${TTBL}/bundesliga`),6000);
          try { const wrapper = JSON.parse(body); if (typeof wrapper.contents === "string") body = wrapper.contents; } catch {}
          const id = body.match(/"buildId"\s*:\s*"([A-Za-z0-9_-]+)"/)?.[1] || body.match(/\/_next\/data\/([A-Za-z0-9_-]+)\//)?.[1];
          if (id) { ttblBuildIdCache = { id, checkedAt:Date.now() }; return id; }
        } catch { /* 继续尝试另一个代理，最后回退到内置 build ID */ }
      }
      ttblBuildIdCache = { ...ttblBuildIdCache, checkedAt:Date.now() };
      return ttblBuildIdCache.id || TTBL_BUILD_ID_FALLBACK;
    }
    async function fetchTTBLJson(target, fast = false) {
      const timeout = fast ? 7000 : 15000;
      const proxies = fast
        ? (TTBL_LOCAL_PROXY_AVAILABLE ? [TTBL_PROXIES[0],TTBL_PROXIES[1],TTBL_PROXIES[2]] : [TTBL_PROXIES[1],TTBL_PROXIES[0],TTBL_PROXIES[2]])
        : TTBL_PROXIES;
      let lastError;
      for (const makeURL of proxies) {
        try {
          const text = await fetchText(makeURL(target), timeout);
          if (!text || /rate limit|error code|forbidden|corsfix_error/i.test(text.slice(0, 80))) throw new Error("proxy unavailable");
          let data;
          try { data = JSON.parse(text); } catch { throw new Error("bad json"); }
          // allorigins /get 把内容包在 contents 字符串里
          if (data && typeof data.contents === "string") data = JSON.parse(data.contents);
          if (data && (data.pageProps || data.props)) return data;
          throw new Error("unexpected payload");
        } catch (error) { lastError = error; }
      }
      throw lastError || new Error("all proxies failed");
    }
    function setStatus(id, text, state = "") {
      const el = $(id); el.textContent = text; el.className = `source-status ${state}`;
    }
    function errorHTML(message) { return `<div class="error-box">${esc(message)}<br>请检查网络后点击“立即刷新”。</div>`; }
    function emptyHTML(message) { return `<div class="empty">${esc(message)}</div>`; }
    function eventStatus(event) {
      const competition = event.competitions?.[0] || {};
      return event.status?.type || competition.status?.type || {};
    }
    function parseEvent(event) {
      const competition = event.competitions?.[0] || {};
      const teams = competition.competitors || [];
      const homeRaw = teams.find((x) => x.homeAway === "home") || teams[0] || {};
      const awayRaw = teams.find((x) => x.homeAway === "away") || teams[1] || {};
      const parseSide = (side) => { const rawScore = side.score; const score = rawScore && typeof rawScore === "object" ? (rawScore.displayValue ?? rawScore.value ?? "") : (rawScore ?? ""); return { id:side.id || side.team?.id, name:side.team?.displayName || "—", abbr:side.team?.abbreviation || "", logo:side.team?.logos?.[0]?.href || side.team?.logo || "", score }; };
      const status = eventStatus(event);
      return { id:event.id, date:event.date || competition.date, home:parseSide(homeRaw), away:parseSide(awayRaw), venue:competition.venue?.fullName || "", state:status.state || "pre", detail:status.shortDetail || status.description || "" };
    }
    // 由积分榜生成 球队ID -> 已赛场次 映射（全部球队，用于推算轮次）。
    function gamesPlayedMap(data) {
      const map = {};
      for (const entry of standingsEntries(data)) map[String(entry.team?.id)] = numericStat(entry, "gamesPlayed");
      return map;
    }
    // 原始比赛数据比分归一化：site.api 主机返回字符串，site.web.api 主机返回 {value, displayValue} 对象，统一成数值。
    const rawScoreNum = (v) => {
      const s = v && typeof v === "object" ? (v.displayValue ?? v.value) : v;
      const n = parseInt(s, 10);
      return Number.isFinite(n) ? n : NaN;
    };
    // 兼容联赛 / 欧战两种 standings 载荷结构：直挂 standings 或挂在第一个 children 下。
    const standingsEntries = (data) => {
      const fromChild = (data.children || []).find((item) => (item.standings || {}).entries)?.standings?.entries;
      return fromChild || data.standings?.entries || (data.children || []).flatMap((item) => (item.standings || {}).entries || []);
    };
    let modalReturnFocus = null;
    function openDialog(modalId, focusId) {
      const modal = $(modalId);
      if (modal.hidden) modalReturnFocus = document.activeElement;
      modal.hidden = false;
      document.body.classList.add("modal-open");
      $(focusId)?.focus();
    }
    function closeDialog(modalId) {
      $(modalId).hidden = true;
      if ($("salary-modal").hidden && $("standings-modal").hidden) {
        document.body.classList.remove("modal-open");
        if (modalReturnFocus?.isConnected) modalReturnFocus.focus();
        modalReturnFocus = null;
      }
    }
    function closeStandingsModal() { closeDialog("standings-modal"); }
