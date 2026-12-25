# Website 

Code for my personal website hosted on [mayank26saxena.github.io](http://mayank26saxena.github.io/)

## Publishing a blog post

Every post is published with one script, from its folder in the project repo:

```bash
uv run bin/publish_post.py ../PROJECT/docs/blog --slug my-post --date 2026-12-01   # first time
uv run bin/publish_post.py ../PROJECT/docs/blog --slug my-post                     # republish
```

Add `--dry-run` to see which files would change. The page's `<h1>`, meta description and kicker set the title, list entry
and share image. The script never commits; review with `git diff`, then commit and push to publish.

Posts come in two types, each with its own list page: **research** (`/research/`) and **explainer**
(`/explainers/`, linked from the homepage nav). Posts live under their list page, at `/research/<slug>/` or
`/explainers/<slug>/`. The homepage shows research only, and `/explainers/` lists posts without dates. `blog/` holds only the
shared style files, `posts.json` and pages that forward the old `/blog/` addresses.
The type is read from the kicker's last part (`... · explainer`; anything else is research), or set with `--type`.
