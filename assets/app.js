/* ==========================================================================
   Joyleestudio Tool Hub — client logic
   - Loads data/tools.json (single source of truth)
   - Renders cards, filters, pricing table and the connect drawer
   - EN / KO toggle (EN default), persisted in localStorage
   ========================================================================== */
(function () {
  "use strict";

  var DATA_URL = "data/tools.json";
  var STORAGE_KEY = "jth:lang";
  var state = {
    lang: "en",
    filter: "all",
    tools: [],
    meta: null,
    activeTool: null,
    connectTab: "claude",
    lastFocus: null
  };

  /* ---------- Static UI strings ---------- */
  var I18N = {
    en: {
      "a11y.skip": "Skip to content",
      "nav.tools": "Tools",
      "nav.distribution": "Distribution",
      "nav.pricing": "Pricing",
      "nav.roadmap": "Roadmap",
      "hero.badge": "Joyleestudio · AI Agent Tool Hub",
      "hero.h1a": "Deterministic MCP tools",
      "hero.h1b": "for AI agents.",
      "hero.sub": "Deterministic MCP servers returning compact JSON receipts — three free calls a day on every live endpoint, built for Claude, Cursor and any Streamable HTTP agent.",
      "hero.cta1": "Explore the tools",
      "hero.cta2": "Distribution & pricing",
      "hero.terminal_caption": "Real response from the live Web SEO & WCAG server · deterministic, no LLM",
      "stats.registry.name": "Official MCP Registry",
      "stats.registry.value": "10/10 Active",
      "stats.glama.name": "Glama",
      "stats.glama.value": "10/10 Healthy · TDQS A",
      "stats.mcpize.name": "MCPize",
      "stats.mcpize.value": "5 Live · 3 Listed · 2 Review",
      "stats.apify.name": "Apify Store",
      "stats.apify.value": "1 Paid live",
      "stats.schema.name": "Schema",
      "stats.schema.value": "v1.1 · Annotations",
      "stats.note": "10 live Streamable HTTP endpoints on Render Free · Target 100 tools by Jan 31, 2027 · Status verified from live records on Dec 22, 2026 HST",
      "tools.eyebrow": "THE CATALOG",
      "tools.title": "Ten tools. One consistent receipt format.",
      "tools.sub": "Every server is stateless Streamable HTTP MCP, deterministic, and returns structured JSON you can parse without an LLM.",
      "filter.all": "All",
      "filter.mcpize": "MCPize",
      "filter.apify": "Apify Top 5",
      "cat.qa-dev": "QA & Dev",
      "cat.creator": "Creator",
      "cat.commerce": "Commerce",
      "cat.kitchen": "Kitchen",
      "cat.woodworking": "Woodworking",
      "distribution.eyebrow": "DISTRIBUTION",
      "distribution.title": "Where Joyleestudio tools live.",
      "distribution.sub": "One deterministic catalog, verified across the Official MCP Registry, Glama, MCPize and Apify — $0 upfront until revenue reaches $3,000.",
      "registry.eyebrow": "REGISTRY & VERIFICATION",
      "registry.title": "Published in the Official MCP Registry. Verified on Glama.",
      "registry.sub": "Every tool has a verified registry record, an ownership-verified Glama listing (Healthy · TDQS A) and the same v1.1 MCP schema — tool annotations and output schemas included.",
      "registry.stamp": "Verified 2026-12-22 HST",
      "registry.mcp.pill": "10/10 Active",
      "registry.mcp.body": "Namespace io.github.imloveleejoy-code/* · version 1.0.0 · Streamable HTTP remotes · published 2026-12-22 06:21 UTC (five tools), 22:11 UTC (TastefullyJOY Kitchen), 23:26 UTC (Invoice & Receipt QA, CS & Review Safety QA) & 23:37 UTC (Roblox UGC Policy QA, Grain by Joy Woodworking).",
      "registry.glama.ownership": "Ownership verified",
      "registry.glama.pill": "10/10 Healthy",
      "registry.glama.body": "Ownership verified on all ten connectors via GitHub. Every listing is Healthy with 100.0% uptime; Glama TDQS grade A on all ten (3.9–4.6 / 5.0). The five newest connectors finished their test and TDQS scoring on Dec 22 UTC — TastefullyJOY Kitchen 4.1 · Invoice & Receipt QA 4.6 · CS & Review Safety QA 4.6 · Roblox UGC Policy QA 4.5 · Grain by Joy Woodworking 4.6. No connectors are pending.",
      "registry.row.active": "Active · v1.0.0",
      "registry.row.glama_badge": "Glama · Healthy",
      "registry.row.tdqs": "TDQS",
      "registry.tool.completion-receipt-qa": "Completion Receipt QA",
      "registry.tool.roblox-glb-spec-qa": "Roblox GLB Spec QA",
      "registry.tool.web-seo-a11y": "Web SEO, OG & WCAG Audit",
      "registry.tool.youtube-hook-analyzer": "YouTube & Shorts Hook Analyzer",
      "registry.tool.global-size-converter": "Global Size Converter",
      "registry.tool.tastefullyjoy-kitchen": "TastefullyJOY Kitchen MCP",
      "registry.tool.invoice-receipt-qa": "Invoice & Receipt QA MCP",
      "registry.tool.cs-review-qa": "CS & Review Safety QA MCP",
      "registry.tool.roblox-ugc-policy": "Roblox UGC Policy QA MCP",
      "registry.tool.grain-woodworking": "Grain by Joy Woodworking MCP",
      "registry.row.pending_glama": "Auto-import pending",
      "registry.row.glama_test_pending": "Ownership verified · test pending",
      "channel.mcpize.badge": "Free Community Catalog",
      "channel.mcpize.body": "Five servers are live on MCPize: three are listed in the marketplace, and two (Invoice & Receipt QA, CS & Review Safety QA) work by direct link while marketplace review is pending. The Free plan holds up to 5 servers, so the 5/5 cap is now reached — TastefullyJOY Kitchen, YouTube & Shorts Hook Analyzer, Global Size Converter, Roblox UGC Policy QA and Grain by Joy Woodworking are served from their direct Render endpoints (also in the Official MCP Registry and on Glama).",
      "channel.mcpize.review_short": "In review",
      "channel.mcpize.scheduled_short": "Dec 22 · 15:40 HST",
      "channel.mcpize.pending_short": "Pending",
      "status.live": "Live",
      "verify.registry": "MCP Registry",
      "verify.active": "Active",
      "verify.glama": "Glama",
      "verify.healthy": "Healthy",
      "verify.schema": "Schema v1.1",
      "verify.official_registry": "Official MCP Registry",
      "verify.live": "Live",
      "verify.scheduled": "Scheduled",
      "verify.pending": "Pending",
      "verify.review_pending": "Marketplace review pending",
      "verify.paid_live": "Paid live",
      "verify.drawer_schema": "v1.1 · Schema & Annotations",
      "channel.hub.badge": "You are here",
      "channel.hub.body": "This site — the owned brand home for all 100 tools. Unlimited listings, full SEO, and llms.txt so AI agents can crawl every endpoint. Hosted for $0 on GitHub Pages.",
      "channel.hub.li1": "Static HTML/CSS/JS · zero build step · zero tracking",
      "channel.hub.li2": "data/tools.json is the single source of truth",
      "channel.hub.li3": "EN / KO bilingual catalog",
      "channel.apify.badge": "Top 5 demand only",
      "channel.apify.body": "Only the 5 highest-demand tools go to Apify (Free plan cap: 5 Actors / 30 days), billed pay-per-event. Slot #1 is live on the Apify Store.",
      "channel.apify.meta": "Published Dec 21, 2026 · build 0.0.3 Succeeded · verified run 100/100 pass in 292.9 ms · pay per event $0.02 single / $0.08 batch.",
      "pricing.eyebrow": "PRICING",
      "pricing.title": "Free to try. Per-call when you scale.",
      "pricing.sub": "No signup for the free daily allowance. Every figure below is the exact pricing envelope each server returns.",
      "table.tool": "Tool",
      "table.free": "Free / day",
      "table.single": "Single",
      "table.bundle": "Bundle",
      "table.planned": "planned",
      "pricing.footnote": "All figures come from each server's configured pricing envelope. MCPize Community Catalog listings do not process payments yet — nothing will be charged today.",
      "pro.badge": "COMING SOON",
      "pro.body": "A Pro / Bundle plan for heavy users is planned through Polar.sh — one checkout for every tool. There is no live checkout yet and no card is needed to try any free endpoint.",
      "pro.li1": "3 free calls a day on every live endpoint",
      "pro.li2": "Per-call and batch envelopes already returned by each server",
      "pro.li3": "Pro plan opens after the first revenue milestone",
      "pro.cta": "No checkout live yet — nothing to buy",
      "roadmap.eyebrow": "ROADMAP",
      "roadmap.title": "From 10 tools to 100.",
      "roadmap.sub": "New deterministic tools ship nearly daily across MCPize, this hub and Apify. Target: 100 published tools by January 31, 2027.",
      "roadmap.note": "Adding tool #11–#100 takes one commit: append an entry to data/tools.json.",
      "footer.tagline": "Deterministic tools for AI agents.",
      "footer.verified": "Status verified from live records on Dec 22, 2026",
      "footer.fine": "Roblox is a trademark of Roblox Corporation; Joyleestudio is not affiliated with or endorsed by Roblox Corporation. No user counts, reviews or revenue are claimed.",
      "drawer.tools": "Tools in this server",
      "drawer.connect": "Connect",
      "drawer.copy": "Copy",
      "drawer.copied": "Copied!",
      "drawer.endpoint": "Endpoint",
      "drawer.pricing": "Pricing",
      "drawer.metrics": "Verified metrics",
      "drawer.limits": "Known limits",
      "drawer.close": "Close details",
      "drawer.open_mcpize": "Open on MCPize",
      "drawer.open_glama": "Glama connector",
      "drawer.open_registry": "Registry record",
      "drawer.open_apify": "Open on Apify",
      "drawer.health": "Health endpoint",
      "drawer.copy_endpoint": "Copy endpoint",
      "drawer.not_deployed_title": "Endpoint not deployed yet",
      "drawer.not_deployed_body": "This build is verified locally and deployment is queued. The client config will appear here once the server is live.",
      "drawer.free": "free",
      "drawer.per_day": "/ day",
      "drawer.always_free": "always free",
      "drawer.single": "Single",
      "drawer.bundle": "Bundle",
      "drawer.subscription": "Heavy use",
      "drawer.apify_slot": "Apify Store",
      "connect.claude.hint": "Add to claude_desktop_config.json and restart Claude Desktop. Requires Node.js (npx).",
      "connect.cursor.hint": "Add to .cursor/mcp.json — Cursor connects to remote Streamable HTTP servers natively.",
      "connect.http.hint": "Any MCP client that speaks Streamable HTTP (protocol 2025-03-26). Stateless JSON-RPC 2.0; the direct Render endpoint needs no auth.",
      "connect.apify_hint": "Apify Actor endpoint (requires an Apify API token):",
      "toast.copied_config": "Client config copied",
      "toast.copied_endpoint": "Endpoint copied",
      "toast.lang_ko": "한국어로 전환했습니다",
      "toast.lang_en": "Switched to English",
      "result.showing": "Showing {n} of {total} tools",
      "card.connect": "Connect",
      "ghost.eyebrow": "SHIPPING NEXT",
      "ghost.title": "Tool #11 is on the way",
      "ghost.body": "New deterministic MCP tools ship nearly daily across MCPize, this hub and Apify. Adding one is a single entry in data/tools.json.",
      "ghost.cta": "See the 100-tool roadmap",
      "card.deployment_queued": "Deployment queued",
      "card.mcpize_scheduled": "MCPize · scheduled",
      "card.mcpize_pending": "MCPize · pending",
      "card.mcpize_review": "MCPize · in review",
      "card.direct": "Direct MCP",
      "card.mcpize": "MCPize",
      "card.bundle_short": "bundle",
      "card.free_short": "free/day",
      "status.live_short": "Live",
      "status.scheduled_short": "Scheduled",
      "status.built_short": "Built",
      "error.load": "Could not load data/tools.json. Serve this folder over HTTP (python3 -m http.server) and reload.",
      "doc.title": "Joyleestudio Tool Hub — Deterministic MCP Tools for AI Agents",
      "doc.desc": "Deterministic MCP tools for AI agents — Official MCP Registry 10/10 active, Glama 10/10 connectors healthy (ownership verified · TDQS grade A), MCPize 5 live (3 listed · 2 in review). Pre-release image QA, Roblox GLB specs, Roblox UGC policy QA, SEO & WCAG audits, YouTube hook analysis, size conversion, a kitchen calculator, invoice & receipt QA, CS & review safety QA and a woodworking calculator with 3 free calls a day."
    },
    ko: {
      "a11y.skip": "본문으로 건너뛰기",
      "nav.tools": "도구",
      "nav.distribution": "배포 채널",
      "nav.pricing": "요금",
      "nav.roadmap": "로드맵",
      "hero.badge": "Joyleestudio · AI 에이전트 툴 허브",
      "hero.h1a": "AI 에이전트를 위한",
      "hero.h1b": "결정론적 MCP 도구.",
      "hero.sub": "간결한 JSON 영수증을 반환하는 결정론적 MCP 서버 — 라이브 엔드포인트마다 하루 3회 무료, Claude·Cursor·모든 Streamable HTTP 에이전트를 위해 만들었습니다.",
      "hero.cta1": "도구 둘러보기",
      "hero.cta2": "배포 채널·요금",
      "hero.terminal_caption": "라이브 Web SEO·WCAG 서버의 실제 응답 · 결정론적, LLM 없음",
      "stats.registry.name": "공식 MCP Registry",
      "stats.registry.value": "10/10 활성",
      "stats.glama.name": "Glama",
      "stats.glama.value": "10/10 정상 · TDQS A",
      "stats.mcpize.name": "MCPize",
      "stats.mcpize.value": "5 라이브 · 등록 3 · 심사 2",
      "stats.apify.name": "Apify Store",
      "stats.apify.value": "1 유료 라이브",
      "stats.schema.name": "스키마",
      "stats.schema.value": "v1.1 · 애노테이션",
      "stats.note": "Render Free에서 10개 Streamable HTTP 엔드포인트 라이브 · 2027년 1월 31일까지 도구 100개 목표 · 2026년 12월 22일 HST 라이브 기록 기준 검증",
      "tools.eyebrow": "카탈로그",
      "tools.title": "도구 열 개, 하나의 일관된 영수증 형식.",
      "tools.sub": "모든 서버는 상태 없는 Streamable HTTP MCP이며 결정론적입니다. LLM 없이 파싱할 수 있는 구조화된 JSON을 돌려줍니다.",
      "filter.all": "전체",
      "filter.mcpize": "MCPize",
      "filter.apify": "Apify Top 5",
      "cat.qa-dev": "QA & 개발",
      "cat.creator": "크리에이터",
      "cat.commerce": "커머스",
      "cat.kitchen": "주방·요리",
      "cat.woodworking": "목공",
      "distribution.eyebrow": "배포 채널",
      "distribution.title": "Joyleestudio 도구가 사는 곳.",
      "distribution.sub": "하나의 결정론적 카탈로그 — 공식 MCP Registry·Glama·MCPize·Apify에서 검증되며, 수익 $3,000까지 초기 지출 $0.",
      "registry.eyebrow": "레지스트리 & 검증",
      "registry.title": "공식 MCP Registry에 게시, Glama 소유권 인증을 마쳤습니다.",
      "registry.sub": "모든 도구가 검증된 레지스트리 레코드, 소유권 인증을 마친 Glama 리스팅(Healthy · TDQS A), 도구 애노테이션과 출력 스키마를 포함한 동일한 v1.1 MCP 스키마를 갖추었습니다.",
      "registry.stamp": "2026-12-22 HST 검증",
      "registry.mcp.pill": "10/10 활성",
      "registry.mcp.body": "네임스페이스 io.github.imloveleejoy-code/* · 버전 1.0.0 · Streamable HTTP 원격 엔드포인트 · 게시 2026-12-22 06:21 UTC(5종) · 22:11 UTC(TastefullyJOY Kitchen) · 23:26 UTC(인보이스·영수증 QA, CS·리뷰 안전 QA) · 23:37 UTC(로블록스 UGC 정책 QA, Grain by Joy 목공).",
      "registry.glama.ownership": "소유권 인증",
      "registry.glama.pill": "10/10 정상",
      "registry.glama.body": "10개 커넥터 모두 GitHub 소유권 인증을 마쳤습니다. 전부 Healthy · 가동률 100.0%이며, Glama TDQS 등급은 열 개 모두 A(5.0점 만점에 3.9–4.6)입니다. 새 커넥터 5개는 12월 22일 UTC에 테스트와 TDQS 채점을 마쳤습니다 — TastefullyJOY 키친 4.1 · 인보이스·영수증 QA 4.6 · CS·리뷰 안전 QA 4.6 · 로블록스 UGC 정책 QA 4.5 · Grain by Joy 목공 4.6. 대기 중인 커넥터는 없습니다.",
      "registry.row.active": "활성 · v1.0.0",
      "registry.row.glama_badge": "Glama · 정상",
      "registry.row.tdqs": "TDQS",
      "registry.tool.completion-receipt-qa": "완료 영수증 QA",
      "registry.tool.roblox-glb-spec-qa": "로블록스 GLB 규격 QA",
      "registry.tool.web-seo-a11y": "웹 SEO·OG·WCAG 감사",
      "registry.tool.youtube-hook-analyzer": "유튜브·쇼츠 훅 분석기",
      "registry.tool.global-size-converter": "글로벌 사이즈 변환기",
      "registry.tool.tastefullyjoy-kitchen": "TastefullyJOY 키친 MCP",
      "registry.tool.invoice-receipt-qa": "인보이스·영수증 QA MCP",
      "registry.tool.cs-review-qa": "CS·리뷰 안전 QA MCP",
      "registry.tool.roblox-ugc-policy": "로블록스 UGC 정책 QA MCP",
      "registry.tool.grain-woodworking": "Grain by Joy 목공 MCP",
      "registry.row.pending_glama": "자동 수입 대기",
      "registry.row.glama_test_pending": "소유권 인증 · 테스트 대기",
      "channel.mcpize.badge": "무료 Community Catalog",
      "channel.mcpize.body": "MCPize에는 5개 서버가 라이브입니다: 3개는 마켓에 노출되어 있고, 2개(인보이스·영수증 QA, CS·리뷰 안전 QA)는 마켓 심사 대기 중이며 직접 링크로 동작합니다. Free 플랜은 서버 5개까지라 5/5 상한에 도달했습니다 — TastefullyJOY 키친, 유튜브·쇼츠 훅 분석기, 글로벌 사이즈 변환기, 로블록스 UGC 정책 QA, Grain by Joy 목공은 Render 직접 엔드포인트(Official MCP Registry·Glama에도 게시)로 제공됩니다.",
      "channel.mcpize.review_short": "심사 중",
      "channel.mcpize.scheduled_short": "12/22 · 15:40 HST",
      "channel.mcpize.pending_short": "대기",
      "status.live": "라이브",
      "verify.registry": "MCP Registry",
      "verify.active": "활성",
      "verify.glama": "Glama",
      "verify.healthy": "정상",
      "verify.schema": "스키마 v1.1",
      "verify.official_registry": "공식 MCP Registry",
      "verify.live": "라이브",
      "verify.scheduled": "예약",
      "verify.pending": "대기",
      "verify.review_pending": "마켓 심사 대기",
      "verify.paid_live": "유료 라이브",
      "verify.drawer_schema": "v1.1 · 스키마 & 애노테이션",
      "channel.hub.badge": "지금 이 사이트",
      "channel.hub.body": "100개 도구를 위한 자체 브랜드 홈입니다. 등록 수 제한 없음, 완전한 SEO, AI 에이전트가 모든 엔드포인트를 크롤링할 수 있는 llms.txt. GitHub Pages 무료($0) 호스팅.",
      "channel.hub.li1": "정적 HTML/CSS/JS · 빌드 단계 없음 · 추적 없음",
      "channel.hub.li2": "data/tools.json이 단일 기준 데이터",
      "channel.hub.li3": "EN / KO 이중 언어 카탈로그",
      "channel.apify.badge": "수요 상위 5개만",
      "channel.apify.body": "Apify에는 수요가 가장 높은 5개 도구만 올립니다(Free 플랜 한도: 30일당 Actor 5개). 건당 과금(PPE) 방식이며 1번 슬롯은 Apify Store에 공개됐습니다.",
      "channel.apify.meta": "2026년 12월 21일 공개 · 빌드 0.0.3 성공 · 검증 실행 100/100 통과 292.9 ms · 건당 과금 단건 $0.02 / 배치 $0.08.",
      "pricing.eyebrow": "요금",
      "pricing.title": "무료로 써 보고, 커지면 건당 과금.",
      "pricing.sub": "매일 주어지는 무료 할당량에는 가입이 필요 없습니다. 아래 수치는 각 서버가 실제로 반환하는 가격 안내와 정확히 같습니다.",
      "table.tool": "도구",
      "table.free": "하루 무료",
      "table.single": "단건",
      "table.bundle": "묶음",
      "table.planned": "예정",
      "pricing.footnote": "모든 수치는 각 서버에 설정된 가격 안내에서 가져왔습니다. MCPize Community Catalog 등록은 아직 결제를 처리하지 않으므로 오늘은 어떤 금액도 청구되지 않습니다.",
      "pro.badge": "출시 예정",
      "pro.body": "자주 쓰는 사용자를 위한 Pro·번들 요금제를 Polar.sh로 준비 중입니다 — 모든 도구를 하나의 결제로. 아직 열린 결제창은 없고, 무료 엔드포인트를 써 보는 데 카드는 필요 없습니다.",
      "pro.li1": "라이브 엔드포인트마다 하루 3회 무료",
      "pro.li2": "각 서버가 이미 반환하는 건당·묶음 가격 안내",
      "pro.li3": "첫 수익 마일스톤 이후 Pro 플랜 오픈",
      "pro.cta": "아직 열린 결제 없음 — 살 것 없음",
      "roadmap.eyebrow": "로드맵",
      "roadmap.title": "도구 10개에서 100개까지.",
      "roadmap.sub": "새 결정론적 도구가 MCPize·이 허브·Apify를 통해 거의 매일 추가됩니다. 목표: 2027년 1월 31일까지 100개 공개.",
      "roadmap.note": "11번~100번 도구 추가는 커밋 하나면 됩니다: data/tools.json에 항목을 덧붙이세요.",
      "footer.tagline": "AI 에이전트를 위한 결정론적 도구.",
      "footer.verified": "상태는 2026년 12월 22일 라이브 기록에서 확인",
      "footer.fine": "Roblox는 Roblox Corporation의 상표이며 Joyleestudio는 Roblox Corporation과 제휴하거나 보증받지 않았습니다. 사용자 수·리뷰·수익을 주장하지 않습니다.",
      "drawer.tools": "이 서버의 도구",
      "drawer.connect": "연결",
      "drawer.copy": "복사",
      "drawer.copied": "복사됨!",
      "drawer.endpoint": "엔드포인트",
      "drawer.pricing": "요금",
      "drawer.metrics": "검증된 수치",
      "drawer.limits": "알려진 한계",
      "drawer.close": "상세 닫기",
      "drawer.open_mcpize": "MCPize에서 열기",
      "drawer.open_glama": "Glama 커넥터",
      "drawer.open_registry": "레지스트리 레코드",
      "drawer.open_apify": "Apify에서 열기",
      "drawer.health": "헬스 엔드포인트",
      "drawer.copy_endpoint": "엔드포인트 복사",
      "drawer.not_deployed_title": "아직 배포되지 않은 엔드포인트",
      "drawer.not_deployed_body": "로컬에서 검증을 마쳤고 배포가 대기 중입니다. 서버가 라이브가 되면 클라이언트 설정이 여기에 표시됩니다.",
      "drawer.free": "무료",
      "drawer.per_day": "/ 일",
      "drawer.always_free": "항상 무료",
      "drawer.single": "단건",
      "drawer.bundle": "묶음",
      "drawer.subscription": "다량 사용",
      "drawer.apify_slot": "Apify Store",
      "connect.claude.hint": "claude_desktop_config.json에 추가하고 Claude Desktop을 재시작하세요. Node.js(npx)가 필요합니다.",
      "connect.cursor.hint": ".cursor/mcp.json에 추가하세요 — Cursor는 원격 Streamable HTTP 서버를 기본 지원합니다.",
      "connect.http.hint": "Streamable HTTP(프로토콜 2025-03-26)를 지원하는 모든 MCP 클라이언트. 상태 없는 JSON-RPC 2.0이며 Render 직접 엔드포인트는 인증이 필요 없습니다.",
      "connect.apify_hint": "Apify Actor 엔드포인트 (Apify API 토큰 필요):",
      "toast.copied_config": "클라이언트 설정을 복사했습니다",
      "toast.copied_endpoint": "엔드포인트를 복사했습니다",
      "toast.lang_ko": "한국어로 전환했습니다",
      "toast.lang_en": "Switched to English",
      "result.showing": "전체 {total}개 중 {n}개 도구 표시",
      "card.connect": "연결하기",
      "ghost.eyebrow": "다음 도구",
      "ghost.title": "11번 도구가 준비 중입니다",
      "ghost.body": "새 결정론적 MCP 도구가 MCPize·이 허브·Apify를 통해 거의 매일 추가됩니다. data/tools.json에 항목 하나만 더하면 됩니다.",
      "ghost.cta": "100개 로드맵 보기",
      "card.deployment_queued": "배포 대기",
      "card.mcpize_scheduled": "MCPize · 예약",
      "card.mcpize_pending": "MCPize · 대기",
      "card.mcpize_review": "MCPize · 심사 중",
      "card.direct": "직접 MCP",
      "card.mcpize": "MCPize",
      "card.bundle_short": "묶음",
      "card.free_short": "하루 무료",
      "status.live_short": "라이브",
      "status.scheduled_short": "예약",
      "status.built_short": "빌드 완료",
      "error.load": "data/tools.json을 불러오지 못했습니다. 이 폴더를 HTTP로 서빙(python3 -m http.server)한 뒤 새로고침하세요.",
      "doc.title": "Joyleestudio Tool Hub — AI 에이전트를 위한 결정론적 MCP 도구",
      "doc.desc": "AI 에이전트를 위한 결정론적 MCP 도구 — 공식 MCP Registry 10/10 활성, Glama 10/10 커넥터 정상(소유권 인증 · TDQS A등급), MCPize 5 라이브(등록 3 · 심사 2). 출시 전 이미지 QA, 로블록스 GLB 규격, 로블록스 UGC 정책 QA, SEO·WCAG 감사, 유튜브 훅 분석, 사이즈 변환, 요리 계산기, 인보이스·영수증 QA, CS·리뷰 안전 QA, 목공 계산기. 매일 3회 무료."
    }
  };

  function t(key) {
    var dict = I18N[state.lang] || I18N.en;
    return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : key;
  }

  function loc(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[state.lang] || obj.en || "";
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function hexToRgb(hex) {
    var h = String(hex || "").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return "196, 181, 253";
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(", ");
  }

  /* ---------- DOM refs ---------- */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var els = {};
  function cacheEls() {
    els.grid = $("#tool-grid");
    els.tabs = $("#filter-tabs");
    els.result = $("#filter-result");
    els.pricingTbody = $("#pricing-tbody");
    els.drawerRoot = $("#drawer-root");
    els.drawer = $("#drawer");
    els.drawerClose = $("#drawer-close");
    els.drawerIcon = $("#drawer-icon");
    els.drawerKicker = $("#drawer-kicker");
    els.drawerTitle = $("#drawer-title");
    els.drawerStatusRow = $("#drawer-status-row");
    els.drawerSignals = $("#drawer-signals");
    els.drawerDesc = $("#drawer-desc");
    els.drawerTools = $("#drawer-tools");
    els.connectTabs = $("#connect-tabs");
    els.codeBlock = $("#connect-code-block");
    els.connectCode = $("#connect-code");
    els.copyConfig = $("#copy-config");
    els.connectHint = $("#connect-hint");
    els.endpointRow = $("#endpoint-row");
    els.endpointUrl = $("#endpoint-url");
    els.drawerPricing = $("#drawer-pricing");
    els.drawerMetrics = $("#drawer-metrics");
    els.drawerLimits = $("#drawer-limits");
    els.drawerLinks = $("#drawer-links");
    els.toast = $("#toast");
  }

  /* ---------- Helpers ---------- */
  var toastTimer = null;
  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 1900);
  }

  function copyText(text, onDone) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      if (ok) onDone(true); else showToast("Copy failed — select and copy manually");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { onDone(true); }, fallback);
    } else {
      fallback();
    }
  }

  function categoryLabel(tool) {
    var cats = (state.meta && state.meta.categories) || [];
    for (var i = 0; i < cats.length; i++) {
      if (cats[i].id === tool.category) return loc(cats[i].label);
    }
    return tool.category || "";
  }

  function toolNumber(tool) {
    var n = String(tool.order || 0);
    return n.length < 2 ? "0" + n : n;
  }

  function statusLabel(status) {
    if (status === "live") return t("status.live_short");
    if (status === "scheduled") return t("status.scheduled_short");
    return t("status.built_short");
  }

  /* ---------- Rendering: apply static translations ---------- */
  function applyStaticText() {
    $$("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var val = t(key);
      if (val && val !== key) el.textContent = val;
    });
    $$("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      var val = t(key);
      if (val && val !== key) el.setAttribute("aria-label", val);
    });
    // document title + description follow the toggle
    document.title = t("doc.title");
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t("doc.desc"));
    document.documentElement.setAttribute("lang", state.lang);
    document.documentElement.setAttribute("data-lang", state.lang);
    $$("[data-lang-btn]").forEach(function (btn) {
      var active = btn.getAttribute("data-lang-btn") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  /* ---------- Rendering: counts + filter result ---------- */
  function filterPredicates() {
    return {
      all: function () { return true; },
      mcpize: function (x) { return (x.channels || []).indexOf("mcpize") !== -1; },
      "qa-dev": function (x) { return x.category === "qa-dev"; },
      creator: function (x) { return x.category === "creator"; },
      commerce: function (x) { return x.category === "commerce"; },
      kitchen: function (x) { return x.category === "kitchen"; },
      woodworking: function (x) { return x.category === "woodworking"; },
      apify: function (x) { return x.apify_slot != null; }
    };
  }

  function visibleTools() {
    var preds = filterPredicates();
    var pred = preds[state.filter] || preds.all;
    return state.tools.filter(pred);
  }

  function renderCounts() {
    var preds = filterPredicates();
    Object.keys(preds).forEach(function (key) {
      var n = state.tools.filter(preds[key]).length;
      $$('[data-count="' + key + '"]').forEach(function (el) { el.textContent = String(n); });
    });
  }

  function renderFilterResult() {
    if (!els.result) return;
    var n = visibleTools().length;
    els.result.textContent = t("result.showing").replace("{n}", n).replace("{total}", state.tools.length);
  }

  /* ---------- Rendering: cards ---------- */
  function channelBadges(tool) {
    var out = [];
    var ch = tool.channels || [];
    if (ch.indexOf("mcpize") !== -1) {
      var inReview = tool.mcpize_listing === "review_pending";
      out.push('<span class="chan-badge' + (inReview ? " chan-pending" : "") + '">' + esc(t(inReview ? "card.mcpize_review" : "card.mcpize")) + "</span>");
    }
    if (ch.indexOf("direct") !== -1) out.push('<span class="chan-badge">' + esc(t("card.direct")) + "</span>");
    if (ch.indexOf("mcpize_scheduled") !== -1) out.push('<span class="chan-badge chan-scheduled">' + esc(t("card.mcpize_scheduled")) + "</span>");
    if (ch.indexOf("mcpize_pending") !== -1) out.push('<span class="chan-badge chan-pending">' + esc(t("card.mcpize_pending")) + "</span>");
    if (tool.apify_slot != null) out.push('<span class="chan-badge chan-apify"><b>Apify #' + esc(tool.apify_slot) + "</b> / " + esc((tool.apify && tool.apify.slots_total) || 5) + "</span>");
    if (!ch.length && tool.apify_slot == null) out.push('<span class="chan-badge chan-pending">' + esc(t("card.deployment_queued")) + "</span>");
    return out.join("");
  }

  function cardPrice(tool) {
    var p = tool.pricing || {};
    var unit = loc(p.single_unit);
    var main = "$" + p.single_usd + " " + unit;
    var sub = state.lang === "ko"
      ? "하루 " + p.free_per_day + "회 무료 · $" + p.bundle_usd + " / " + loc(p.bundle_label)
      : p.free_per_day + " free/day · $" + p.bundle_usd + " / " + loc(p.bundle_label);
    return { main: main, sub: sub };
  }

  function tdqsLabel(glama) {
    var tdqs = (glama && glama.tdqs) || {};
    if (!tdqs.grade || tdqs.score == null) return "";
    var scale = tdqs.scale != null ? Number(tdqs.scale) : 5;
    return "TDQS " + tdqs.grade + " " + Number(tdqs.score).toFixed(1) + "/" + scale.toFixed(1);
  }

  function verificationChips(tool) {
    var v = tool.verification || {};
    var reg = v.mcp_registry || {};
    var glama = v.glama || {};
    var out = [];
    if (reg.status === "active") {
      out.push('<span class="verify-chip"><span class="dot dot-live" aria-hidden="true"></span>' + esc(t("verify.registry")) + " · " + esc(t("verify.active")) + "</span>");
    }
    if (glama.status === "healthy") {
      var glamaChip = esc(t("verify.glama")) + " · " + esc(t("verify.healthy"));
      var tdqs = tdqsLabel(glama);
      if (tdqs) glamaChip += " · " + esc(tdqs);
      out.push('<span class="verify-chip"><img class="glama-mark" src="assets/brand/glama-mark.svg" width="8" height="11" alt="">' + glamaChip + "</span>");
    }
    if (v.schema) {
      out.push('<span class="verify-chip verify-chip-schema">' + esc(t("verify.schema")) + "</span>");
    }
    return out.join("");
  }

  function renderCards() {
    if (!els.grid) return;
    var list = visibleTools();
    var html = list.map(function (tool, idx) {
      var rgb = hexToRgb(tool.accent);
      var fns = (tool.tools || []).slice(0, 3).map(function (fn) {
        return '<code class="fn-chip">' + esc(fn.name) + "</code>";
      }).join("");
      if ((tool.tools || []).length > 3) {
        fns += '<code class="fn-chip fn-chip-more">+' + ((tool.tools || []).length - 3) + "</code>";
      }
      var metric = (tool.test_metrics && tool.test_metrics[0]) || { value: "", label: "" };
      var price = cardPrice(tool);
      var index = toolNumber(tool) + " · " + categoryLabel(tool);
      return (
        '<article class="tool-card" style="--card-accent:' + esc(tool.accent) + ";--card-accent-rgb:" + rgb + ";--i:" + idx + '"' +
          ' tabindex="0" role="button" aria-haspopup="dialog" data-tool-id="' + esc(tool.id) + '"' +
          ' aria-label="' + esc(loc(tool.name)) + " — " + esc(t("card.connect")) + '">' +
          '<header class="card-top">' +
            '<div class="card-id">' +
              '<span class="card-icon-wrap"><img class="card-icon" src="' + esc(tool.icon) + '" width="58" height="58" alt="" loading="lazy"></span>' +
              '<div class="card-id-text">' +
                '<span class="card-index">' + esc(index) + "</span>" +
                '<h3 class="card-title">' + esc(loc(tool.name)) + "</h3>" +
              "</div>" +
            "</div>" +
            '<span class="status-pill status-' + esc(tool.status) + '"><i aria-hidden="true"></i>' + esc(statusLabel(tool.status)) + "</span>" +
          "</header>" +
          '<p class="card-tagline">' + esc(loc(tool.tagline)) + "</p>" +
          '<div class="card-fns">' + fns + "</div>" +
          '<div class="card-divider" aria-hidden="true"></div>' +
          '<div class="card-meta">' +
            '<div class="card-metric">' +
              '<span class="card-metric-value">' + esc(metric.value) + "</span>" +
              '<span class="card-metric-label">' + esc(loc(metric.label)) + "</span>" +
            "</div>" +
            '<div class="card-price">' +
              '<span class="card-price-main">' + esc(price.main) + "</span>" +
              '<span class="card-price-sub">' + esc(price.sub) + "</span>" +
            "</div>" +
          "</div>" +
          '<div class="card-verify">' + verificationChips(tool) + "</div>" +
          '<footer class="card-foot">' +
            '<div class="card-badges">' + channelBadges(tool) + "</div>" +
            '<span class="card-open">' + esc(t("card.connect")) +
              ' <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            "</span>" +
          "</footer>" +
        "</article>"
      );
    }).join("");

    if (state.filter === "all") {
      html +=
        '<a class="tool-card-ghost" href="#roadmap" style="--i:' + list.length + '">' +
          '<span class="ghost-top"><span class="ghost-badge">#11 → #100</span><span class="ghost-eyebrow">' + esc(t("ghost.eyebrow")) + "</span></span>" +
          '<span class="ghost-title">' + esc(t("ghost.title")) + "</span>" +
          '<span class="ghost-body">' + esc(t("ghost.body")) + "</span>" +
          '<span class="ghost-cta">' + esc(t("ghost.cta")) +
            ' <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          "</span>" +
        "</a>";
    }

    els.grid.innerHTML = html || '<p class="noscript-note">No tools match this filter yet.</p>';
    renderFilterResult();
  }

  /* ---------- Rendering: pricing table ---------- */
  function renderPricingTable() {
    if (!els.pricingTbody) return;
    var rows = state.tools.map(function (tool) {
      var p = tool.pricing || {};
      var unitSingle = loc(p.single_unit);
      var single = "$" + p.single_usd + " " + unitSingle.replace(/\s*\(.*\)\s*$/, "");
      var bundle = "$" + p.bundle_usd + " / " + loc(p.bundle_label);
      var planned = tool.status === "built" ? ' <span class="planned-tag">' + esc(t("table.planned")) + "</span>" : "";
      return (
        "<tr>" +
          "<td>" + esc(loc(tool.name)) + planned + "</td>" +
          "<td>" + esc(p.free_per_day) + "</td>" +
          "<td>" + esc(single) + "</td>" +
          "<td>" + esc(bundle) + "</td>" +
        "</tr>"
      );
    }).join("");
    els.pricingTbody.innerHTML = rows;
  }

  /* ---------- Drawer: configs ---------- */
  function buildConfigs(tool) {
    var id = tool.id;
    var endpoint = tool.mcp_endpoint;
    if (!endpoint) return null;
    var claude = {
      mcpServers: {}
    };
    claude.mcpServers[id] = { command: "npx", args: ["-y", "mcp-remote", endpoint] };
    var cursor = { mcpServers: {} };
    cursor.mcpServers[id] = { url: endpoint };
    var http = { mcpServers: {} };
    http.mcpServers[id] = {
      type: "http",
      url: endpoint,
      headers: { Accept: "application/json, text/event-stream" }
    };
    return {
      claude: { code: JSON.stringify(claude, null, 2), hint: t("connect.claude.hint") },
      cursor: { code: JSON.stringify(cursor, null, 2), hint: t("connect.cursor.hint") },
      http: { code: JSON.stringify(http, null, 2), hint: t("connect.http.hint") }
    };
  }

  function updateConnectPanel() {
    var tool = state.activeTool;
    if (!tool) return;
    $$(".connect-tab", els.connectTabs).forEach(function (tab) {
      var active = tab.getAttribute("data-connect-tab") === state.connectTab;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    var configs = buildConfigs(tool);
    if (!configs) {
      els.connectTabs.style.display = "none";
      els.codeBlock.classList.add("is-empty");
      els.copyConfig.style.display = "none";
      els.connectCode.innerHTML = "";
      els.codeBlock.querySelector(".code-pre").style.display = "none";
      var empty = els.codeBlock.querySelector(".code-empty");
      if (!empty) {
        empty = document.createElement("div");
        empty.className = "code-empty";
        els.codeBlock.appendChild(empty);
      }
      empty.innerHTML = "<b>" + esc(t("drawer.not_deployed_title")) + "</b>" + esc(t("drawer.not_deployed_body"));
      els.connectHint.textContent = "";
      els.endpointRow.hidden = true;
      return;
    }
    // deployed
    els.connectTabs.style.display = "";
    els.codeBlock.classList.remove("is-empty");
    els.copyConfig.style.display = "";
    els.codeBlock.querySelector(".code-pre").style.display = "";
    var emptyEl = els.codeBlock.querySelector(".code-empty");
    if (emptyEl) emptyEl.remove();
    var cfg = configs[state.connectTab] || configs.claude;
    els.connectCode.textContent = cfg.code;
    els.connectHint.textContent = cfg.hint;
    els.endpointUrl.textContent = tool.mcp_endpoint;
    els.endpointRow.hidden = false;
    // Apify line for tool #2
    if (tool.apify && tool.apify.endpoint) {
      els.connectHint.textContent += " " + t("connect.apify_hint") + " " + tool.apify.endpoint;
    }
  }

  /* ---------- Drawer: verification signals ---------- */
  function renderDrawerSignals(tool) {
    if (!els.drawerSignals) return;
    var v = tool.verification || {};
    var reg = v.mcp_registry || {};
    var glama = v.glama || {};
    var ch = tool.channels || [];
    var out = [];
    if (reg.status === "active") {
      out.push('<span class="verify-pill verify-pill-live"><span class="dot dot-live" aria-hidden="true"></span>' + esc(t("verify.official_registry")) + " · " + esc(t("verify.active")) + "</span>");
    }
    if (glama.status === "healthy" || glama.ownership === "verified") {
      var glamaParts = [esc(t("verify.glama"))];
      if (glama.ownership === "verified") glamaParts.push(esc(t("registry.glama.ownership")));
      if (glama.status === "healthy") glamaParts.push(esc(t("verify.healthy")));
      var glamaTdqs = tdqsLabel(glama);
      if (glamaTdqs) glamaParts.push(esc(glamaTdqs));
      out.push('<span class="verify-pill verify-pill-live"><img class="glama-mark" src="assets/brand/glama-mark.svg" width="9" height="12" alt="">' + glamaParts.join(" · ") + "</span>");
    }
    if (ch.indexOf("mcpize") !== -1) {
      var mcpizeReview = tool.mcpize_listing === "review_pending";
      out.push('<span class="verify-pill ' + (mcpizeReview ? "verify-pill-pending" : "verify-pill-live") + '"><span class="dot ' + (mcpizeReview ? "dot-built" : "dot-live") + '" aria-hidden="true"></span>MCPize · ' + esc(t(mcpizeReview ? "verify.review_pending" : "verify.live")) + "</span>");
    } else if (ch.indexOf("mcpize_scheduled") !== -1) {
      out.push('<span class="verify-pill verify-pill-scheduled"><span class="dot dot-scheduled" aria-hidden="true"></span>MCPize · ' + esc(t("verify.scheduled")) + "</span>");
    } else if (ch.indexOf("mcpize_pending") !== -1) {
      out.push('<span class="verify-pill verify-pill-pending"><span class="dot dot-built" aria-hidden="true"></span>MCPize · ' + esc(t("verify.pending")) + "</span>");
    }
    if (tool.apify_slot != null) {
      out.push('<span class="verify-pill verify-pill-live"><span class="dot dot-live" aria-hidden="true"></span>Apify Store · ' + esc(t("verify.paid_live")) + "</span>");
    }
    if (v.schema) {
      out.push('<span class="verify-pill verify-pill-accent">' + esc(t("verify.drawer_schema")) + "</span>");
    }
    els.drawerSignals.innerHTML = out.join("");
  }

  /* ---------- Drawer: full render ---------- */
  function renderDrawer() {
    var tool = state.activeTool;
    if (!tool) return;

    els.drawerIcon.src = tool.icon;
    els.drawerIcon.alt = "";
    els.drawerKicker.textContent = toolNumber(tool) + " · " + categoryLabel(tool) + " · " + tool.slug;
    els.drawerTitle.textContent = loc(tool.name);

    // status row
    var statusHtml =
      '<span class="status-pill status-' + esc(tool.status) + '"><i aria-hidden="true"></i>' + esc(statusLabel(tool.status)) + "</span>" +
      '<span class="drawer-status-note">' + esc(loc(tool.status_note)) + "</span>";
    if (tool.apify && tool.apify.status_label && loc(tool.status_note).toLowerCase().indexOf("apify") === -1) {
      statusHtml += '<span class="drawer-status-note">· ' + esc(loc(tool.apify.status_label)) + "</span>";
    }
    els.drawerStatusRow.innerHTML = statusHtml;
    renderDrawerSignals(tool);

    els.drawerDesc.textContent = loc(tool.description);

    // tools list
    els.drawerTools.innerHTML = (tool.tools || []).map(function (fn) {
      return (
        "<li>" +
          '<code class="fn-name">' + esc(fn.name) + "</code>" +
          '<p class="fn-desc">' + esc(loc(fn.desc)) + "</p>" +
        "</li>"
      );
    }).join("");

    // connect
    updateConnectPanel();

    // pricing
    var p = tool.pricing || {};
    var unit = loc(p.single_unit);
    var bundleLabel = loc(p.bundle_label);
    var chips =
      '<span class="price-chip price-free"><b>' + esc(p.free_per_day) + "</b>" + esc(t("drawer.free")) + " " + esc(t("drawer.per_day")) + "</span>" +
      '<span class="price-chip">' + esc(t("drawer.single")) + " <b>$" + esc(p.single_usd) + "</b> " + esc(unit) + "</span>" +
      '<span class="price-chip"><b>$' + esc(p.bundle_usd) + "</b> · " + esc(bundleLabel) + "</span>";
    if (p.free_utility) {
      chips += '<span class="price-chip price-free"><b>' + esc(p.free_utility) + "</b>" + esc(t("drawer.always_free")) + "</span>";
    }
    var notes = "";
    if (p.summary) notes += '<p class="price-note">' + esc(loc(p.summary)) + "</p>";
    if (p.subscription_note) notes += '<p class="price-note">' + esc(loc(p.subscription_note)) + "</p>";
    if (p.note) notes += '<p class="price-note">' + esc(loc(p.note)) + "</p>";
    els.drawerPricing.innerHTML = '<div class="price-chips">' + chips + "</div>" + notes;

    // metrics
    els.drawerMetrics.innerHTML = (tool.test_metrics || []).map(function (m) {
      return (
        '<div class="metric-tile">' +
          '<span class="metric-tile-value">' + esc(m.value) + "</span>" +
          '<span class="metric-tile-label">' + esc(loc(m.label)) + "</span>" +
        "</div>"
      );
    }).join("");

    // limits
    els.drawerLimits.innerHTML = (tool.limits || []).map(function (l) {
      return "<li>" + esc(loc(l)) + "</li>";
    }).join("");

    // links
    var links = [];
    var vf = tool.verification || {};
    if (tool.mcpize_url) {
      links.push('<a class="drawer-link primary" href="' + esc(tool.mcpize_url) + '" target="_blank" rel="noopener">' + esc(t("drawer.open_mcpize")) + ' <span aria-hidden="true">↗</span></a>');
    }
    if (vf.glama && vf.glama.url && vf.glama.status === "healthy") {
      links.push('<a class="drawer-link drawer-link-glama" href="' + esc(vf.glama.url) + '" target="_blank" rel="noopener"><img class="glama-mark" src="assets/brand/glama-mark.svg" width="9" height="12" alt="">' + esc(t("drawer.open_glama")) + ' <span aria-hidden="true">↗</span></a>');
    }
    if (vf.mcp_registry && vf.mcp_registry.url) {
      links.push('<a class="drawer-link" href="' + esc(vf.mcp_registry.url) + '" target="_blank" rel="noopener">' + esc(t("drawer.open_registry")) + ' <span aria-hidden="true">↗</span></a>');
    }
    if (tool.apify && tool.apify.url) {
      links.push('<a class="drawer-link" href="' + esc(tool.apify.url) + '" target="_blank" rel="noopener">' + esc(t("drawer.open_apify")) + ' <span aria-hidden="true">↗</span></a>');
    }
    if (tool.health_url) {
      links.push('<a class="drawer-link" href="' + esc(tool.health_url) + '" target="_blank" rel="noopener">' + esc(t("drawer.health")) + ' <span aria-hidden="true">↗</span></a>');
    }
    if (tool.mcp_endpoint) {
      links.push('<button type="button" class="drawer-link" id="copy-endpoint-btn">' + esc(t("drawer.copy_endpoint")) + "</button>");
    }
    els.drawerLinks.innerHTML = links.join("");
    var copyEndpointBtn = $("#copy-endpoint-btn");
    if (copyEndpointBtn) {
      copyEndpointBtn.addEventListener("click", function () {
        copyText(tool.mcp_endpoint, function () { showToast(t("toast.copied_endpoint")); });
      });
    }
  }

  /* ---------- Drawer: open / close ---------- */
  function getFocusable(root) {
    return $$('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])', root)
      .filter(function (el) { return el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement; });
  }

  function openDrawer(toolId, opts) {
    var tool = state.tools.filter(function (x) { return x.id === toolId; })[0];
    if (!tool) return;
    state.activeTool = tool;
    state.connectTab = "claude";
    state.lastFocus = document.activeElement;
    renderDrawer();
    els.drawerRoot.hidden = false;
    document.body.style.overflow = "hidden";
    if (!opts || !opts.fromHash) {
      try { history.replaceState(null, "", "#tool=" + encodeURIComponent(tool.id)); } catch (e) {}
    }
    setTimeout(function () { els.drawerClose.focus(); }, 30);
  }

  function closeDrawer() {
    if (els.drawerRoot.hidden) return;
    els.drawerRoot.hidden = true;
    document.body.style.overflow = "";
    state.activeTool = null;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (state.lastFocus && typeof state.lastFocus.focus === "function") state.lastFocus.focus();
  }

  /* ---------- Events ---------- */
  function bindEvents() {
    // filters
    els.tabs.addEventListener("click", function (ev) {
      var btn = ev.target.closest(".filter-tab");
      if (!btn) return;
      var f = btn.getAttribute("data-filter");
      if (f === state.filter) return;
      state.filter = f;
      $$(".filter-tab", els.tabs).forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      renderCards();
    });

    // cards (click + keyboard)
    els.grid.addEventListener("click", function (ev) {
      var card = ev.target.closest(".tool-card");
      if (card) openDrawer(card.getAttribute("data-tool-id"));
    });
    els.grid.addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      var card = ev.target.closest(".tool-card");
      if (!card) return;
      ev.preventDefault();
      openDrawer(card.getAttribute("data-tool-id"));
    });

    // drawer close
    els.drawerClose.addEventListener("click", closeDrawer);
    els.drawerRoot.addEventListener("click", function (ev) {
      if (ev.target.hasAttribute && ev.target.hasAttribute("data-drawer-close")) closeDrawer();
    });

    // focus trap + ESC
    document.addEventListener("keydown", function (ev) {
      if (els.drawerRoot.hidden) return;
      if (ev.key === "Escape") {
        ev.preventDefault();
        closeDrawer();
        return;
      }
      if (ev.key === "Tab") {
        var focusables = getFocusable(els.drawer);
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (ev.shiftKey && document.activeElement === first) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && document.activeElement === last) {
          ev.preventDefault();
          first.focus();
        } else if (!els.drawer.contains(document.activeElement)) {
          ev.preventDefault();
          first.focus();
        }
      }
    });

    // connect tabs
    els.connectTabs.addEventListener("click", function (ev) {
      var tab = ev.target.closest(".connect-tab");
      if (!tab) return;
      state.connectTab = tab.getAttribute("data-connect-tab");
      updateConnectPanel();
    });

    // copy config
    els.copyConfig.addEventListener("click", function () {
      var text = els.connectCode.textContent;
      if (!text) return;
      copyText(text, function () {
        els.copyConfig.textContent = t("drawer.copied");
        els.copyConfig.classList.add("is-copied");
        showToast(t("toast.copied_config"));
        setTimeout(function () {
          els.copyConfig.textContent = t("drawer.copy");
          els.copyConfig.classList.remove("is-copied");
        }, 1700);
      });
    });

    // language toggle
    $$("[data-lang-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = btn.getAttribute("data-lang-btn");
        if (next === state.lang) return;
        setLang(next);
        showToast(next === "ko" ? t("toast.lang_ko") : t("toast.lang_en"));
      });
    });

    // hash change (deep links)
    window.addEventListener("hashchange", function () {
      var id = parseToolHash();
      if (id && !state.activeTool) openDrawer(id, { fromHash: true });
    });
  }

  function parseToolHash() {
    var m = /[#&]tool=([^&]+)/.exec(location.hash || "");
    return m ? decodeURIComponent(m[1]) : null;
  }

  function setLang(lang) {
    state.lang = lang === "ko" ? "ko" : "en";
    try { localStorage.setItem(STORAGE_KEY, state.lang); } catch (e) {}
    applyStaticText();
    if (state.tools.length) {
      renderCards();
      renderPricingTable();
      if (state.activeTool) renderDrawer();
    }
  }

  /* ---------- Boot ---------- */
  function init() {
    cacheEls();
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    state.lang = saved === "ko" ? "ko" : "en";
    applyStaticText();
    bindEvents();

    fetch(DATA_URL, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        state.meta = data.meta || {};
        state.tools = (data.tools || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
        renderCounts();
        renderCards();
        renderPricingTable();
        var id = parseToolHash();
        if (id) openDrawer(id, { fromHash: true });
      })
      .catch(function (err) {
        if (els.grid) els.grid.innerHTML = '<p class="noscript-note">' + esc(t("error.load")) + "</p>";
        if (window.console && console.error) console.error("[hub] data load failed:", err);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
