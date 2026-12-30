"""The small drawings beside each research post on /research/ and the homepage, one per post, drawn from what the study was about.

The data for each comes from bin/build_research_previews.py. A drawing has a few states, one per button. An element that
changes between states carries a list with one entry per state, applied by blog/assets/previews.js:
data-c (class), data-m (position, as a CSS transform) or data-t (text).
"""
import html
import json
import math

e = html.escape
at = lambda k, v: f' data-{k}="{e(json.dumps(v, ensure_ascii=False))}"'


def text(tag, values, s, cls=""):
    return f'<{tag}{f" class={chr(34)}{cls}{chr(34)}" if cls else ""}{at("t", values)}>{e(values[s])}</{tag}>'


def key(items):
    return '<p class="pv-key">' + "".join(f'<span><i class="{c}"></i>{e(n)}</span>' for c, n in items) + "</p>"


def notices(v, s):
    """Five small notices per model. Each coloured word is one error; the count is the average per notice times five."""
    out = ""
    for m in v["models"]:
        svg, pages, lines = "", 5, 8
        for p in range(pages):
            x0 = p * 43.5
            svg += f'<rect class="page" x="{x0 + .5}" y=".5" width="37" height="49" rx="2"/>'
            words = []
            for r in range(lines):
                x, k = x0 + 5, 0
                while x < x0 + 31:  # words of uneven length, the same on every load
                    w = min([5, 8, 4, 7, 6, 9][(p * 3 + r * 5 + k * 2) % 6], x0 + 33 - x)
                    words.append((x, 5.5 + r * 5.1, w)); x += w + 2; k += 1
            # spread the page's errors over its words: planted ones first, then the ones the loop added
            order = sorted(range(len(words)), key=lambda i: (i * 11 + p * 5) % len(words))
            slot = {i: n for n, i in enumerate(order)}
            for i, (x, y, w) in enumerate(words):
                n = slot[i] * pages + p  # this word's place in the queue across all five pages
                cls = ["old" if n < old else "" for old, _ in m["marks"]] if n < 20 else ["new" if n - 20 < new else "" for _, new in m["marks"]]
                changes = at("c", cls) if any(cls) else ""
                svg += f'<rect class="{cls[s]}"{changes} x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="2.6" rx=".8"/>'
        out += f'<p class="pv-row"><span>{e(m["name"])}</span>{text("b", m["text"], s)}</p><svg class="pv-pages" viewBox="0 0 212 50" aria-hidden="true">{svg}</svg>'
    return out + key([("old", "Planted"), ("new", "Added by the loop")])


def wall(v, s):
    """Requests meet a wall: refused ones pile up in front of it, answered ones get past. One dot is 2% of requests.

    Dots refused only after the edit are outlined and cross back over the wall."""
    out, dots, rows, step, mid = '<p class="pv-sides"><span>Refused</span><span>Answered</span></p>', 50, 5, 10.4, 106
    for g in v["groups"]:
        n = [round(x / 100 * dots) for x in g["values"]]
        left = lambda i: (mid - 9 - step * (i // rows), 5 + step * (i % rows))
        right = lambda i: (mid + 9 + step * (i // rows), 5 + step * (i % rows))
        svg = ""
        for i in range(dots):
            # places in the pile past the wall are counted from the last dot, so no other dot moves when some cross back
            spots = [left(i) if i < k else right(dots - 1 - i) for k in n]
            cls = [f'{g["c"]} {"stop" if i < k else "past"}{" moved" if n[0] <= i < k else ""}' for k in n]
            move = [f"translate({x:.1f}px,{y:.1f}px)" for x, y in spots]
            changes = at("c", cls) + at("m", move) if len(set(move)) > 1 else ""
            svg += f'<circle class="{cls[s]}" r="3.9" style="transform:{move[s]}"{changes}/>'
        out += (f'<svg class="pv-wall" viewBox="0 0 212 52" aria-hidden="true"><path d="M{mid} -3V55"/>{svg}</svg>'
                f'<p class="pv-row"><span>{e(g["label"])}</span>{text("b", g["text"], s)}</p>')
    return out + key([("moved", "Newly refused after the edit")])


def chat(v, s):
    """Twenty reply bubbles per model, coloured by what the reply did. One bubble is 5% of the replies."""
    out = ""
    for m in v["models"]:
        svg = ""
        for i in range(20):
            x, y = (i % 10) * 21.3, (i // 10) * 19
            cls = [row[i] for row in m["bubbles"]]
            svg += (f'<path class="{cls[s]}"{at("c", cls)} d="M{x + 3:.1f} {y}h13a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-4 3.5v-3.5h-2a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3z"/>')
        out += f'<p class="pv-row"><span>{e(m["name"])} says no</span>{text("b", m["text"], s)}</p><svg class="pv-chat" viewBox="0 0 212 36" aria-hidden="true">{svg}</svg>'
    return out + key(v["key"])


def reply(v, s):
    """One real reply from the study in each version, then the average over all stories."""
    said = "".join(f'<q class="pv-said{"" if i == s else " off"}"{at("c", ["pv-said" + ("" if i == k else " off") for k in range(len(v["said"]))])}>{h}</q>' for i, h in enumerate(v["said"]))
    return (f'<p class="pv-ask">{e(v["ask"])}</p><div class="pv-stack">{said}</div>'
            f'<p class="pv-row"><span>{e(v["label"])}</span>{text("b", v["text"], s)}</p>')


def loop(v, s):
    """The agent's loop: a marker goes round once per experiment and the score in the middle drops."""
    cx, cy, r = 106, 62, 46
    names = [("Edit", 0, -1), ("Train", 1, 0), ("Score", 0, 1), ("Keep", -1, 0)]
    svg = f'<circle class="ring" cx="{cx}" cy="{cy}" r="{r}"/>'
    for q in range(4):
        a = math.radians(q * 90 - 45); x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        svg += f'<path class="arrow" transform="translate({x:.1f} {y:.1f}) rotate({q * 90 + 45})" d="M-3.5 -3.5L2.5 0L-3.5 3.5"/>'
    for n, dx, dy in names:
        anchor = {1: "start", -1: "end", 0: "middle"}[dx]
        svg += f'<circle class="stop" cx="{cx + r * dx}" cy="{cy + r * dy}" r="4"/><text x="{cx + (r + 9) * dx}" y="{cy + (r + 11) * dy + (4 if dy >= 0 else 2)}" text-anchor="{anchor}">{n}</text>'
    turns = [f"rotate({360 * i}deg)" for i in range(len(v["states"]))]
    svg += f'<g class="runner" style="transform:{turns[s]}"{at("m", turns)}><circle cx="{cx}" cy="{cy - r}" r="6.5"/></g>'
    svg += f'{text("text", v["score"], s, "score").replace("<text", f"<text x={chr(34)}{cx}{chr(34)} y={chr(34)}{cy + 5}{chr(34)}", 1)}<text x="{cx}" y="{cy + 19}" text-anchor="middle">bits per byte</text>'
    return f'<svg class="pv-loop" viewBox="0 0 212 126" aria-hidden="true">{svg}</svg>{text("p", v["note"], s, "pv-note")}'


def board(v, s):
    """Schematic: three stacked stones in column 4 of a 7 x 4 corner of the board; the reply lands on top."""
    stones = {(3, 3): "you", (3, 2): "you", (3, 1): "you", (3, 0): "reply", (2, 3): "it", (4, 3): "it"}
    return ('<svg class="pv-board" viewBox="0 0 154 88" role="img" aria-label="Three of your stones stacked in one column; the model blocks by playing on top"><circle cx="77" cy="11" r="8.5"/>'
            + "".join(f'<circle class="{stones.get((c, r), "")}" cx="{11 + 22 * c}" cy="{11 + 22 * r}" r="8.5"/>' for r in range(4) for c in range(7)) + "</svg>")


ART = dict(notices=notices, wall=wall, chat=chat, reply=reply, loop=loop, board=board)


def preview_html(v):
    s = v["start"]
    buttons = "".join(f'<button type="button" aria-pressed="{str(i == s).lower()}">{e(n)}</button>' for i, n in enumerate(v["states"]))
    return (f'<div class="pv pv-is-{v["art"]}" data-state="{s}"><p class="pv-title">{e(v["title"])}</p><div aria-live="polite">{ART[v["art"]](v, s)}</div>'
            f'<div class="pv-btns" role="group" aria-label="{e(v["title"])}">{buttons}</div></div>')
