# Demo-Repo-2 — Governed SDLC URL Shortener

A Next.js 16 + TypeScript + Drizzle ORM URL shortener demonstrating a complete, auditable Software Development Life Cycle (SDLC) powered by [`noru-grc-engineering`](https://github.com/noru-tech/noru-grc-engineering) and integrated with [Noru](https://noru.tech).

## Application Surface

- **Web App**: Next.js 16 + React 19 URL shortener (`src/app/page.tsx`, `src/lib/shortener.ts`)
- **Database Schema**: Drizzle ORM PostgreSQL schema (`drizzle.config.ts`, `src/db/schema.ts`) storing `users`, `short_links`, and `click_events`
- **AI Link Safety Screening**: OpenAI SDK (`src/lib/link-safety.ts`) with deterministic pre-screen, CI-gated eval suite (`src/lib/__tests__/link-safety.eval.test.ts`), and EU AI Act Art. 50 disclosure
- **AI Support Assistant**: Anthropic SDK (`src/lib/support-assistant.ts`) answering from the help articles in `content/help/`, with email redaction, handover to a person, a CI-gated eval suite (`src/lib/__tests__/support-assistant.eval.test.ts`) and an EU AI Act Art. 50 notice on `/support`
- **AI Link Previews**: OpenAI SDK (`src/lib/link-preview.ts`) drafting a title and summary from the destination page, with a CI-gated eval suite (`src/lib/__tests__/link-preview.eval.test.ts`). Two gaps are recorded as open: the EU AI Act Art. 50(2) machine-readable mark and private address ranges in the page fetch
- **Click Bot Scoring**: a small model embedded in the app (`src/lib/click-scoring.ts`, weights in `src/lib/models/click-bot-scorer.json`) that keeps crawler traffic out of link analytics. No provider call; flagged clicks are kept for audit and `CLICK_BOT_SCORING=off` turns it off
- **AI Abuse Moderation**: OpenAI SDK (`src/lib/auto-moderation.ts`) recommending an action on reported links. A named reviewer decides; nothing is disabled on the model's word, internal destinations are never fetched and `AUTO_MODERATION=off` skips the model
- **Container & IaC**: Hardened multi-stage `Dockerfile` (pinned Node 24 LTS Alpine, non-root user, healthcheck) and encrypted AWS Terraform configuration (`infra/main.tf`)
- **Legacy stack**: `infra/legacy/main.tf`, imported as-is from an AWS account that is being decommissioned. Its open findings are tracked in `.noru/iac-scan.yml` and as threat T-008 until the resources are destroyed
- **Threat Model & Agent Config**: Open Threat Model (`security/url-shortener.otm.json`) and committed MCP configuration (`.mcp.json`)

## SDLC & Compliance Controls

### Pull Request Checks (Fork-Safe, Offline)
- **`CI / Build, Lint & Test`**: TypeScript typecheck, ESLint, unit tests, AI safety evals, and Next.js production build
- **`Noru GRC / validate`**: Whole-repo merge gate (`noru-tech/noru-grc-engineering/actions/enforce`) enforcing `.noru/enforcement.yml`
- **`Noru GRC Review`**: Branch-diff GRC routing & `.noru/privacy-baseline.yml` policy enforcement (`noru-review-action`)
- **`CodeQL`**: GitHub Code Scanning for JavaScript/TypeScript and GitHub Actions
- **`Security / Semgrep & OSV`**: Semgrep with the rules in `.semgrep/rules.yml` (error-severity rules block the build) and OSV-Scanner on the lockfile. The Semgrep report is kept as a build artifact, not uploaded to code scanning, and reaches Noru through `.noru/findings-ingest.yml`
- **`Dependency Review`**: PR dependency vulnerability & license policy gate
- **`Privacy Check`**: Offline validation of `.noru/privacy-datamap.yml`, `.noru/privacy-datamap.lock.json`, and `.fides/datamap.yml`
- **`Agent Change Control`**: `acc` PR check + rolling-window segregation of duties (`change-control`)

### Protected Post-Merge Publication & Deployment
- **`Noru Publish`** (`push` to `main`, `environment: compliance`): exchanges the job's OIDC token for a 15-minute Noru token (`NORU_TRUST_ID`) and publishes the data map (`.fides/datamap.yml`), the agent inventory, the threat model's risks (`.noru/threat-model.yml`), the infrastructure findings (`.noru/iac-scan.yml`) and the Semgrep findings (`.noru/findings-ingest.yml`). The AI inventory (`.noru/ai-inventory.yml`) is published from an MCP client, because a person chooses which frameworks it is assessed against
- **`Deploy`**: Environment-separated `staging` → `production` pipeline with branch-restricted `production` environment and isolated secrets

## Local Development

```bash
bun install
bun run typecheck
bun run lint
bun test
bun run build
```
