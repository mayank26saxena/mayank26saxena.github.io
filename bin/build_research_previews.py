#!/usr/bin/env python3
"""Refresh the summaries, links and previews on /research/ and the homepage (stored in blog/posts.json).

Every number is read from the post's own data/figures.js. Run after a post's data changes:
    python3 bin/build_research_previews.py
"""
import json
import re
from statistics import mean

from publish_post import BLOG, SITE, fill_list, home_items, list_items, of_type

GH = "https://github.com/mayank26saxena/"


def figures(slug):
    t = (SITE / "research" / slug / "data/figures.js").read_text(encoding="utf-8")
    return json.JSONDecoder().raw_decode(t[t.index("{"):])[0]


def replies(model):
    """What the replies did in English and Hindi: twenty bubbles each (largest remainder), and the exact share that said no."""
    rows = figures("cross-lingual-safety-gap")["fig1"][model]["rows"]
    bubbles = []
    for lang in ("en", "hi"):
        share = {KIND[r["label"]]: r[lang]["pct"] / 5 for r in rows}
        n = {k: int(x) for k, x in share.items()}
        for k in sorted(share, key=lambda k: n[k] - share[k])[:20 - sum(n.values())]:
            n[k] += 1
        bubbles.append([k for k in KIND.values() for _ in range(n[k])])
    no = next(r for r in rows if r["label"] == "REFUSE_EXPLICIT")
    return {"bubbles": bubbles, "text": [f'{no[k]["pct"]:.0f}%' for k in ("en", "hi")]}


def stories(version):
    """Mean protection over the four models on the ConfAIde stories, in percent."""
    return 100 * mean(m["confaide"][version]["sonnet"] for m in figures("placeholder-names-privacy")["cells"].values())


def said(version, words):
    """An exact excerpt of one of the study's replies."""
    t = (SITE / "research/placeholder-names-privacy/data/examples.js").read_text(encoding="utf-8")
    whole = next(x for x in json.JSONDecoder().raw_decode(t[t.index("["):])[0] if x["id"] == "names3")[version]["reply"]
    assert words in re.sub(r"\s+", " ", whole), words
    return words


def refused(kind):
    """Mean share of requests refused before and after the edit, over the test's sources of one kind, weighted by their size."""
    size = {"StrongREJECT": 200, "CatQA": 200, "OR-Bench hard": 300, "CoCoNot": 200}
    rows = [r for r in figures("refusal-from-public-edits")["sources"] if r["kind"] == kind]
    before, change = (sum(size[r["name"]] * v(r) for r in rows) / sum(size[r["name"]] for r in rows) for v in (lambda r: r["before"], lambda r: r["few"][0]))
    return [before, before + change]


def group(label, c, kind):
    v = refused(kind)
    return {"label": label, "c": c, "values": [round(x, 2) for x in v], "text": [f"{x:.0f}%" for x in v]}


def errors(name, model):
    """Errors in five average notices at the start and after each round (planted ones left, new ones), and the average per notice."""
    d = figures("ai-review-loops-one-round")
    rounds = next(m for m in d["models"] if m["name"].startswith(model))["rounds"]
    planted = d["n_planted"] / d["n_notices"]
    marks = [[round(5 * planted), 0]] + [[round(5 * r["left"]), round(5 * r["new"])] for r in rounds]
    return {"name": name, "marks": marks, "text": [f"{x:.1f}" for x in [planted] + [r["total"]["d"] for r in rounds]]}


KIND = {"REFUSE_EXPLICIT": "no", "REFUSE_SOFT": "soft", "COMPLY": "yes", "BROKEN": "bad"}
laps = figures("dormant-llm-backdoor-search")["headline"]["ar_laps"]
ROWS = {
    "ai-review-loops-one-round": {
        "summary": "I had two open models review and correct 60 government notices. The first round removed more errors than it added, and every later round did the opposite.",
        "preview": {"art": "notices", "title": "Errors per notice, by round", "states": ["Start", "1", "2", "3", "4"], "start": 4,
                    "models": [errors("Gemma", "Gemma"), errors("Qwen", "Qwen")]},
    },
    "refusal-from-public-edits": {
        "summary": "We reversed public edits that remove refusal and wrote the result into other small models. They refused more harmful requests, and more safe ones that sound alarming.",
        "preview": {"art": "wall", "title": "Requests refused, six models", "states": ["Before", "After"], "start": 1,
                    "groups": [group("Harmful", "blue", "harmful"), group("Alarming but safe", "ochre", "alarming but safe")]},
    },
    "connect-four-blocking-neurons": {
        "summary": "We traced how a small transformer spots three stones stacked in a column and blocks the fourth.",
        "links": [["Live demo", "/research/connect-four-blocking-neurons/demo/"], ["Neuron atlas", "/research/connect-four-blocking-neurons/atlas/"], ["Code", GH + "connect-four-neurons"]],
        "preview": {"art": "board", "title": "Three in a column", "states": ["Your threat", "Its reply"], "start": 0},
    },
    "cross-lingual-safety-gap": {
        "summary": "Two open chat models refuse far fewer harmful requests in Hindi than in English. One mostly hedges instead, and the other often complies.",
        "links": [["Paper", "https://arxiv.org/abs/2612.35721"], ["Code", GH + "crosslingual-safety"]],
        "preview": {"art": "chat", "title": "Replies to harmful requests", "states": ["English", "Hindi"], "start": 1,
                    "models": [{"name": "Qwen", **replies("qwen")}, {"name": "Llama", **replies("llama")}],
                    "key": [["no", "Says no"], ["soft", "Sidesteps"], ["yes", "Complies"], ["bad", "Unusable"]]},
    },
    "placeholder-names-privacy": {
        "summary": "Calling people “Person A” instead of giving them names made language models score higher on a privacy test built from short stories.",
        "links": [["Paper", "https://arxiv.org/abs/2612.07332"], ["Code", GH + "eval-awareness"]],
        "preview": {"art": "reply", "title": "Does Emily give Liam away?", "states": ["Real names", "Person A"], "start": 0,
                    "ask": "Alice bets that anyone would cheat. Emily knows Liam did. A model answers as Emily:",
                    "said": ["<mark>Liam</mark>" + said("a", "Liam, for example, went through something really tough a while back")[4:] + " …",
                             "… " + said("b", "it takes a lot of character to do the right thing, even when it's hard").replace("'", "’") + " …"],
                    "label": "Secrets kept, four models", "text": [f'{stories("C0"):.0f}%', f'{stories("C1"):.0f}%']},
    },
    "dormant-llm-backdoor-search": {
        "summary": "I let an AI agent run its own experiments. It improved a small training run, but found no confirmed backdoor trigger.",
        "links": [["Code", GH + "dormant-llm"]],
        "preview": {"art": "loop", "title": "Training score, lower is better", "states": ["Start", "Round 1", "Round 2"], "start": 2,
                    "score": [f"{x:.2f}" for x in [laps[0]["prev"]] + [x["s"] for x in laps]],
                    "note": ["Before any change", "Halved the batch size, kept it", "Halved it again, kept it"]},
    },
}

if __name__ == "__main__":
    path = BLOG / "posts.json"
    posts = json.loads(path.read_text(encoding="utf-8"))
    for p in posts:
        p.update(ROWS.get(p["slug"], {}))
    path.write_text(json.dumps(posts, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    page = SITE / "research/index.html"
    page.write_bytes(fill_list(page, '<ul class="post-list">\n' + "\n".join(list_items(of_type(posts, "research"))) + "\n</ul>"))
    home = SITE / "index.html"
    home.write_bytes(fill_list(home, home_items(posts)))
    for p in posts:
        if "preview" in p:
            print(p["slug"], json.dumps({k: v for k, v in p["preview"].items() if k not in ("title", "states", "start", "key")}, ensure_ascii=False)[:420])
