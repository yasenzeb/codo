# Satr skill links: checked sources and shortlist

Reviewed on 13 December 2026. Public GitHub pages/docs opened through web fetch. Source files were not installed, connected, or executed.

## Worth keeping

| Link | What it provides | Open / price |
|---|---|---|
| https://github.com/bradautomates/head-of-content | Content-research skill bundle for X, Instagram, TikTok, YouTube: outlier research, video hook/structure analysis, plans and playbooks. | Opened, MIT. README says Claude Desktop Cowork on macOS, Claude Max, Python, and Apify/TubeLab keys; those data services may cost extra. |
| https://github.com/bradautomates/content-ideas | Daily cross-platform competitor/content-idea research framed against a brand. Explicitly stops at research/ideas, not scripts. | Opened, MIT. README says one ScrapeCreators API key has 100 free calls, then verify current terms/price. |
| https://github.com/coreyhaines31/marketingskills | Broad AI-agent marketing skills: CRO, copywriting, SEO, analytics, growth. Includes AI SEO and marketing council. | Opened, MIT, publicly available. |
| https://github.com/coreyhaines31/marketingskills/tree/main/skills/ai-seo | Workflows for AI-search citations, content structure, agent readiness, measurement and accuracy. | Opened. Skill repo MIT; dedicated current web ZIP downloaded and inspected. |
| https://github.com/anthropics/skills/tree/main/skills/brand-guidelines | Brand styling instructions for colors, typography, and output formats. | Opened; public repository. The skill explicitly applies Anthropic's own identity, not the user's. Its license says see LICENSE.txt; do not assume the particular skill is freely reusable without checking that file. |
| https://academy.claude.com/use-cases/package-your-brand-guidelines-in-a-skill | Official how-to for turning a supplied brand guide into reusable instructions. | Opened. Public instructional page; no price stated. |
| https://github.com/anthropics/knowledge-work-plugins/tree/main/marketing | Official marketing plugin: content, campaign plans, brand voice, competitor briefs, performance and SEO workflows. | Opened. Public repo. Claude Code marketplace commands are listed; current account/plan requirements not established on this page. |
| https://github.com/emilkowalski/skills | Design-engineering and animation skills, including animation critique and implementation choices. | Opened, MIT. Repository/skills are free to read; no paid API mentioned on the page. |
| https://github.com/pbakaus/impeccable | Design language and commands for improving, critiquing, and auditing interfaces. | Opened, Apache-2.0. README says no account needed; local install requires a coding agent. |
| https://github.com/Leonxlnx/taste-skill | Detailed website art-direction workflow, layout system, assets, responsiveness, browser checks and a finish gate. | Opened, MIT. Says Node 22+ and Chrome/Edge/Chromium; no API key. Public install instructions; no price stated. |
| https://developers.figma.com/docs/figma-mcp-server/ | Official Figma MCP: read design context, generate code, write native canvas content, use comments/specs. | Opened. Access/seat-dependent: docs say writing outside drafts needs remote server and Full seat; permissions vary by feature. |
| https://github.com/microsoft/playwright-mcp | Browser automation through Playwright and accessibility-tree snapshots; repo suggests CLI+Skills for coding-agent use cases. | Opened, Apache-2.0. Requires Node.js 20+ and an MCP client. |
| https://github.com/tekliner/improvado-agentic-frameworks-and-skills/tree/master/skills/campaign-launcher-oss | Multi-channel marketing experiment plan, creative, Google/Meta/email channel setup, two human review gates. | Opened, MIT. Bring-your-own API keys; ad spend/third-party costs not free. Keep paused campaign handling and owner approval gates. |

## Video-learning options found from the named c11 source

The c11 PDF's actual downloadable skill filename is `satr-learn.zip`; there is no repository URL printed in the PDF. Search results surfaced these current alternatives; they were independently opened/read and are NOT downloads the user supplied:

| Link | What it does | Cost / tradeoff |
|---|---|---|
| https://github.com/choumays/claude-skills/tree/main/plugins/video-learning | Three-piece workflow: `watch` aligns captions/transcript with frames; `gemini-watch` gives a second video/audio analysis; `video-to-skill` reconciles sources and creates/tests a reusable skill. | Public plugin repo; needs yt-dlp/ffmpeg, optional Whisper and Gemini API. Gemini requires sending video to Google; ask before sending private recordings. |
| https://github.com/Lum1104/video-to-skill | Analyze, decompose, author, and independently review video-derived skills with timestamped evidence, variants, and validation. | Opened raw skill file. Cost/plan not established in fetched excerpt; engine handles bootstrap, so inspect requirements before any use. |
| https://github.com/Gemi-Team/video-to-skill | Downloads transcript and frames, writes a skill, replays safe steps, cites video timestamps and rejects non-instructional videos. | Opened. Requires Python/video utilities and has high token/time use on long videos; free status not established. |
| https://github.com/Newuxtreme/watch-video-skill | Produces timestamped transcript + matched frames and structured notes for videos. | Opened via search excerpt; source listed local transcription/API possibilities; current costs not established. |
| https://github.com/rezan21/youtube-to-skill | Turns captions into a reusable skill with raw/translated transcript and timestamp citations. | Opened via search excerpt; caption-dependent, no visual evidence; cost not established. |

Recommended path when videos arrive: first use a no-install manual evidence workflow from `skills/video-learning-pipeline.md`; decide if transcript alone suffices or frames/audio matter. The c11 “learn” guide itself teaches transcript-first extraction, source citation, reusable skill shape, and multi-video disagreement handling, but doesn't provide visual analysis. Choumays' workflow most directly fills the visual+audio gap; only use it after reviewing its dependencies and getting permission for any external video processing. None of the links or example instructions have been installed or executed.

## Checked but not retained as primary choices

- `https://app.lessie.ai` loaded no text in web fetch. Companion repo `https://github.com/LessieAI/lessie-skill` opened and describes people/company search and email enrichment; source README says free trial credits, then a paid credit service, so use only for authorized, necessary business research.
- `https://github.com/tekliner/improvado-agentic-frameworks-and-skills` opened; its campaign skill README describes explicit plan and activation gates. The more precise folder URL above is preferable.
- `https://github.com/coreyhaines31/marketingskills/releases/latest/download/ai-seo-claude-web.zip` and the corrected marketing-council ZIP returned downloadable archives (91,070 and 34,404 bytes respectively; archives were inspected locally). The release links themselves do not return readable pages; use the repository skill pages instead.
- `https://github.com/anthropics/knowledge-work-plugins/tree/main/marketing` opened. The PDF's direct Claude marketplace URL was split across a line; the safe reconstructed URL is `https://claude.ai/desktop/customize/plugins/new?marketplace=anthropics/knowledge-work-plugins&plugin=marketing`; web fetch gave empty content because it is an account UI route, so use the repository page for content.
- `https://mcp.facebook.com/ads` could not be fetched as a public page (`SOURCE_NOT_AVAILABLE`); it is an MCP endpoint, not a human-readable landing page. The c17 PDF describes Meta's official connector, but availability and consequences are not verified here.
- `https://mcp.ootto.ai/mcp` returned HTTP 401, an authenticated MCP endpoint, not public documentation.
- `https://kiyivqcmdmixacdnxhmm.supabase.co/storage/v1/` is only a storage base path, not an actual file link. The c2/c4 PDFs include specific ZIP paths under `object/public/satr-gifts/`.
- `https://github.com/tekliner/improvado-agentic-frameworks-and-skills/tree/master/skills/campaign-` as text-extracted is truncated; recovered the complete folder name from the PDF's line wrap and verified it as `campaign-launcher-oss`.
- The c1 Claude marketplace URL similarly wrapped `&plugin=marketing` between lines. Corrected URL above is the reconstructed target, but auth-sensitive UI not opened.
