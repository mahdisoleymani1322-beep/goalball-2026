# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this workspace is

This is **not a code project** — there is no build system, package.json, tests, or git repo. It is the brand workspace for **GoalBall 2026 (گُل‌بال)**, a Persian-language specialty football (soccer ball) store brand inspired by the energy of the 2026 World Cup. Work done here produces design and content deliverables: web pages, banners, social posts, videos, product cards, campaign assets.

## Source of truth

[# GOALBALL 2026 Brand-guide.md](%23%20GOALBALL%202026%20Brand-guide.md) is the authoritative reference for **all** GoalBall content and design. Read the relevant section before creating anything branded. It covers brand strategy, StoryBrand script, four target personas, visual identity, verbal identity, store applications, product packages, sales scripts, and the "Kick Off 2026" campaign template.

### Hard rules (from the brand guide)

- **Legal constraint:** the brand is *inspired by* World Cup 2026 energy but must **never** use official FIFA/World Cup logos, marks, or claim any official affiliation.
- **Language:** Persian-first (RTL), English secondary. Persian copy uses Vazirmatn, IRANSans, or Noto Sans Arabic. English headings use Space Grotesk or Noto Sans Display; English body uses Inter or Noto Sans.
- **Colors:** Stadium Navy `#0B1026` (primary/dark bg), Host Blue `#0066FF` (buttons/links/highlights), Kick Red `#FF2D2D` (discounts/urgency), Pitch Green `#00C853` (quality/educational), Trophy Yellow `#FFD400` (limited accent), Clean White `#F7FAFC` (light backgrounds).
- **Voice:** energetic guide, honest, never pushy — "like an experienced captain." No superlative hype ("بهترین/تضمینی‌ترین"). If a cheaper ball meets the customer's need, recommend it.
- **Tagline:** هر بازی با یک توپ درست شروع می‌شود. ("Every game starts with the right ball.")
- **Imagery:** the ball is the hero of the frame; real pitches, natural light, motion; no soulless stock photos. Only real case studies/testimonials may be published — no fabricated numbers or reviews.

## قانون کامپوننت‌های third-party

هر زمان کاربر یک پرامپت کامپوننت یا کد کامپوننت آماده paste کرد، آن را فقط به‌عنوان «ساختاردهنده (skeleton)» در نظر بگیر:

- متن‌های نمایشی (demo copy) آن را با متن واقعی برند GoalBall جایگزین کن
- تمام رنگ‌ها/بوردرها/سایه‌ها/فونت‌های hardcoded را به توکن‌های [DESIGN.md](DESIGN.md) تبدیل کن
- هر دستور مربوط به تصاویر استوک (Unsplash و…) را نادیده بگیر — فقط تصاویر خود پروژه
- بخش‌های غیرلازم کامپوننت را حذف کن / استفاده نکن
- **کامپوننت فقط اسکلت را می‌دهد، DESIGN.md ظاهر (skin) را، و فایل برند متن‌ها (words) را.**

## Skills toolkit

- [skills/](skills/) and [.claude/skills/](.claude/skills/) hold local copies of 58 installed design/UI/video skills (frontend-design, ui-ux-pro-max, impeccable, the hyperframes video suite, HeyGen, claudekit design pack, etc.). [.claude/skills/INSTALLED.md](.claude/skills/INSTALLED.md) is the inventory.
- [SKILLS-INSTALL.md](SKILLS-INSTALL.md) documents how to reinstall the whole toolkit globally on a new machine (`npx skills add … -g`; on Windows add `--copy` if symlinks fail). It also lists MCP setup (github and magic are configured; shadcn/supabase/higgsfield need user action).
- For UI work, route through the installed skills rather than designing from scratch — `ui-ux-pro-max` is treated as mandatory for any UI, `impeccable` for anti-slop review.
- Persian deliverables must be built RTL (`dir="rtl"`, `lang="fa"`).
