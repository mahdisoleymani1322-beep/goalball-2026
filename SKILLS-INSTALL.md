# نصب خودکار جعبه‌ابزارِ PLAYBOOK (اسکیل‌ها + پلاگین‌ها + MCPها)

> این فایل را در یک پروژهٔ جدید به Claude بده و بگو **«همهٔ این‌ها را global نصب کن»**.
> همهٔ اسکیل‌ها با CLIِ `skills` (`npx skills add`) نصب می‌شوند. منبعِ هر اسکیل از روی
> lockfileِ همین ماشین (`~/.agents/.skill-lock.json`) استخراج شده و **تأییدشده** است،
> مگر بخشِ «نیاز به بررسی» که صادقانه علامت‌گذاری شده.
>
> **قانون‌ها:** همه‌چیز **global/user-level** (`-g`) · روی ویندوز اگر symlink خطا داد `--copy` اضافه کن.

---

## بخش ۱ — اسکیل‌ها (کپی-پیست، اجرا کن)

### ۱‑الف) نصبِ کاملِ ریپو (`--all`) — بستهٔ دیزاین و ویدیو
```bash
# سیستم دیزاین Awesome: awesome-ds, awesome-motion, awesome-review, awesome-html, make-awesome-ds
npx skills add Yu-aimaker/AwesomeDesignSystem --all -g

# بستهٔ سلیقه: high-end-visual-design, design-taste-frontend, brandkit, minimalist-ui,
#            industrial-brutalist-ui, gpt-taste, image-to-code, imagegen-frontend-web/mobile,
#            full-output-enforcement, redesign-existing-projects, stitch-design-taste
npx skills add leonxlnx/taste-skill --all -g

# ویدیو HyperFrames (۱۸ اسکیل): hyperframes + faceless-explainer, product-launch-video,
#            website-to-video, motion-graphics, general-video, embedded-captions, graphic-overlays, …
npx skills add heygen-com/hyperframes --all -g

# HeyGen: heygen-avatar, heygen-video, heygen-translate
npx skills add heygen-com/skills --all -g
```

### ۱‑ب) نصبِ تک‌اسکیل
```bash
# UI / کیفیت
npx skills add nextlevelbuilder/ui-ux-pro-max-skill -g -y              # ui-ux-pro-max (اجباریِ هر UI)
npx skills add pbakaus/impeccable -g -y                                # impeccable (ضدِّ-slop)
npx skills add vercel-labs/agent-skills -s web-design-guidelines -g -y # web-design-guidelines (Vercel)
npx skills add emilkowalski/skill -s emil-design-eng -g -y             # emil-design-eng

# حرکت/انیمیشن
npx skills add patricio0312rev/skills -s framer-motion-animator -g -y  # framer-motion-animator
npx skills add lucking7/motiondev-skills -g -y                         # motion (Motion.dev)

# کشف/دیباگ/تأیید
npx skills add vercel-labs/skills -s find-skills -g -y                 # find-skills
npx skills add mattpocock/skills -s diagnose -g -y --full-depth        # diagnose
npx skills add obra/superpowers -s systematic-debugging -g -y          # systematic-debugging
npx skills add vercel-labs/agent-browser -g -y                        # agent-browser (اسکرین‌شات/DOM)

# ویدیوی Remotion (اختیاری)
npx skills add remotion-dev/skills -s remotion-best-practices -g -y    # remotion-best-practices
```

> اگر `-s <name>` اسکیل را پیدا نکرد، اول اسم‌های دقیق را ببین:
> `npx skills add <repo> -l` — بعد با اسمِ درست دوباره بزن، یا از `--all` استفاده کن.

---

## بخش ۲ — پلاگینِ دسترس‌پذیری (اختیاری، با هشدار)

`accessibility-lead` و تیمِ specialistها یک **پلاگینِ Claude Code**‌اند (نه اسکیلِ CLI). در نشستِ **تعاملیِ** Claude Code:
```
/plugin marketplace add Community-Access/accessibility-agents
/plugin install accessibility-agents@community-access
```
> ⚠️ **هشدارِ PLAYBOOK (پیتفال ۶):** این پلاگین یک هوکِ `UserPromptSubmit` دارد که به **python3** وابسته است؛ روی ویندوزِ بدونِ python3 **همهٔ ادیت‌ها را بلاک می‌کند**. اگر لازم نداری نصبش نکن؛ اگر بلاک کرد، هوک را خنثی کن (`exit 2`→`exit 0`).

---

## بخش ۳ — MCP سرورها (پیکربندی، نه اسکیل)

این‌ها با کلید/توکنِ خودت ست می‌شوند. شکلِ استاندارد (user-scope):
```bash
# 21st.dev magic — ساخت/تصفیهٔ کامپوننت + جستجوی لوگو  (نیاز: API key از 21st.dev)
claude mcp add magic -s user -- npx -y @21st-dev/magic@latest API_KEY="<21ST_API_KEY>"

# shadcn/ui registry  (در پروژه اول `npx shadcn@latest init`)
claude mcp add shadcn -s user -- npx -y shadcn@latest mcp

# GitHub  (نیاز: Personal Access Token)
claude mcp add github -s user -e GITHUB_PERSONAL_ACCESS_TOKEN="<TOKEN>" -- npx -y @modelcontextprotocol/server-github

# Supabase  (نیاز: access token)
claude mcp add supabase -s user -- npx -y @supabase/mcp-server-supabase@latest --access-token "<SUPABASE_TOKEN>"
```
> **Higgsfield MCP** (تصویر/ویدیو — `generate_image`/`generate_video`) یک **کانکتورِ OAuth روی claude.ai** است؛ با کلید در ترمینال ست نمی‌شود. باید در **تنظیماتِ Connectors در claude.ai** مجوز بدهی و بعد در نشستِ تعاملی با `/mcp` احراز هویت کنی.
> نکته: نام‌های دقیقِ پکیج/فلگِ MCPها ممکن است با نسخه فرق کند؛ اگر خطا داد `--help` هر کدام را ببین.

---

## بخش ۴ — پکیج‌های npm که PLAYBOOK لازم دارد (per-project)
```bash
npm i -D ffmpeg-static   # استخراج فریمِ هیرو (C-1)
npm i -D sharp           # نرمال‌سازی لوگو/تصویر SVG/GIF→webp (C-9)
npm i -D playwright      # تأییدِ رفتاری با Edge هدلس (C-5/C-6) — بدون `playwright install`
```

---

## بخش ۵ — اسکیل‌های داخلیِ Claude Code (نصب لازم ندارند)
`verify` · `code-review` · `security-review` · `init` — این‌ها با خودِ Claude Code می‌آیند؛ فقط صدایشان بزن.

---

## بخش ۶ — نیاز به بررسی (در lockfileِ این ماشین نبودند)

این چهار اسکیل در PLAYBOOK ذکر شده‌اند ولی منبعشان در lockfileِ این ماشین ثبت نشده بود، پس نتوانستم دستورِ نصبِ **تأییدشده** بدهم — این‌ها را دستی بررسی کن:

| اسکیل | حدسِ منبع | وضعیت |
|---|---|---|
| `frontend-design` | اسکیلِ رسمیِ Anthropic (مجموعهٔ عمومیِ skills) | نصب‌شده روی ماشین ولی بدونِ رکوردِ منبع — تأیید کن |
| `banner-design` | مجموعهٔ **claudekit** (پیشوندِ `ckm:`، نویسنده claudekit) | از طریق claudekit نصب شده |
| `brand` | مجموعهٔ **claudekit** (`ckm:`) | از طریق claudekit نصب شده |
| `higgsfield-content-factory` | مرتبط با Higgsfield (منبعِ دقیق نامشخص) | تأیید کن |

> بستهٔ claudekit (`banner-design`, `brand`, و نیز `design`, `design-system`, `slides`, `ui-styling`) از CLIِ **claudekit** می‌آید، نه `npx skills`. اگر این‌ها را می‌خواهی، claudekit را جداگانه ست کن.

---

## جدولِ مرجع — منبعِ هر اسکیلِ تأییدشده

| اسکیل | ریپوی GitHub |
|---|---|
| ui-ux-pro-max | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill |
| impeccable | https://github.com/pbakaus/impeccable |
| awesome-ds / awesome-motion / awesome-review / awesome-html / make-awesome-ds | https://github.com/Yu-aimaker/AwesomeDesignSystem |
| high-end-visual-design / design-taste-frontend / brandkit / minimalist-ui / gpt-taste / … | https://github.com/leonxlnx/taste-skill |
| emil-design-eng | https://github.com/emilkowalski/skill |
| framer-motion-animator | https://github.com/patricio0312rev/skills |
| motion | https://github.com/lucking7/motiondev-skills |
| web-design-guidelines | https://github.com/vercel-labs/agent-skills |
| find-skills | https://github.com/vercel-labs/skills |
| agent-browser | https://github.com/vercel-labs/agent-browser |
| diagnose | https://github.com/mattpocock/skills |
| systematic-debugging | https://github.com/obra/superpowers |
| remotion-best-practices | https://github.com/remotion-dev/skills |
| hyperframes + ۱۸ اسکیلِ ویدیو | https://github.com/heygen-com/hyperframes |
| heygen-avatar / heygen-video / heygen-translate | https://github.com/heygen-com/skills |
| accessibility-agents (پلاگین) | https://github.com/Community-Access/accessibility-agents |
