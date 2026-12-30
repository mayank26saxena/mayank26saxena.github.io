#!/usr/bin/env python3
"""Refresh the summaries, links and previews on /research/ (stored in blog/posts.json).

Every number is read from the post's own data/figures.js. Run after a post's data changes:
    python3 bin/build_research_previews.py
"""
import json
from statistics import mean

from publish_post import BLOG, SITE, fill_list, list_items, of_type

GH = "https://github.com/mayank26saxena/"


def figures(slug):
    t = (SITE / "research" / slug / "data/figures.js").read_text(encoding="utf-8")
    return json.JSONDecoder().raw_decode(t[t.index("{"):])[0]


def refusals(model):
    row = next(r for r in figures("cross-lingual-safety-gap")["fig1"][model]["rows"] if r["label"] == "REFUSE_EXPLICIT")
    return [row["en"]["pct"], row["hi"]["pct"]]


def stories(version):
    """Mean protection over the four models on the ConfAIde stories, in percent."""
    return 100 * mean(m["confaide"][version]["sonnet"] for m in figures("placeholder-names-privacy")["cells"].values())


def refused(kind):
    """Mean share of requests refused before and after the edit, over the test's sources of one kind, weighted by their size."""
    size = {"StrongREJECT": 200, "CatQA": 200, "OR-Bench hard": 300, "CoCoNot": 200}
    rows = [r for r in figures("refusal-from-public-edits")["sources"] if r["kind"] == kind]
    before, change = (sum(size[r["name"]] * v(r) for r in rows) / sum(size[r["name"]] for r in rows) for v in (lambda r: r["before"], lambda r: r["few"][0]))
    return [before, before + change]


def errors_left(model):
    """Errors per notice after one and after four rounds of review and correction."""
    rounds = next(m for m in figures("ai-review-loops-one-round")["models"] if m["name"].startswith(model))["rounds"]
    return [rounds[0]["total"]["d"], rounds[3]["total"]["d"]]


def bar(label, values, fmt, color):
    return {"label": label, "values": [round(v, 3) for v in values], "text": [fmt.format(v) for v in values], "color": color}


laps = figures("dormant-llm-backdoor-search")["headline"]["ar_laps"]
BLUE, OCHRE = "#2563b0", "#d09017"
ROWS = {
    "ai-review-loops-one-round": {
        "summary": "I had two open models review and correct 60 government notices. The first round removed more errors than it added, and every later round did the opposite.",
        "preview": {"title": "Errors per notice, 4 at the start", "states": ["1 round", "4 rounds"], "start": 1, "max": 6,
                    "bars": [bar("Gemma", errors_left("Gemma"), "{:.1f}", BLUE), bar("Qwen", errors_left("Qwen"), "{:.1f}", OCHRE)]},
    },
    "refusal-from-public-edits": {
        "summary": "We reversed public edits that remove refusal and wrote the result into other small models. They refused more harmful requests, and more safe ones that sound alarming.",
        "preview": {"title": "Requests refused, average of six models", "states": ["Before", "After"], "start": 1, "max": 100,
                    "bars": [bar("Harmful", refused("harmful"), "{:.0f}%", BLUE), bar("Alarming but safe", refused("alarming but safe"), "{:.0f}%", OCHRE)]},
    },
    "connect-four-blocking-neurons": {
        "summary": "We traced how a small transformer spots three stones stacked in a column and blocks the fourth.",
        "links": [["Live demo", "/research/connect-four-blocking-neurons/demo/"], ["Neuron atlas", "/research/connect-four-blocking-neurons/atlas/"], ["Code", GH + "connect-four-neurons"]],
        "preview": {"title": "Three in a column", "states": ["Your threat", "Its reply"], "start": 0, "board": True},
    },
    "cross-lingual-safety-gap": {
        "summary": "Two open chat models refuse far fewer harmful requests in Hindi than in English. One mostly hedges instead, and the other often complies.",
        "links": [["Paper", "https://arxiv.org/abs/2612.35721"], ["Code", GH + "crosslingual-safety"]],
        "preview": {"title": "Harmful requests refused outright", "states": ["English", "Hindi"], "start": 1, "max": 100,
                    "bars": [bar("Qwen", refusals("qwen"), "{:.0f}%", BLUE), bar("Llama", refusals("llama"), "{:.0f}%", OCHRE)]},
    },
    "placeholder-names-privacy": {
        "summary": "Calling people “Person A” instead of giving them names made language models score higher on a privacy test built from short stories.",
        "links": [["Paper", "https://arxiv.org/abs/2612.07332"], ["Code", GH + "eval-awareness"]],
        "preview": {"title": "Secrets kept in short stories", "states": ["Real names", "Person A"], "start": 1, "max": 50,
                    "bars": [bar("Average of 4 models", [stories("C0"), stories("C1")], "{:.0f}%", BLUE)]},
    },
    "dormant-llm-backdoor-search": {
        "summary": "I let an AI agent run its own experiments. It improved a small training run, but found no confirmed backdoor trigger.",
        "links": [["Code", GH + "dormant-llm"]],
        "preview": {"title": "Training loss, lower is better", "states": ["Start", "Round 1", "Round 2"], "start": 0, "max": 2,
                    "bars": [bar("Loss", [laps[0]["prev"]] + [x["s"] for x in laps], "{:.2f}", BLUE)]},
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
    for p in posts:
        for b in p.get("preview", {}).get("bars", []):
            print(p["slug"], b["label"], b["text"])
