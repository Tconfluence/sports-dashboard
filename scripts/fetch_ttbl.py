#!/usr/bin/env python3
"""TTBL 数据泵：服务端直连德甲乒乓球联赛官网（www.ttbl.de），解析页面内嵌的
__NEXT_DATA__ 结构化数据，生成 ttbl-data.json 提交进仓库，供看板页面同源读取。

背景：TTBL 官网未开放 CORS，看板原通过公共代理读取 _next/data 接口，
2026-12 起公共代理全部失效/限流，导致看板数据长期停留在旧快照。
改为 GitHub Actions 定时（每 2 小时）运行本脚本刷新数据，无 CORS 问题。

输出 ttbl-data.json 的结构与看板 src/js/07-ttbl.js 的渲染函数约定一致：
{
  "generatedAt": "北京时间 ISO8601",
  "season": "2026-2027",
  "next":     {home, away, homeId, awayId, timeStamp(秒), gameday, venue} | null,
  "upcoming": [ 同上（最早一个含未来场次的轮次全部比赛）],
  "last":     { 同上 + homeGames..awayBalls, games:[{index,homePlayer,awayPlayer,homeSets,awaySets,sets,inactive}] } | null,
  "ranks":    {gameday, teams:[...], players:[{n,c,t,w,l,r}]}
}
"""
from __future__ import annotations

import json
import re
import sys
import time
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "ttbl-data.json"
BASE = "https://www.ttbl.de"
DUS_ID = "51a2bbfe-4158-447c-8515-53c830df44a8"  # Borussia Düsseldorf（樊振东所在队）
CUTOFF_MS = 3 * 3600 * 1000  # 开球 3 小时内仍视为「下一场」
MAX_GAMEDAY = 22

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 sports-dashboard-data-pump"}


def get(url: str) -> str:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", "replace")


def page_props(html: str) -> dict:
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)</script>', html)
    if not m:
        raise RuntimeError("__NEXT_DATA__ not found")
    return json.loads(m.group(1))["props"]["pageProps"]


def current_season() -> str:
    now = datetime.now(timezone(timedelta(hours=8)))  # 北京时间
    y = now.year if now.month >= 8 else now.year - 1
    return f"{y}-{y + 1}"


def txt(v) -> str:
    return str(v).strip() if v is not None else ""


def normalize_team(t: dict) -> dict:
    return {
        "id": t.get("id"),
        "name": (t.get("seasonTeam") or {}).get("name") or t.get("name") or "",
        "rank": t.get("rank"),
        "plusPoints": t.get("plusPoints"),
        "minusPoints": t.get("minusPoints"),
        "matchCount": t.get("matchCount"),
        "matchWins": t.get("matchWins"),
        "matchLosses": t.get("matchLosses"),
        "gameWins": t.get("gameWins"),
        "gameLosses": t.get("gameLosses"),
    }


def normalize_match(m: dict, gameday: int, team_names: dict) -> dict:
    venue = m.get("venue")
    venue_name = venue.get("name") if isinstance(venue, dict) else venue
    home_id, away_id = m.get("homeTeamId"), m.get("awayTeamId")
    return {
        "home": team_names.get(home_id) or "",
        "away": team_names.get(away_id) or "",
        "homeId": home_id,
        "awayId": away_id,
        "timeStamp": m.get("timeStamp"),
        "gameday": gameday,
        "venue": venue_name or "",
        "matchState": m.get("matchState") or "",
        "homeGames": m.get("homeGames"),
        "awayGames": m.get("awayGames"),
    }


def normalize_player(p: dict, order: int) -> dict:
    sp = p.get("seasonPlayer") or {}
    name = f"{txt(sp.get('firstName'))} {txt(sp.get('lastName'))}".strip()
    return {
        "n": name,
        "c": sp.get("nationality"),
        "t": p.get("leagueTeamId"),
        "w": p.get("gameWins") or 0,
        "l": p.get("gameLosses") or 0,
        "r": p.get("rank") or order,
    }


def match_detail(season: str, gameday: int, match_id: str) -> dict | None:
    try:
        sm = page_props(get(f"{BASE}/bundesliga/gameday/{season}/{gameday}/{match_id}")).get("selectedMatch")
    except Exception as exc:  # 单场详情失败不拖垮整体
        print(f"  ! detail {match_id} failed: {exc}", file=sys.stderr)
        return None
    if not sm:
        return None
    games = []
    for g in sm.get("games") or []:
        inactive = g.get("gameState") == "Inactive" or (not g.get("homePlayer") and not g.get("awayPlayer"))
        sets = []
        for j in range(1, 6):
            h, a = g.get(f"set{j}HomeScore"), g.get(f"set{j}AwayScore")
            if h is not None or a is not None:
                sets.append([h, a])
        hp, ap = g.get("homePlayer") or {}, g.get("awayPlayer") or {}
        games.append({
            "index": g.get("index"),
            "inactive": inactive,
            "homePlayer": "双打" if inactive else f"{txt(hp.get('firstName'))} {txt(hp.get('lastName'))}".strip(),
            "awayPlayer": "未进行" if inactive else f"{txt(ap.get('firstName'))} {txt(ap.get('lastName'))}".strip(),
            "homeSets": g.get("homeSets"),
            "awaySets": g.get("awaySets"),
            "sets": sets,
        })
    home = sm.get("homeTeam") or {}
    away = sm.get("awayTeam") or {}
    return {
        "home": home.get("name") or "",
        "away": away.get("name") or "",
        "homeId": home.get("id") or sm.get("homeTeamId"),
        "awayId": away.get("id") or sm.get("awayTeamId"),
        "timeStamp": sm.get("timeStamp"),
        "venue": "",
        "homeGames": sm.get("homeGames"),
        "awayGames": sm.get("awayGames"),
        "homeSets": sm.get("homeSets"),
        "awaySets": sm.get("awaySets"),
        "homeBalls": sm.get("homeBalls"),
        "awayBalls": sm.get("awayBalls"),
        "games": games,
    }


def main() -> int:
    season = current_season()
    print(f"season={season}")

    # 1) 积分榜 + 球员榜（页面 HTML 内嵌 __NEXT_DATA__，与 _next/data 路由的怪癖无关）
    ranking_pp = page_props(get(f"{BASE}/bundesliga/ranking/all/single"))
    raw_teams = ranking_pp.get("teams") or []
    raw_players = ranking_pp.get("players") or []
    if not raw_teams or not raw_players:
        raise RuntimeError("ranking data empty")
    teams = [normalize_team(t) for t in raw_teams]
    team_names = {t["id"]: t["name"] for t in teams}
    players = [normalize_player(p, i + 1) for i, p in enumerate(raw_players)]
    # 轮次：积分榜页面没有 selectedGameday，用球队最大已赛场次推断
    gameday = max((t.get("matchCount") or 0) for t in teams) or None
    print(f"ranking: {len(teams)} teams, {len(players)} players, gameday~={gameday}")

    # 2) 赛程：当前轮 + 下一轮 + 上一轮（上一轮兜底「上一场完赛」），保留原始 matches 以便取 match id
    cur_pp = page_props(get(f"{BASE}/bundesliga/gameschedule/current/current/all"))
    cur_gd = int((cur_pp.get("selectedGameday") or {}).get("index") or gameday or 1)
    raw_rounds: dict[int, list] = {}
    for gd in {cur_gd - 1, cur_gd, cur_gd + 1}:
        if not (1 <= gd <= MAX_GAMEDAY):
            continue
        try:
            pp = cur_pp if gd == cur_gd else page_props(get(f"{BASE}/bundesliga/gameschedule/{season}/{gd}/all"))
            raw_rounds[gd] = pp.get("matches") or []
        except Exception as exc:
            print(f"  ! schedule {gd} failed: {exc}", file=sys.stderr)
    rounds = {gd: [normalize_match(m, gd, team_names) for m in ms] for gd, ms in raw_rounds.items()}
    all_matches = [m for ms in rounds.values() for m in ms]
    print(f"schedule rounds: {sorted(rounds)}, total matches: {len(all_matches)}")

    now_ms = int(time.time() * 1000)
    cutoff = now_ms - CUTOFF_MS
    finished_re = re.compile(r"Finished|Completed", re.I)

    # 3) 下一场（杜塞尔多夫）与「下一轮」全量对阵
    dus_future = [m for m in all_matches
                  if (m["homeId"] == DUS_ID or m["awayId"] == DUS_ID)
                  and not finished_re.search(m["matchState"])
                  and m["timeStamp"] and m["timeStamp"] * 1000 > cutoff]
    dus_future.sort(key=lambda m: m["timeStamp"] or 0)
    next_match = dus_future[0] if dus_future else None
    future_rounds = sorted(gd for gd, ms in rounds.items()
                           if any(m["timeStamp"] and m["timeStamp"] * 1000 > cutoff
                                  and not finished_re.search(m["matchState"]) for m in ms))
    upcoming = sorted(rounds[future_rounds[0]], key=lambda m: m["timeStamp"] or 0) if future_rounds else []
    print(f"next: {next_match and (next_match['home'] + ' v ' + next_match['away'])}, upcoming round: {future_rounds[:1]}")

    # 4) 上一场完赛（杜塞尔多夫，含逐盘明细）
    last = None
    for gd in sorted(rounds, reverse=True):
        for raw in raw_rounds.get(gd, []):
            if (raw.get("homeTeamId") not in (DUS_ID, None)) and (raw.get("awayTeamId") not in (DUS_ID, None)):
                continue
            if raw.get("homeTeamId") != DUS_ID and raw.get("awayTeamId") != DUS_ID:
                continue
            if not finished_re.search(str(raw.get("matchState") or "")):
                continue
            last = match_detail(season, gd, raw["id"])
            if last and last.get("homeId") is None:
                last["homeId"], last["awayId"] = raw.get("homeTeamId"), raw.get("awayTeamId")
            if last and not last.get("timeStamp"):
                last["timeStamp"] = raw.get("timeStamp")
            break
        if last:
            break
    print(f"last: {last and (str(last.get('home')) + ' ' + str(last.get('homeGames')) + ':' + str(last.get('awayGames')) + ' ' + str(last.get('away')))}, games: {last and len(last.get('games') or [])}")

    # 5) 汇总输出
    bj = timezone(timedelta(hours=8))
    out = {
        "generatedAt": datetime.now(bj).isoformat(timespec="seconds"),
        "season": season,
        "next": next_match,
        "upcoming": upcoming,
        "last": last,
        "ranks": {"gameday": gameday, "teams": teams, "players": players},
    }
    tmp = OUT.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    tmp.replace(OUT)
    print(f"wrote {OUT} ({OUT.stat().st_size:,} bytes) at {out['generatedAt']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
