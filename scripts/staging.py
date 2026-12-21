"""Blocking for staged episodes: walk paths around furniture and people, walk timing, checks.

The floor plan of each set lives in engine/stage_layout.json. Before rendering, `annotate()` gives
every character who walks in a beat a world-space `path` (list of [x, z]) that goes around set
obstacles and the other characters, and a `move_dur` from the path length at a natural walking
speed. The beat is stretched (`min_duration`) so nobody is still walking when the next beat cuts.

    python scripts/staging.py check episodes/tnn01-la-thu-gui-ba-lan.json
"""
from __future__ import annotations

import heapq
import json
import math
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

STUDIO_ROOT = Path(__file__).resolve().parent.parent
LAYOUT = json.loads((STUDIO_ROOT / "engine" / "stage_layout.json").read_text(encoding="utf-8"))
SLOTS: Dict[str, Tuple[float, float]] = {k: tuple(v) for k, v in LAYOUT["slots"].items()}
BODY_R = float(LAYOUT.get("body_radius", 0.24))
WALK_SPEED = float(LAYOUT.get("walk_speed", 0.95))
START_STOP = 0.35  # extra seconds to get going and to stop
SETTLE = 0.25  # the walk ends this long before the beat cuts
CROWD = 0.5  # two people standing closer than this overlap

Pt = Tuple[float, float]


# ---------------------------------------------------------------- geometry


def _poses(st: dict) -> set:
    """Every pose a character takes in a beat: "pose" is a name or [[t, name], ...]."""
    p = st.get("pose")
    if isinstance(p, list):
        return {k[1] for k in p if isinstance(k, list) and len(k) > 1}
    return {p}

def _rect_poly(cx: float, cz: float, w: float, d: float, rot: float, grow: float) -> List[Pt]:
    hw, hd = w / 2 + grow, d / 2 + grow
    c, s = math.cos(rot), math.sin(rot)
    pts = []
    for lx, lz in ((-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)):
        # three.js rotation.y: x' = x cos + z sin, z' = -x sin + z cos
        pts.append((cx + lx * c + lz * s, cz - lx * s + lz * c))
    return pts


def _circle_poly(cx: float, cz: float, r: float, grow: float, n: int = 12) -> List[Pt]:
    rr = (r + grow) / math.cos(math.pi / n)  # polygon contains the circle
    return [(cx + rr * math.cos(2 * math.pi * i / n), cz + rr * math.sin(2 * math.pi * i / n)) for i in range(n)]


def _poly(ob: Dict[str, Any], grow: float) -> List[Pt]:
    if "rect" in ob:
        return _rect_poly(*ob["rect"], grow)
    return _circle_poly(*ob["circle"], grow)


def _inside(p: Pt, poly: List[Pt]) -> bool:
    x, z = p
    hit = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, zi = poly[i]
        xj, zj = poly[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi:
            hit = not hit
        j = i
    return hit


def _cross(o: Pt, a: Pt, b: Pt) -> float:
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def _segs_cross(a: Pt, b: Pt, c: Pt, d: Pt) -> bool:
    d1, d2 = _cross(c, d, a), _cross(c, d, b)
    d3, d4 = _cross(a, b, c), _cross(a, b, d)
    return (d1 * d2 < -1e-12) and (d3 * d4 < -1e-12)


def _seg_hits(a: Pt, b: Pt, poly: List[Pt]) -> bool:
    for i in range(len(poly)):
        if _segs_cross(a, b, poly[i], poly[(i + 1) % len(poly)]):
            return True
    mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    return _inside(mid, poly)


def _length(path: List[Pt]) -> float:
    return sum(math.dist(path[i], path[i + 1]) for i in range(len(path) - 1))


def plan_path(start: Pt, goal: Pt, blockers: List[List[Pt]], nodes_from: List[List[Pt]]) -> List[Pt]:
    """Shortest path from start to goal that stays out of every blocker polygon.

    `blockers` are obstacles grown by the walker's radius; `nodes_from` are the same obstacles
    grown a little more, whose corners are the waypoints (so a corner never touches a blocker).
    A blocker that contains the start or the goal is ignored for this walk.
    """
    active = [p for p in blockers if not _inside(start, p) and not _inside(goal, p)]
    if not any(_seg_hits(start, goal, p) for p in active):
        return [start, goal]
    keep = [i for i, p in enumerate(blockers) if p in active]
    nodes: List[Pt] = [start, goal]
    for i in keep:
        for q in nodes_from[i]:
            if not any(_inside(q, p) for p in active):
                nodes.append(q)
    # Dijkstra on the visibility graph
    n = len(nodes)
    dist = [math.inf] * n
    prev = [-1] * n
    dist[0] = 0.0
    heap = [(0.0, 0)]
    while heap:
        d, i = heapq.heappop(heap)
        if d > dist[i]:
            continue
        if i == 1:
            break
        for j in range(n):
            if j == i:
                continue
            nd = d + math.dist(nodes[i], nodes[j])
            if nd < dist[j] and not any(_seg_hits(nodes[i], nodes[j], p) for p in active):
                dist[j] = nd
                prev[j] = i
                heapq.heappush(heap, (nd, j))
    if prev[1] == -1:
        return [start, goal]  # boxed in: walk straight (check() reports it)
    out = [nodes[1]]
    k = 1
    while prev[k] != -1:
        k = prev[k]
        out.append(nodes[k])
    return out[::-1]


# ---------------------------------------------------------------- episode blocking

def _cast_slots(episode: Dict[str, Any]) -> Dict[str, str]:
    return {cid: c["slot"] for cid, c in (episode.get("cast") or {}).items() if isinstance(c, dict) and c.get("slot")}


def _world(slot: str, st: Dict[str, Any]) -> Pt:
    sx, sz = SLOTS.get(slot, SLOTS["left"])
    return (round(sx + float(st.get("x", 0) or 0), 4), round(sz + float(st.get("z", 0) or 0), 4))


def _set_obstacles(set_id: str, props: List[str]) -> List[Dict[str, Any]]:
    spec = LAYOUT["sets"].get(set_id) or {}
    return [
        ob
        for ob in spec.get("obstacles", [])
        if not (ob.get("unless") and ob["unless"] in props) and not (ob.get("only_with") and ob["only_with"] not in props)
    ]


# poses where two people are meant to stand closer than CROWD (a hug)
CONTACT_POSES = {"hug"}


def annotate(episode: Dict[str, Any], log=print) -> List[str]:
    """Adds `path` / `move_dur` to walking characters and stretches beats. Returns warnings."""
    slots = _cast_slots(episode)
    if not slots or episode.get("staging") not in ("facing", "world"):
        return []
    warnings: List[str] = []
    last: Dict[str, Dict[str, Any]] = {}
    last_set: Optional[str] = None
    for bi, beat in enumerate(episode["beats"]):
        set_id = beat.get("set") or episode.get("set") or "cafe"
        set_changed = last_set is not None and set_id != last_set
        props = list(beat.get("props") or [])
        bounds = (LAYOUT["sets"].get(set_id) or {}).get("bounds")
        where = f"beat {bi + 1} '{beat.get('id')}'"

        # where everyone starts and ends this beat
        moves: Dict[str, Tuple[Pt, Pt, bool]] = {}
        rest: Dict[str, Pt] = {}
        for cid, slot in slots.items():
            st = beat.get(cid) or {}
            if st.get("hidden"):
                continue
            end = _world(slot, st)
            prev_st = last.get(cid, {})
            # "restart": true lets a character start again from "from" after a cut (a time skip)
            walks_in = bool(st.get("from")) and (set_changed or bi == 0 or prev_st.get("hidden", cid not in last) or bool(st.get("restart")))
            if walks_in:
                start = _world(slot, {**st, **st["from"]})
            elif set_changed or bi == 0:
                start = end
            else:
                start = _world(slot, prev_st) if not prev_st.get("hidden", cid not in last) else end
                if prev_st.get("hidden", cid not in last) and not set_changed and bi > 0:
                    warnings.append(f"{where}: {cid} appears out of nowhere (give it 'from' to walk in)")
            rest[cid] = end
            if math.dist(start, end) > 0.02:
                moves[cid] = (start, end, walks_in)

        static_people = {cid: p for cid, p in rest.items() if cid not in moves}
        obstacles = _set_obstacles(set_id, props)
        longest = 0.0
        for cid, (start, end, _) in moves.items():
            st = beat[cid]
            if st.get("on_stairs"):
                path = [start, end]
            else:
                obs = [ob for ob in obstacles if ob.get("owner") != cid]
                blockers = [_poly(ob, BODY_R) for ob in obs]
                nodes_from = [_poly(ob, BODY_R + 0.06) for ob in obs]
                for other, p in static_people.items():
                    if other == cid:
                        continue
                    blockers.append(_circle_poly(p[0], p[1], BODY_R, BODY_R))
                    nodes_from.append(_circle_poly(p[0], p[1], BODY_R, BODY_R + 0.08, n=8))
                # `via`: points the walk must pass, e.g. the middle of a doorway the big head has to clear
                stops = [start] + [_world(slots[cid], {"x": v[0], "z": v[1]}) for v in st.get("via") or []] + [end]
                path = [start]
                for a_, b_ in zip(stops, stops[1:]):
                    path += plan_path(a_, b_, blockers, nodes_from)[1:]
                for poly, ob in zip(blockers, obs):
                    for i in range(len(path) - 1):
                        if _seg_hits(path[i], path[i + 1], poly) and not _inside(start, poly) and not _inside(end, poly):
                            warnings.append(f"{where}: {cid} cannot get around the {ob.get('name', 'obstacle')}")
                            break
            length = _length(path)
            speed = float(st.get("speed") or WALK_SPEED)
            # "walk_on": already walking when the shot opens and still walking at the cut
            walk_on = bool(st.get("walk_on"))
            auto = length / speed + (0 if walk_on else START_STOP)
            dur = float(st["move_dur"]) if st.get("move_dur") else auto
            if st.get("move_dur") and length / max(0.1, dur) > speed * 1.6 and not st.get("on_stairs"):
                warnings.append(f"{where}: {cid} rushes {length:.1f}m in {dur:.1f}s (natural walk: {auto:.1f}s)")
            st["path"] = [[round(x, 3), round(z, 3)] for x, z in path]
            st["move_dur"] = round(dur, 3)
            if not walk_on:
                longest = max(longest, float(st.get("move_delay") or 0) + dur)
            if log:
                log(f"      [walk] {where}: {cid} {length:.2f}m in {dur:.2f}s via {len(path) - 2} turn(s)")

        if longest:
            need = round(longest + SETTLE, 3)
            if need > float(beat.get("min_duration", 1.8)):
                beat["min_duration"] = need

        # standing checks
        names = sorted(rest)
        for i in range(len(names)):
            for j in range(i + 1, len(names)):
                a, b = names[i], names[j]
                touching = (_poses(beat[a]) | _poses(beat[b])) & CONTACT_POSES
                if math.dist(rest[a], rest[b]) < CROWD and not touching:
                    warnings.append(f"{where}: {a} and {b} stand inside each other")
        for cid, p in rest.items():
            for ob in obstacles:
                if ob.get("owner") == cid:
                    continue
                if _inside(p, _poly(ob, BODY_R * 0.6)):
                    warnings.append(f"{where}: {cid} stands inside the {ob.get('name', 'obstacle')}")
            if bounds and cid not in moves:
                (x0, x1), (z0, z1) = bounds["x"], bounds["z"]
                if not (x0 <= p[0] <= x1 and z0 <= p[1] <= z1):
                    warnings.append(f"{where}: {cid} stands off the floor at ({p[0]:.2f}, {p[1]:.2f})")

        for cid in slots:
            last[cid] = beat.get(cid) or {"hidden": True}
        last_set = set_id
    return warnings


def main() -> None:
    if len(sys.argv) < 3 or sys.argv[1] != "check":
        print(__doc__)
        sys.exit(1)
    ep = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    warnings = annotate(ep)
    for w in warnings:
        print(f"WARN {w}")
    print("OK" if not warnings else f"{len(warnings)} warning(s)")


if __name__ == "__main__":
    main()
