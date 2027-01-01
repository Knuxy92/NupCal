# NupCal Background Analysis Jobs โ€” Full Implementation Plan

> เธงเธฑเธเธ—เธตเน 2026-12-31
> Baseline: `main @ b83b970 fix(ui): simplify photo analysis loading text and clamp hold fan names`
> เธชเธ–เธฒเธเธฐ: **เธญเธเธธเธกเธฑเธ•เธดเนเธฅเนเธง (2026-12-31) โ€” เธเธณเธฅเธฑเธเธฅเธเธกเธทเธญเธ—เธณเธ•เนเธญเน€เธเธทเนเธญเธเธ•เธฒเธก wave**
> เธซเธเนเธฒเธ•เธฒ UI: เธญเธเธธเธกเธฑเธ•เธดเนเธฅเนเธงเธเธฒเธ `mockups/pending-analysis-preview-v2.html` (gitignored)
> เน€เธเนเธฒเธซเธกเธฒเธข ops: Vercel Hobby (เธเธฃเธต), เธเธนเนเนเธเนเธเธเน€เธ”เธตเธขเธง เนเธเนเธเธฒเธเน€เธเธฒ, เนเธกเนเธกเธต deploy/rebuild APK เธเธเธเธงเนเธฒเธเธฐเธชเธฑเนเธเนเธขเธ

## 1. เน€เธเนเธฒเธซเธกเธฒเธข

1. เธเธนเนเนเธเนเธเธ”เธงเธดเน€เธเธฃเธฒเธฐเธซเนเนเธฅเนเธงเธเธดเธ”เนเธ—เนเธ/เธญเธญเธเธเธฒเธเธซเธเนเธฒเนเธเธเนเธญเธ เธเธฒเธเธขเธฑเธเธเธดเธ”เธ•เนเธญเธเธ server เนเธฅเธฐเธเธฅเนเธกเนเธซเธฒเธข
2. เธเธฅเธฑเธเธกเธฒเน€เธเธดเธ”เนเธญเธเนเธฅเนเธงเธฃเธฐเธเธเธ”เธถเธเธชเธ–เธฒเธเธฐ/เธเธฅเธ•เนเธญ เธเธฑเธเธ—เธถเธเธกเธทเนเธญเนเธซเนเธญเธฑเธ•เนเธเธกเธฑเธ•เธดเธเธฃเธฑเนเธเน€เธ”เธตเธขเธง
3. เธเธฒเธเธงเธดเน€เธเธฃเธฒเธฐเธซเนเธ•เนเธญเธเธ—เธณเนเธ”เนเธญเธขเนเธฒเธเน€เธ”เธตเธขเธงเน€เธ—เนเธฒเธเธฑเนเธ: เธซเนเธฒเธก client เน€เธฅเธทเธญเธ workflow/step/model/prompt/URL/webhook/เน€เธเธฃเธทเนเธญเธเธกเธทเธญเธญเธทเนเธ
4. เธกเธต rate limit + เธเธเธฃเธฒเธขเธงเธฑเธ/เธฃเธฒเธขเน€เธ”เธทเธญเธ + kill switch เธเธฑเธเนเธเนเธเธฃเธตเธเธเน€เธเธดเธ Hobby เนเธฅเธฐเธเธฑเธ abuse
5. UI pending cards เธกเธตเน€เธเธเธฒเธฐเธซเธเนเธฒเนเธฃเธ (Home) เนเธฅเธฐ History เธ•เธฒเธก mockup v2; เธซเธเนเธฒ Capture เนเธกเนเน€เธเธฅเธตเนเธขเธเธซเธเนเธฒเธ•เธฒ

## 2. เธเธญเธเน€เธเธ•

### เธ—เธณ
- Vercel Workflows + IndexedDB pending draft + provider polling/auto-save
- Jobs API: เธชเธฃเนเธฒเธเธเธฒเธ, เน€เธเนเธเธชเธ–เธฒเธเธฐ, เธฅเธเธเธฒเธ เธเธฃเนเธญเธก signed job token
- Shared validator/analyzer service, hardening legacy `/api/analyze` เน€เธ”เธดเธก เนเธฅเธฐเธเธเนเธงเนเน€เธเนเธ fallback
- Rate limit 2 เธเธฑเนเธ: Vercel WAF (Hobby 1 rule) + Upstash Redis เธเนเธฒเธ Vercel Marketplace (free tier) เธชเธณเธซเธฃเธฑเธ quota/เธเธ
- Pending cards เนเธ Home/History + interaction เธ•เธฒเธก mockup v2
- Tests เธ”เนเธงเธข `bun test` (เนเธกเนเน€เธเธดเนเธก test framework), env/Vercel setup docs, kill switch

### เนเธกเนเธ—เธณ
- เน€เธเธฅเธตเนเธขเธเธซเธเนเธฒเธ•เธฒ/เธเธญเธฃเนเธก/decor เธเธญเธเธซเธเนเธฒ Capture (เนเธเนเธ•เนเธญ submit เน€เธเนเธฒเธเธฑเธ provider; loading เนเธฅเธฐ `CalorieResult` เน€เธ”เธดเธกเธขเธฑเธเน€เธซเธกเธทเธญเธเน€เธ”เธดเธก)
- Push notification เธ•เธญเธเนเธญเธเธเธดเธ”เธชเธเธดเธ— (เธเธฅเธเธฐเธฃเธญเนเธฅเธฐ auto-save เธ•เธญเธเน€เธเธดเธ”เนเธญเธเธเธฃเธฑเนเธเธ–เธฑเธ”เนเธ)
- Sync เธซเธฅเธฒเธขเธญเธธเธเธเธฃเธ“เน / login / เธเธฑเธเธเธตเธเธนเนเนเธเน
- เน€เธเธฅเธตเนเธขเธเนเธกเน€เธ”เธฅ Gemini (`gemini-helium` primary + `gemini-3.8-flash` fallback เธเธเน€เธ”เธดเธก)
- Deploy Vercel เธซเธฃเธทเธญ rebuild APK (เธ•เนเธญเธเธชเธฑเนเธเนเธขเธ)

## 3. เธชเธ–เธฒเธเธฑเธ•เธขเธเธฃเธฃเธก

```
Capture (Camera)
  โ””โ”€ provider.submitAnalysis(request, mealType)
       1) เธเธฑเธเธ—เธถเธ draft เธฅเธ IndexedDB pendingAnalyses (เธเนเธญเธเธขเธดเธ network)
       2) POST /api/analyze/jobs  { request }
            strict validate + rate limit + budget
            start(analyzeMealWorkflow, [request])   โ fixed workflow เน€เธ”เธตเธขเธง
          โ 201 { jobId, runId, jobToken, expiresAt }
       3) update draft = queued + เน€เธเนเธ token/runId

Vercel Workflow (Hobby, Fluid Compute โค300s)
  analyzeMealWorkflow  ('use workflow')  โ’  analyzeMealStep ('use step', maxRetries = 1)
     โ””โ”€ analyzeService.runAnalyzeRequest(request)
          โ”โ”€ mode food  โ’ analyzeFood(images, description)
          โ”โ”€ mode label โ’ analyzeNutritionLabel(images, description)
          โ””โ”€ mode text  โ’ analyzeText(items, details)
     (เนเธกเน€เธ”เธฅfixเนเธ lib/gemini.ts; step normalize เธเธฅเนเธฅเธฐเธเธทเธ AIAnalysisResult)

Provider (mounted เธ—เธตเน app/layout.tsx)
  poll GET /api/analyze/jobs/[runId]  Authorization: Bearer <jobToken>
    pending/running โ’ เธเธเธชเธ–เธฒเธเธฐ เธฃเธญ poll เธ•เนเธญ (1.5s โ’ 3s โ’ 5s)
    completed       โ’ validate result โ’ atomic finalize เธฅเธ meals + เธฅเธ draft
                      โ’ toast + refresh Home/History โ’ DELETE job เนเธเธ best-effort
    failed/expired  โ’ เธเธฒเธฃเนเธ”เธชเธ–เธฒเธเธฐเธเธดเธ”เธเธฅเธฒเธ” เธเธธเนเธกเธฅเธญเธเธญเธตเธเธเธฃเธฑเนเธ/เธขเธเน€เธฅเธดเธ

Home / History
  เธญเนเธฒเธ pending drafts เธเธฒเธ provider โ’ เนเธชเธ”เธ pending cards เธเนเธญเธเธฃเธฒเธขเธเธฒเธฃเธ—เธตเนเธเธฑเธเธ—เธถเธเนเธฅเนเธง
```

## 4. Data contracts

### 4.1 Analyze request (canonical, เนเธเนเธเธฑเธ jobs route)
```ts
type AnalyzeJobRequest =
  | { mode: "food";  images: string[]; description?: string }
  | { mode: "label"; images: string[]; description?: string }
  | { mode: "text";  items: { name: string; amount?: string }[]; details?: string };
```
- jobs route เธฃเธฑเธเน€เธเธเธฒเธฐ canonical เธฃเธนเธเธเธตเน เนเธกเนเธฃเธฑเธ alias เน€เธเนเธฒ (`base64`, `name`, `amount` เธเธฑเนเธเธเธ)
- legacy `/api/analyze` เธฃเธฑเธ canonical + alias เน€เธ”เธดเธกเธ•เนเธญเนเธ”เน เนเธ•เนเนเธเน validator/limits/rate limit เธเธธเธ”เน€เธ”เธตเธขเธงเธเธฑเธ
- เธซเนเธฒเธกเธกเธต key เธญเธทเนเธเธเธญเธเน€เธซเธเธทเธญเธเธฒเธเธ—เธตเนเธเธณเธซเธเธ” (unknown key เธ—เธฑเนเธเธเธฑเนเธเธเธเนเธฅเธฐเนเธ item โ’ 400)
- เธเนเธญเธเธงเธฒเธก: `description โค 500`, `details โค 1000`; text items 1โ€“12, `name` 1โ€“120, `amount โค 80`; trim + เธ•เธฑเธ” item เธเธทเนเธญเธงเนเธฒเธเน€เธซเธกเธทเธญเธเน€เธ”เธดเธก

### 4.2 Pending draft (IndexedDB `pendingAnalyses`)
```ts
type PendingAnalysisStatus = "submitting" | "queued" | "running" | "failed" | "expired";
interface PendingAnalysis {
  id: string;                 // UUID เธเธฑเนเธ client
  jobId?: string;             // "job_" + 8 hex เธเธฒเธ server (เนเธเนเนเธชเธ”เธ/เธเธฑเธ”เธฅเธญเธ)
  runId?: string;             // Vercel runId
  jobToken?: string;          // signed token (เน€เธเนเธเนเธเน€เธเธฃเธทเนเธญเธเน€เธ—เนเธฒเธเธฑเนเธ)
  mode: "food" | "label" | "text";
  mealType: "meal" | "snack";
  request: AnalyzeJobRequest; // เน€เธเนเธเนเธงเน retry/create run เนเธซเธกเน
  status: PendingAnalysisStatus;
  errorCode?: string;
  errorMessage?: string;      // เธเนเธญเธเธงเธฒเธกเนเธ—เธข generic เน€เธ—เนเธฒเธเธฑเนเธ
  createdAt: number;
  updatedAt: number;
  expiresAt?: number;         // token expiry (epoch ms)
}
```
- `submitting` เธ—เธตเนเธเนเธฒเธเธซเธฅเธฑเธ reload โ’ เน€เธเธฅเธตเนเธขเธเน€เธเนเธ `failed` code `SUBMIT_INTERRUPTED` (เธซเนเธฒเธก auto-resubmit เน€เธญเธ เน€เธเธฃเธฒเธฐเธญเธฒเธเธกเธต run เธ–เธนเธเธชเธฃเนเธฒเธเนเธเนเธฅเนเธง)
- เธเธณเธเธฑเธ” active drafts เธชเธนเธเธชเธธเธ” 3 เธฃเธฒเธขเธเธฒเธฃ (submitting/queued/running)

### 4.3 Jobs API responses
- `POST /api/analyze/jobs` โ’ `201 { jobId, runId, jobToken, expiresAt }`
- `GET /api/analyze/jobs/[runId]` โ’ `{ status: "queued" | "running" }` เธซเธฃเธทเธญ
  `{ status: "completed", result: AIAnalysisResult }` เธซเธฃเธทเธญ
  `{ status: "failed", code, message } ` (เธเนเธญเธเธงเธฒเธกเนเธ—เธข generic)
- `DELETE /api/analyze/jobs/[runId]` โ’ `204` (idempotent เธ–เนเธฒ run เธ–เธนเธเธฅเธ/เธซเธกเธ”เธญเธฒเธขเธธเนเธเนเธฅเนเธง)
- error เธญเธทเนเธ: `{ code, error }` + HTTP status เธ—เธตเนเน€เธซเธกเธฒเธฐเธชเธก (400/401/413/429/503) + `Cache-Control: no-store`
- GET เธ•เนเธญเธเน€เธเนเธ `await run.status` เธเนเธญเธเน€เธชเธกเธญ เธซเนเธฒเธก await `returnValue` เธเธ“เธฐ Run เธขเธฑเธเนเธกเน completed

### 4.4 Meal เธ—เธตเนเธเธฑเธเธ—เธถเธเธเธฒเธเธเธฅเธเธฒเธ
- food/label: `imageData = request.images[0]`, `imageDatas = request.images` (เธ—เธธเธเนเธเธ•เธฒเธกเธฅเธณเธ”เธฑเธ)
- text: `imageData = ""`, เนเธกเนเธกเธต `imageDatas`
- metadata: `{ ...result, type: mealType }` (`description, calories, protein, carbs, fat, artId?, items?`)
- เนเธเน `Meal` เน€เธ”เธดเธกเนเธ `lib/storage.ts` เนเธกเน bump schema เธเธญเธ `meals`

### 4.5 Error handling เนเธฅเธฐ retry matrix (เธซเนเธฒเธก auto retry เธงเธเนเธกเนเธเธณเธเธฑเธ”)
| เธเธธเธ”เธ—เธตเน error | เน€เธเธดเธ”เธญเธฐเนเธฃเธ•เนเธญ | เนเธเธฃ retry | เธเธฅเธเธฑเธเธเธนเนเนเธเน |
|---|---|---|---|
| Gemini 5xx / 502 / 503 / 504 / timeout / เน€เธเนเธ•เธซเธฅเธธเธ”เนเธ step | throw error เธเธเธ•เธดเนเธซเน Workflow เธเธฑเธ”เธเธฒเธฃ | Vercel Workflows retry step `maxRetries = 1` โ’ เธขเธดเธ Gemini เธ—เธฑเนเธเธซเธกเธ” 2 เธเธฃเธฑเนเธ | เธ–เนเธฒเธขเธฑเธเนเธกเนเธเนเธฒเธ run เน€เธเนเธ `failed` โ’ เธเธฒเธฃเนเธ” `เธงเธดเน€เธเธฃเธฒเธฐเธซเนเนเธกเนเธชเธณเน€เธฃเนเธ` + `เธฅเธญเธเธญเธตเธเธเธฃเธฑเนเธ` / `เธขเธเน€เธฅเธดเธ` |
| Gemini 400 / 401 / 403 / 429 quota / validation error | เนเธขเธ `FatalError` | เนเธกเน retry เน€เธฅเธข (เธเธฑเธเน€เธชเธตเธข quota เนเธฅเธฐเธขเธดเธเธเนเธณเน€เธเธฅเนเธฒ) | run เน€เธเนเธ `failed` เธ—เธฑเธเธ—เธต โ’ เธเธฒเธฃเนเธ” `เธงเธดเน€เธเธฃเธฒเธฐเธซเนเนเธกเนเธชเธณเน€เธฃเนเธ` + `เธฅเธญเธเธญเธตเธเธเธฃเธฑเนเธ` / `เธขเธเน€เธฅเธดเธ` |
| Client poll `GET` เนเธ”เธเน€เธเนเธ•เธซเธฅเธธเธ” / 5xx / 429 | เนเธกเนเน€เธเธฅเธตเนเธขเธเธชเธ–เธฒเธเธฐ job | provider poll เธ•เนเธญเธ”เนเธงเธข backoff เธชเธนเธเธชเธธเธ” 15 เธงเธด (เน€เธเธฒเธฃเธ `Retry-After`) เนเธกเนเธกเธตเธเธฒเธฃเน€เธฃเธตเธขเธ Gemini เนเธซเธกเน | เธเธฒเธฃเนเธ”เธขเธฑเธเนเธชเธ”เธ `เธเธณเธฅเธฑเธเธเธณเธเธงเธ“...`; เธ–เนเธฒ token เธซเธกเธ”เธญเธฒเธขเธธ/401/404 โ’ `expired` + `เธฅเธญเธเธญเธตเธเธเธฃเธฑเนเธ` / `เธขเธเน€เธฅเธดเธ` |
| `POST /api/analyze/jobs` เธ•เธญเธ 4xx/429/503 เธ—เธตเนเธฃเธนเนเธเธฅเธเธฑเธ” | server เนเธกเนเธชเธฃเนเธฒเธ run | เนเธกเน retry เธญเธฑเธ•เนเธเธกเธฑเธ•เธด | draft เน€เธเนเธ `failed` + เธเธฒเธฃเนเธ” `เธงเธดเน€เธเธฃเธฒเธฐเธซเนเนเธกเนเธชเธณเน€เธฃเนเธ`/`เธชเนเธเธเธฒเธเนเธกเนเธชเธณเน€เธฃเนเธ` + `เธฅเธญเธเธญเธตเธเธเธฃเธฑเนเธ` / `เธขเธเน€เธฅเธดเธ` (เธ–เนเธฒเธขเธฑเธเธญเธขเธนเน Capture เนเธชเธ”เธ error เน€เธ”เธดเธกเนเธฅเนเธงเธฅเธ failed draft) |
| `POST` เนเธ”เน 502 / timeout / เน€เธเนเธ•เธซเธฅเธธเธ” เนเธกเนเธฃเธนเนเธงเนเธฒ server เธฃเธฑเธเธเธฒเธเธซเธฃเธทเธญเธขเธฑเธ | draft เธ–เธนเธเธเธฑเธเธ—เธถเธเนเธ IndexedDB เธเนเธญเธเธชเนเธเนเธฅเนเธง; server เธญเธฒเธเธชเธฃเนเธฒเธ run เนเธเนเธฅเนเธงเธซเธฃเธทเธญเนเธกเนเธเนเนเธ”เน | **เธซเนเธฒเธก auto-resubmit**; เธ–เนเธฒ reload เน€เธเธญ `submitting` โ’ `failed` code `SUBMIT_INTERRUPTED` | เธเธฒเธฃเนเธ” `เธชเนเธเธเธฒเธเนเธกเนเธชเธณเน€เธฃเนเธ` + `เธฅเธญเธเธญเธตเธเธเธฃเธฑเนเธ` / `เธขเธเน€เธฅเธดเธ`; เธเธ”เธฅเธญเธเน€เธญเธเธเธฐเธชเธฃเนเธฒเธ run เนเธซเธกเน (run เน€เธเนเธฒเธ–เนเธฒเธกเธตเธเธฐเธเธเน€เธญเธ/เธซเธกเธ”เธญเธฒเธขเธธเนเธ 1 เธงเธฑเธ) |
| `DELETE` run เธซเธฅเธฑเธเธเธฑเธเธ—เธถเธเธกเธทเนเธญเธชเธณเน€เธฃเนเธเธฅเนเธกเน€เธซเธฅเธง | meal เธเธฑเธเธ—เธถเธเนเธฅเนเธง เนเธกเนเธขเนเธญเธเธเธฅเธฑเธ | best-effort | payload เธเธญเธ run เธ–เธนเธเธฅเธเธญเธฑเธ•เนเธเธกเธฑเธ•เธดเธ•เธฒเธก TTL 1 เธงเธฑเธเธเธญเธ Hobby |
| Legacy `POST /api/analyze` error | เธ•เธญเธ generic 502/429 เธ•เธฒเธกเน€เธ”เธดเธก (เนเธกเนเธชเนเธ raw provider error) | เนเธกเนเธกเธต auto retry | Capture เนเธชเธ”เธ error เนเธซเนเธเธนเนเนเธเนเธเธ”เธงเธดเน€เธเธฃเธฒเธฐเธซเนเนเธซเธกเนเน€เธญเธ |

- เธเธฒเธฃเธเธ” `เธฅเธญเธเธญเธตเธเธเธฃเธฑเนเธ` เธเธทเธญเธเธฒเธฃเธชเธฃเนเธฒเธ job/run เนเธซเธกเนเธเธฒเธ draft เน€เธ”เธดเธกเนเธเน€เธเธฃเธทเนเธญเธ (เธเธฑเธ quota เนเธซเธกเน) เนเธกเนเนเธเนเธเธฒเธฃ retry เธญเธฑเธ•เนเธเธกเธฑเธ•เธดเธเธญเธ client
- Client เนเธกเนเธกเธต loop เธชเธฃเนเธฒเธ job เนเธซเธกเนเน€เธญเธเธ—เธธเธเธเธฃเธ“เธต; active drafts เธขเธฑเธเธเธณเธเธฑเธ” โค 3

## 5. Security plan

### 5.1 เธเธฑเธเธเธฑเธเธงเนเธฒเธเธฒเธเธ—เธณเนเธ”เนเธญเธขเนเธฒเธเน€เธ”เธตเธขเธง
- Route import `analyzeMealWorkflow` เนเธเธ static เนเธฅเธฐเน€เธฃเธตเธขเธ `start(analyzeMealWorkflow, [validatedRequest])` เน€เธ—เนเธฒเธเธฑเนเธ; เนเธกเนเธกเธต endpoint เธฃเธฑเธเธเธทเนเธญ workflow/step/action
- เนเธกเนเธกเธต field เธเธญเธ client เธชเธณเธซเธฃเธฑเธ model, prompt, tools, URL, webhook, callback, headers เธซเธฃเธทเธญ timeout; เธเนเธฒเนเธกเน€เธ”เธฅ fix เนเธ `lib/gemini.ts`
- Workflow เธ—เธณเนเธ”เนเนเธเนเธชเนเธ request เน€เธเนเธฒ step เน€เธ”เธตเธขเธง เธเธถเนเธ branch เธ•เธฒเธก `mode` เนเธเธเธฑเธเธเนเธเธฑเธเน€เธ”เธดเธก 3 เธ•เธฑเธง (`analyzeFood`/`analyzeNutritionLabel`/`analyzeText`) เน€เธ—เนเธฒเธเธฑเนเธ
- เนเธกเนเธกเธต `"use server"` เนเธ module workflow; เนเธกเนเธกเธต dynamic import/eval เธเธฒเธ input
- Step เธเธทเธเธเธฅเธเนเธฒเธ `normalizeResult` เน€เธ”เธดเธก (items เธชเธนเธเธชเธธเธ” 12 เธ•เธฒเธก contract) เนเธฅเธฐ step `maxRetries = 1`; error เธ—เธตเน retry เนเธกเนเธกเธตเธเธฃเธฐเนเธขเธเธเน (validation/4xx/429 provider) เนเธขเธ `FatalError` เน€เธเธทเนเธญเนเธกเนเนเธซเนเน€เธชเธตเธข quota เธเนเธณ
- Workflow เธ—เธณเธเธฒเธเนเธกเนเน€เธเธดเธเธเธฃเธญเธ Hobby 300s เธ•เนเธญ function; เนเธเน step เน€เธ”เธตเธขเธงเน€เธเธทเนเธญเธฅเธ” event/data written

### 5.2 เธ•เธฃเธงเธ input เน€เธเนเธก (server-side เน€เธ—เนเธฒเธเธฑเนเธ)
- Content-Type เธ•เนเธญเธเน€เธเนเธ JSON, เธ•เธฃเธงเธ `Content-Length` เนเธฅเธฐเธญเนเธฒเธ body เนเธเธเธเธณเธเธฑเธ” โค 4,500,000 bytes (เน€เธเธดเธ โ’ 413)
- เธ•เธฃเธงเธ object เนเธเธ allowlist เธ—เธธเธเธเธฑเนเธ; reject unknown key, key เธเธดเธ”เธเธเธดเธ”, เธเนเธฒเน€เธเธดเธ bound, array เธงเนเธฒเธ/เน€เธเธดเธเธเธณเธเธงเธ
- เธฃเธนเธเธ เธฒเธ: array 1โ€“8, เนเธ•เนเธฅเธฐเธญเธฑเธเน€เธเนเธ string data URL เธฃเธนเธเนเธเธ `data:image/(jpeg|png|webp);base64,...` เน€เธ—เนเธฒเธเธฑเนเธ
  - base64 เธ•เนเธญเธฃเธนเธ โค 6,000,000 chars เนเธฅเธฐเธฃเธงเธก โค 4,000,000 chars (เธ•เธฒเธกเน€เธ”เธดเธก)
  - decode เนเธฅเนเธงเน€เธเนเธ magic bytes เธ•เธฃเธเธเธฑเธ MIME เธ—เธตเนเธเธฃเธฐเธเธฒเธจ: JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`
  - reject `http(s)://`, `file://`, SVG, HTML, data URL เธเธเธดเธ”เธญเธทเนเธ
- **เนเธกเนเธกเธตเธเธฒเธฃ fetch URL เนเธ” เน เธเธฒเธ input** โ’ เธ•เธฑเธ” SSRF/redirect/callback เธ—เธฑเนเธเธซเธกเธ”; outbound เธกเธตเน€เธเธเธฒเธฐเน€เธฃเธตเธขเธ Gemini เธ”เนเธงเธขเธเนเธฒ model fix
- Legacy `/api/analyze` เนเธเน parser/limits/rate limit เธเธธเธ”เน€เธ”เธตเธขเธงเธเธฑเธ (เธฃเธญเธเธฃเธฑเธ alias เน€เธเนเธฒเน€เธเธเธฒเธฐ route เธเธตเน)

### 5.3 Job token (เนเธกเนเน€เธเธทเนเธญ runId เน€เธเธฅเนเธฒ เน)
- `jobId = "job_" + randomBytes(4).toString("hex")` เนเธเนเนเธชเธ”เธ/เธเธฑเธ”เธฅเธญเธเน€เธ—เนเธฒเธเธฑเนเธ **เนเธกเนเนเธเนเธ•เธฑเธงเธขเธทเธเธขเธฑเธเธชเธดเธ—เธเธดเน**
- `jobToken` = compact HMAC-SHA256 token (base64url payload.signature) claims `{ v:1, runId, jobId, mode, iat, exp }` เธญเธฒเธขเธธ 24 เธเธฑเนเธงเนเธกเธ
- Secret: `JOB_TOKEN_SECRET` เธญเนเธฒเธเธเธฑเนเธ server เน€เธ—เนเธฒเธเธฑเนเธ, เธขเธฒเธง โฅ 32 chars; เธ–เนเธฒเนเธกเนเธกเธต/เธชเธฑเนเธเน€เธเธดเธเนเธ production โ’ fail closed (503/500 เนเธ”เธขเนเธกเนเน€เธเธขเธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”)
- เธ•เธฃเธงเธเธ”เนเธงเธข `crypto.timingSafeEqual`; เธ•เธฃเธงเธ signature + exp + runId เธ•เธฃเธเธเธฑเธ path; เนเธเน token เธเนเธฒเธ `Authorization: Bearer <jobToken>` เน€เธ—เนเธฒเธเธฑเนเธ (เนเธกเนเธญเธขเธนเนเนเธ URL, เนเธกเน log)
- GET/DELETE เธ•เนเธญเธเธกเธต token valid เธเธญเธ runId เธเธฑเนเธ; token เธเธดเธ”/เธซเธกเธ”เธญเธฒเธขเธธ/เธเธนเธเธเธฑเธ run เธญเธทเนเธ โ’ 401/404 เนเธเธ generic เนเธกเนเธเธญเธเธงเนเธฒ run เธกเธตเธเธฃเธดเธเธซเธฃเธทเธญเนเธกเน
- Token เธญเธฒเธขเธธ 24 เธเธก.; draft เธ—เธตเนเธขเธฑเธเนเธกเนเธเธเนเธฅเธฐเธ•เธฃเธงเธเธชเธ–เธฒเธเธฐเนเธกเนเนเธ”เนเธเธฐเธเธฅเธฒเธขเน€เธเนเธ `expired` เนเธซเนเธเธนเนเนเธเน retry (เธชเธฃเนเธฒเธ run เนเธซเธกเนเธเธฒเธ draft) เธซเธฃเธทเธญเธขเธเน€เธฅเธดเธ
- เธ•เธญเธเธเธฅเธฑเธ error เน€เธเนเธ code + เธเนเธญเธเธงเธฒเธกเนเธ—เธข generic; เธซเนเธฒเธกเธชเนเธ raw Gemini error, stack trace, เธเธทเนเธญ model, prompt เธซเธฃเธทเธญเธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ” provider เนเธซเน client
- Log เน€เธเธเธฒเธฐ metadata เธ—เธตเนเธเธณเน€เธเนเธ (route, status code, jobId/runId เธ—เธตเนเนเธกเนเนเธเน token, duration, error code) เธซเนเธฒเธก log body, เธ เธฒเธ base64, เธเนเธญเธเธงเธฒเธกเธญเธฒเธซเธฒเธฃ, token เธซเธฃเธทเธญ secret

### 5.4 HTTP / headers
- เธ•เธฃเธงเธ method allowlist (405), `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`
- เนเธกเนเน€เธเธดเธ” CORS (same-origin เน€เธ—เนเธฒเธเธฑเนเธ); เนเธกเนเธกเธต cookie auth เธเธถเธเนเธกเนเน€เธเธดเนเธก CSRF token เนเธ•เนเธ•เธฃเธงเธ `Origin` เนเธซเนเธ•เธฃเธเธเธฑเธ host เธเธญเธเนเธญเธเธ–เนเธฒเธกเธต header ( Capacitor WebView เนเธซเธฅเธ”เธเธฒเธ origin เน€เธ”เธตเธขเธงเธเธฑเธ )
- Response result เธ–เธนเธ validate เธเนเธณเธ”เนเธงเธข parser เธเธฅเธฒเธเธเนเธญเธเธเธฑเธเธ—เธถเธเธฅเธ IndexedDB

### 5.5 Rate limiting + เธเธ (layered)

| เธเธฑเนเธ | เธเธญเธเน€เธเธ• | เธเนเธฒเน€เธฃเธดเนเธกเธ•เนเธ | key / เธซเธกเธฒเธขเน€เธซเธ•เธธ |
|---|---|---|---|
| Vercel WAF (Hobby 1 rule) | `POST` path เธเธถเนเธเธ•เนเธ `/api/analyze` | 10 req / 10 เธเธฒเธ—เธต เธ•เนเธญ IP, fixed window | เธเธฑเธเนเธขเธเธ•เธฒเธก region; เธ•เธญเธ 429; เน€เธเนเธเธเธฑเนเธเธซเธเนเธฒ |
| Upstash: POST jobs + legacy | เธ•เนเธญ IP | 6 เธเธฃเธฑเนเธ / 5 เธเธฒเธ—เธต | 429 + `Retry-After` |
| Upstash: เธเธเธฃเธงเธก | global | 40 เธเธฒเธ / เธงเธฑเธ, 600 เธเธฒเธ / เน€เธ”เธทเธญเธ | เธเธฑเธเธ—เธฑเนเธ jobs เนเธฅเธฐ legacy |
| Upstash: เธเธเธเนเธญเธกเธนเธฅ | global | 10 MB / เธงเธฑเธ, 250 MB / เน€เธ”เธทเธญเธ | เธเธฑเธ byte เธเธญเธ request body (base64+เธเนเธญเธเธงเธฒเธก) |
| Upstash: GET status | เธ•เนเธญ token (hash) / เธ•เนเธญ IP | 90 / เธเธฒเธ—เธต เธ•เนเธญ token, 180 / เธเธฒเธ—เธต เธ•เนเธญ IP | poll เธ–เธตเนเน€เธเธดเธ โ’ 429 |
| Upstash: DELETE | เธ•เนเธญ token / เธ•เนเธญ IP | 20 / 5 เธเธฒเธ—เธต, 60 / เธเธฒเธ—เธต | เธเธฑเธเธขเธดเธเธฅเธเธ–เธตเน |
| Upstash: auth เธเธดเธ”/เนเธกเนเธกเธต token | เธ•เนเธญ IP | 60 / เธเธฒเธ—เธต | เธเธฑเธเน€เธ”เธฒ/เธขเธดเธเธ–เธฅเนเธก |
| Local | client | active drafts โค 3 | เธเนเธญเธเธเธฑเธเธเธฒเธเธเนเธฒเธเน€เธขเธญเธฐ |

- เนเธเน Upstash Redis เธเนเธฒเธ Vercel Marketplace (free tier 250MB / 500k commands/เน€เธ”เธทเธญเธ) เนเธ”เธขเน€เธฃเธตเธขเธ REST เธ”เนเธงเธข Lua script เนเธเธ atomic (เนเธกเนเน€เธเธดเนเธก SDK dependency เธ–เนเธฒเนเธกเนเธเธณเน€เธเนเธ)
- Production: เธ–เนเธฒเธ•เธฑเนเธเธเนเธฒ Redis/token secret เนเธกเนเธเธฃเธ โ’ **fail closed** (503) เนเธกเนเธขเธญเธกเนเธซเนเน€เธฃเธตเธขเธ Gemini เนเธเธเนเธกเนเธกเธตเน€เธเธ”เธฒเธ
- Development: เนเธเน in-memory limiter เนเธ”เนเน€เธเธเธฒเธฐเน€เธกเธทเนเธญ `NODE_ENV !== "production"` เนเธฅเธฐเนเธกเนเธกเธต env (เธกเธต warning); เธซเนเธฒเธกเนเธเนเนเธ production
- เน€เธเธดเธ quota โ’ 429 JSON generic + `Retry-After`; เธเธเธเนเธญเธกเธนเธฅเธฃเธฒเธขเน€เธ”เธทเธญเธเน€เธเธดเธ โ’ 429/503 เธเธฃเนเธญเธกเธเนเธญเธเธงเธฒเธกเนเธ—เธขเธงเนเธฒเนเธเนเธเธฒเธเธเธฃเธเนเธเธงเธ•เธฒเธเธฑเนเธงเธเธฃเธฒเธง
- Kill switch: `BACKGROUND_ANALYSIS_ENABLED=false` โ’ POST jobs เธ•เธญเธ 503 (เธซเธขเธธเธ”เธชเธฃเนเธฒเธเธเธฒเธเนเธซเธกเน) เนเธ•เน GET/DELETE เธเธญเธเธเธฒเธเน€เธ”เธดเธกเธขเธฑเธเธ—เธณเธเธฒเธเนเธซเน drain; legacy route เธเธดเธ”เธ•เธฒเธก option เน€เธ”เธตเธขเธงเธเธฑเธ? (legacy เธขเธฑเธเนเธเน rate limit/เธเธเน€เธ”เธดเธก; เน€เธเธดเธ”/เธเธดเธ”เนเธ”เนเนเธขเธ)
- เธ•เธฑเธงเน€เธฅเธเธ—เธฑเนเธเธซเธกเธ”เธเธฃเธฑเธเธเนเธฒเธ env เนเธ”เน: `ANALYZE_IP_LIMIT`, `ANALYZE_DAILY_JOBS`, `ANALYZE_MONTHLY_JOBS`, `ANALYZE_DAILY_BYTES`, `ANALYZE_MONTHLY_BYTES` (เธเนเธฒ default เธ•เธฒเธกเธ•เธฒเธฃเธฒเธ)

### 5.6 เน€เธซเธ•เธธเธเธฅเธ—เธตเนเน€เธเนเธฒเธเธฑเธ Hobby
- Workflows Hobby: 50,000 events/เน€เธ”เธทเธญเธ, 1 GB data written/เน€เธ”เธทเธญเธ, เน€เธเนเธ payload 1 เธงเธฑเธเธซเธฅเธฑเธเธเธ
- เธเธ input 250 MB/เน€เธ”เธทเธญเธ เนเธกเน workflow เน€เธเธตเธขเธเธเนเธณเธซเธฅเธฒเธขเธฃเธญเธ (start/step/result) เธเธฒเธ”เธงเนเธฒเนเธเน data written เนเธกเนเน€เธเธดเธ ~0.75โ€“1 GB; เธเธฒเธเธเธฃเธดเธเธเธญเธเธเธนเนเนเธเนเธเธเน€เธ”เธตเธขเธงเน€เธเธฒเธเธงเนเธฒเธเธตเนเธกเธฒเธ
- เธเธ 40 เธเธฒเธ/เธงเธฑเธ + 10 MB/เธงเธฑเธ เธ—เธณเนเธซเนเธ—เธฑเนเธเน€เธ”เธทเธญเธเธญเธขเธนเนเนเธเธเธฃเธญเธ; Upstash commands เธ—เธตเนเนเธเนเธซเธฅเธฑเธเธซเธกเธทเนเธโ€“เธซเธฅเธฑเธเนเธชเธเธ•เนเธณเธเธงเนเธฒ 500k เธกเธฒเธ
- WAF 1M allowed requests/เน€เธ”เธทเธญเธ เน€เธซเธฅเธทเธญเน€เธเธทเธญ; เธเนเธญเธเธณเธเธฑเธ” Hobby เธเธทเธญ 1 rule / fixed window / per-region เธเธถเธเธ•เนเธญเธเธกเธต Upstash เน€เธเนเธเธเธฑเนเธเธซเธฅเธฑเธ

## 6. UI Plan (เธ•เธฒเธก mockup v2 เธ—เธตเนเธญเธเธธเธกเธฑเธ•เธด)

Reference (gitignored, เธซเนเธฒเธก commit): `mockups/pending-analysis-preview-v2.html` + `.png`
เธซเธฅเธฑเธเธเธฒเธฃ: เนเธเนเธเธฃเธญเธ/เนเธ—เธ/เธเธญเธเธ•เนเน€เธ”เธตเธขเธงเธเธฑเธเธเธณเธฃเนเธ”เน€เธ”เธดเธกเธ—เธธเธเธญเธขเนเธฒเธ; **Job ID เธเนเธญเธเนเธงเนเน€เธเนเธเธเนเธฒเน€เธฃเธดเนเธกเธ•เนเธ** เนเธชเธ”เธเน€เธเธเธฒเธฐเธ•เธญเธ hover/focus/hold; animation เธ•เนเธญเธเธงเธเธฅเธทเนเธเนเธกเนเธเนเธฒเธเธ—เธตเนเธกเธธเธก

### 6.1 Home (เธซเธเนเธฒเนเธฃเธ)
- เนเธ—เธฃเธ pending rows เนเธงเนเธเธเธชเธธเธ”เธเธญเธ `.recent-list` เน€เธซเธเธทเธญเธกเธทเนเธญเธ—เธตเนเธเธฑเธเธ—เธถเธเนเธฅเนเธง
- เธฃเธงเธก pending + recent เธ—เธตเนเนเธชเธ”เธเนเธ Home เธชเธนเธเธชเธธเธ” 3 เนเธ–เธง (pending เธกเธฒเธเนเธญเธ); เธ–เนเธฒเธกเธต pending เธญเธขเนเธฒเธเน€เธ”เธตเธขเธงเนเธซเนเนเธชเธ”เธ `.recent-list` เนเธกเนเนเธเน empty state
- เนเธ•เนเธฅเธฐเนเธ–เธงเนเธเนเธเธฃเธญเธ `.recent-item` เน€เธ”เธดเธก (เนเธกเนเนเธเน Link): thumb เน€เธเนเธ pending animation, title `เธเธณเธฅเธฑเธเธเธณเธเธงเธ“...`, meta `เธ—เธณเธเธฒเธเธญเธขเธนเนเน€เธเธทเนเธญเธเธซเธฅเธฑเธ` + live dot, เนเธญเธเธญเธ copy เน€เธฅเนเธ เน
- เนเธกเนเธกเธตเธ•เธฑเธงเน€เธฅเธ kcal เธเธญเธ pending เนเธฅเธฐ **pending เนเธกเนเธ–เธนเธเธเธฑเธเนเธเธชเธฃเธธเธเธงเธฑเธเธเธตเน/เธกเธฒเนเธเธฃ**
- เธชเธฃเธธเธเธขเธญเธ”เธขเธฑเธเธกเธฒเธเธฒเธ `todayMeals` เน€เธ”เธดเธกเน€เธ—เนเธฒเธเธฑเนเธ

### 6.2 History
- Pending cards เธญเธขเธนเนเธเธเธชเธธเธ”เธเธญเธเธเธฅเธธเนเธก `เธงเธฑเธเธเธตเน` เน€เธซเธเธทเธญเธเธฒเธฃเนเธ”เธกเธทเนเธญเธ—เธตเนเธเธฑเธเธ—เธถเธเนเธฅเนเธง เนเธเธเธฒเธฃเนเธ”เธเธฃเธญเธเน€เธ”เธตเธขเธงเธเธฑเธ `.meal-card` (2 เธเธญเธฅเธฑเธกเธเนเน€เธซเธกเธทเธญเธเน€เธ”เธดเธก)
- เธฃเธญเธเธฃเธฑเธ filter เน€เธ”เธดเธก (`เธ—เธฑเนเธเธซเธกเธ”`/`เธงเธฑเธเธเธตเน`/`เธชเธฑเธเธ”เธฒเธซเนเธเธตเน`); pending เธกเธต `createdAt` เธงเธฑเธเธเธตเนเธเธถเธเนเธชเธ”เธเนเธเธ—เธธเธ filter เธ—เธตเนเธเธฃเธญเธเธงเธฑเธเธเธตเน
- `PhotoHistory` เธ•เนเธญเธเนเธชเธ”เธ pending cards เนเธ”เนเนเธกเน `meals.length === 0` (เนเธกเนเธ•เธดเธ” empty state)
- pending เนเธกเนเธ–เธนเธเธเธฑเธเนเธ summary kcal/เธเธณเธเธงเธเธกเธทเนเธญ/เธเธฅเธฅเธฑเธเธเน `เนเธชเธ”เธ N เธฃเธฒเธขเธเธฒเธฃ` (เธเธฑเธเน€เธเธเธฒเธฐเธ—เธตเนเธเธฑเธเธ—เธถเธเนเธฅเนเธง; เธ–เนเธฒเธ•เนเธญเธเธเธฒเธฃเธเธญเธเธเธณเธเธงเธ pending เนเธเนเธเนเธญเธเธงเธฒเธกเนเธขเธเน€เธฅเนเธ เน)
- เธเธฒเธฃเนเธ” pending: thumb animation + body title `เธเธณเธฅเธฑเธเธเธณเธเธงเธ“...`, status `เธ—เธณเธเธฒเธเธญเธขเธนเนเน€เธเธทเนเธญเธเธซเธฅเธฑเธ` + live dot, เธเธธเนเธก copy/reveal; เธกเธตเธเธธเนเธกเธขเธเน€เธฅเธดเธเนเธเธเน€เธ”เธตเธขเธงเธเธฑเธ `.meal-del` เธเธญเธเธเธฒเธฃเนเธ”เน€เธ”เธดเธก (เน€เธเธเธฒเธฐ History)
- เนเธกเนเธกเธตเธเธธเนเธกเน€เธเธดเธ” detail dialog เธชเธณเธซเธฃเธฑเธ pending; เธเธฒเธฃเนเธ”เนเธกเนเนเธเนเธฅเธดเธเธเนเธซเธฃเธทเธญเธเธธเนเธกเธ—เธตเนเธเนเธญเธเธเธธเนเธกเธญเธทเนเธ

### 6.3 Job ID reveal / copy (เธ—เธฑเนเธ Home เนเธฅเธฐ History)
- เธเนเธฒเน€เธฃเธดเนเธกเธ•เนเธ: เนเธกเนเนเธชเธ”เธ Job ID เนเธฅเธฐ popover (`opacity:0; visibility:hidden; pointer-events:none`) โ€” เนเธกเนเธกเธต layout shift
- Desktop: hover เธเธเธเธฒเธฃเนเธ”/เนเธ–เธง เธซเธฃเธทเธญ `:focus-within` โ’ เนเธชเธ”เธ popover เน€เธฅเนเธ เน เนเธเธเธฃเธญเธเธเธฒเธฃเนเธ”: `Job ID` + `job_7f3a9c2e` เนเธเธ mono + เนเธญเธเธญเธ/เธเนเธญเธเธงเธฒเธก `เธเธฑเธ”เธฅเธญเธ`
- Touch: เธเธ”เธเนเธฒเธ 450ms (pointerdown) โ’ เน€เธเธดเธ” popover เธเนเธฒเธเนเธงเนเนเธกเนเธเธฅเนเธญเธขเธเธดเนเธง; เธเธขเธฑเธเน€เธเธดเธ 8px / pointercancel / scroll โ’ เธขเธเน€เธฅเธดเธเนเธ”เธขเนเธกเนเน€เธเธดเธ” (เนเธกเนเธเธฅเนเธญเธเธเธฒเธฃเน€เธฅเธทเนเธญเธเธซเธเนเธฒ); เนเธ•เธฐเธเธญเธ/Esc โ’ เธเธดเธ”
- เธเธธเนเธก reveal/copy เน€เธฅเนเธ เน (`aria-label="เนเธชเธ”เธ Job ID"`, `aria-expanded`) เนเธเนเนเธ”เนเธ”เนเธงเธข click/tap เนเธฅเธฐ keyboard (Enter/Space); `:focus-visible` เนเธชเธ”เธ popover
- เธเธฅเธดเธ popover เธซเธฃเธทเธญเธเธธเนเธก copy โ’ `navigator.clipboard.writeText(jobId)` (fallback textarea + `execCommand("copy")`), เน€เธเธฅเธตเนเธขเธเธชเธ–เธฒเธเธฐเน€เธเนเธ `เธเธฑเธ”เธฅเธญเธเนเธฅเนเธง` เธชเธตเน€เธเธตเธขเธง ~2 เธงเธดเธเธฒเธ—เธต เนเธฅเนเธงเธเธฅเธฑเธเธเธเธ•เธด; เธฅเนเธกเน€เธซเธฅเธง โ’ `เธเธฑเธ”เธฅเธญเธเนเธกเนเธชเธณเน€เธฃเนเธ`
- `aria-live="polite"` เธเธฃเธฐเธเธฒเธจเธเธฅเธเธฑเธ”เธฅเธญเธ; เธฃเธฐเธซเธงเนเธฒเธ `submitting` เธ—เธตเนเธขเธฑเธเนเธกเนเธกเธต jobId โ’ popover เนเธชเธ”เธ `เธเธณเธฅเธฑเธเธชเธฃเนเธฒเธเธเธฒเธ...` เนเธฅเธฐเธเธดเธ”เธเธฒเธฃ copy
- Popover เธ•เนเธญเธเธญเธขเธนเนเนเธเธเธญเธเธเธฒเธฃเนเธ”/เนเธกเนเธฅเนเธเธเธญ 360โ€“430px; เธเธ History เธงเธฒเธเธ—เธฑเธเนเธ–เธ status เธ”เนเธฒเธเธฅเนเธฒเธ; เธเธ Home เธงเธฒเธเธ—เธฑเธเธเธฑเนเธเธเธงเธฒเธฅเนเธฒเธเธเธญเธเนเธ–เธง

### 6.4 Animation (เนเธเนเธเธฒเธเธฃเธญเธเธเนเธญเธ)
- เน€เธญเธฒ diagonal shimmer เนเธฅเธฐ vertical scan line เธ—เธตเนเนเธ–เธฅเนเธฅเนเธงเนเธเธเนเธฒเธเธ—เธตเนเธกเธธเธกเธญเธญเธเธ—เธฑเนเธเธซเธกเธ”
- เนเธเนเน€เธเธเธฒเธฐเธญเธเธดเน€เธกเธเธฑเธเธจเธนเธเธขเนเธเธฅเธฒเธเธ—เธตเนเธงเธเธ•เนเธญเน€เธเธทเนเธญเธเนเธกเนเธกเธตเธเธธเธ”เธเธ:
  - เธงเธ dashed เธฃเธญเธเธเธฒเธเธซเธกเธธเธ `rotate(0 โ’ 360deg)` linear ~5.2s เนเธกเนเธซเธขเธธเธ”
  - ripple 2 เธงเธเธเธขเธฒเธขเธเธฒเธเธเธฅเธฒเธ `scale(0.55 โ’ 1.45)` + opacity `0 โ’ .45 โ’ 0` ~3.2s เธชเธญเธเธเธฑเธเธซเธงเธฐเน€เธซเธฅเธทเนเธญเธกเธเธฑเธ 1.6s
  - เธเธฒเธเธซเธฒเธขเนเธ `scale(1 โ” 1.03)` ~3.2s เนเธฅเธฐเธเธธเธ” core pulse
- เธ—เธธเธเธญเธเธดเน€เธกเธเธฑเธเธญเธขเธนเนเนเธ thumb เธ—เธตเน `overflow:hidden`; เธเธธเธ”เน€เธฃเธดเนเธก/เธเธ keyframes เธ•เธฃเธเธเธฑเธเนเธฅเธฐเธงเธเธเธฅเธฑเธเธเธธเธ”เน€เธฃเธดเนเธกเธ•เนเธเน€เธชเธกเธญ เนเธกเนเธกเธตเธญเธเธเนเธเธฃเธฐเธเธญเธเธเนเธฒเธเธ—เธตเนเธกเธธเธกเธเธญ}
- `@media (prefers-reduced-motion: reduce)` โ’ เธเธดเธ” animation เธ—เธฑเนเธเธซเธกเธ” เน€เธซเธฅเธทเธญเธ เธฒเธเธเธดเนเธ (เธงเธ dashed + ripple เธเธดเนเธ)
- เธซเนเธฒเธกเนเธเน blur เธซเธเธฑเธ/box-shadow เธเธฃเธฐเน€เธเธทเนเธญเธกเธ—เธตเนเธ—เธณเนเธซเน jank

### 6.5 States เธเธญเธ pending
- `submitting/queued/running`: เธเธฒเธฃเนเธ”/animation เธ•เธฒเธกเธ”เนเธฒเธเธเธ, title `เธเธณเธฅเธฑเธเธเธณเธเธงเธ“...`, status `เธ—เธณเธเธฒเธเธญเธขเธนเนเน€เธเธทเนเธญเธเธซเธฅเธฑเธ`
- `failed`: title `เธงเธดเน€เธเธฃเธฒเธฐเธซเนเนเธกเนเธชเธณเน€เธฃเนเธ`, เธเนเธญเธเธงเธฒเธกเนเธ—เธข generic, เธเธธเนเธก `เธฅเธญเธเธญเธตเธเธเธฃเธฑเนเธ` (เธชเธฃเนเธฒเธ POST run เนเธซเธกเนเธเธฒเธ draft เน€เธ”เธดเธก) เนเธฅเธฐ `เธขเธเน€เธฅเธดเธ` (เธฅเธ draft + เธฅเธ run เน€เธ”เธดเธกเธ–เนเธฒเธกเธต)
- `expired`: title `เธเธฒเธเธซเธกเธ”เธญเธฒเธขเธธ`, เธเนเธญเธเธงเธฒเธก `เธ•เธฃเธงเธเธชเธญเธเธชเธ–เธฒเธเธฐเนเธกเนเธ—เธฑเธเนเธฅเนเธง`, เธเธธเนเธก `เธฅเธญเธเธญเธตเธเธเธฃเธฑเนเธ` / `เธขเธเน€เธฅเธดเธ`
- `completed`: pending เธซเธฒเธขเนเธ, meal เธ–เธนเธเธเธฑเธเธ—เธถเธ, เธกเธต toast `เธเธฑเธเธ—เธถเธเธกเธทเนเธญเธญเธฒเธซเธฒเธฃเนเธฅเนเธง` (aria-live, เธซเธฒเธขเน€เธญเธ ~4s), Home/History เธฃเธตเน€เธเธฃเธเธ—เธฑเธเธ—เธต
- retry: เธฅเนเธฒเธ jobId/runId/token เน€เธ”เธดเธก, status `submitting`, เธขเธดเธ POST เนเธซเธกเน (เธเธฑเธ quota เธ•เธฒเธกเธเธฃเธดเธ)
- เธขเธเน€เธฅเธดเธเธเธฒเธ History: เน€เธฃเธตเธขเธ DELETE run เนเธเธ best-effort เนเธฅเนเธงเธฅเธ draft เธ—เธฑเธเธ—เธต

### 6.6 Capture
- เนเธกเนเน€เธเธฅเธตเนเธขเธ layout/เธเนเธญเธเธงเธฒเธก/loading เธเธญเธ Capture
- เน€เธเธฅเธตเนเธขเธเน€เธเธเธฒเธฐ flow เธ•เธญเธ submit: เน€เธฃเธตเธขเธ provider เนเธ—เธ `requestAnalysis + saveMeal` เธ•เธฃเธ เน; เธฃเธฐเธซเธงเนเธฒเธเธฃเธญเธเธธเนเธกloading เน€เธ”เธดเธก, เธชเธณเน€เธฃเนเธเนเธฅเนเธง reset form + เนเธชเธ”เธ `CalorieResult` เน€เธ”เธดเธก
- เธ–เนเธฒเธเธนเนเนเธเนเธญเธขเธนเนเธซเธเนเธฒ Capture เธ•เธญเธ error: เนเธชเธ”เธ error เน€เธ”เธดเธกเนเธฅเธฐเธฅเธ failed draft เธเธญเธเธเธฒเธเธเธฑเนเธเน€เธเธทเนเธญเนเธกเนเนเธซเนเธกเธตเธเธฒเธฃเนเธ”เธเนเธณ; เธ–เนเธฒเธญเธญเธเธเธฒเธเธซเธเนเธฒเนเธเธเนเธญเธ error เธเธฐเธเธเธเธฒเธฃเนเธ” failed เนเธงเนเนเธซเน retry/cancel เธ—เธตเน Home/History

## 7. Client flow / storage เน€เธเธดเนเธกเน€เธ•เธดเธก

### 7.1 IndexedDB v2
- `DB_VERSION = 2`; `onupgradeneeded` เธชเธฃเนเธฒเธ store `pendingAnalyses` (keyPath `id`, index `createdAt`) เธ–เนเธฒเธขเธฑเธเนเธกเนเธกเธต; **เนเธกเนเนเธ•เธฐ store `meals`** เน€เธ”เธดเธก
- helper เนเธซเธกเนเนเธ `lib/storage.ts` (เธซเธฃเธทเธญ `lib/pendingAnalysis.ts`): list/get/put/update/delete draft; `finalizePendingAnalysis(draftId, result, request, mealType)`
- `finalizePendingAnalysis` เธ—เธณเนเธ **transaction เน€เธ”เธตเธขเธงเธเธฃเธญเธ `meals` + `pendingAnalyses`**: เธญเนเธฒเธ draft โ’ เธ–เนเธฒเธกเธต เธชเธฃเนเธฒเธ meal + put meals + delete draft โ’ เธเธทเธ meal; เธ–เนเธฒเนเธกเนเธกเธต (เธญเธตเธเนเธ—เนเธเธเธฑเธเธ—เธถเธเนเธเนเธฅเนเธง) เธเธทเธ null
  - เธ—เธณเนเธซเนเธชเธญเธเนเธ—เนเธเธ—เธตเน poll เธเธฃเนเธญเธกเธเธฑเธเธเธฑเธเธ—เธถเธเนเธ”เนเนเธเนเธเธฃเธฑเนเธเน€เธ”เธตเธขเธงเนเธเธ atomic เนเธกเนเธ•เนเธญเธเธกเธต lease
  - เธซเธฅเธฑเธเธชเธณเน€เธฃเนเธเธเนเธญเธขเธขเธดเธ DELETE run เนเธเธ best-effort; เธ–เนเธฒ DELETE เธฅเนเธกเน€เธซเธฅเธงเนเธกเนเธเธฃเธฐเธ—เธเธเธฒเธฃเธเธฑเธเธ—เธถเธ (run เธซเธกเธ”เธญเธฒเธขเธธเน€เธญเธเธ•เธฒเธก Hobby)
- เธ–เนเธฒ save เธฅเธ IndexedDB เธฅเนเธกเน€เธซเธฅเธง (เน€เธเนเธ quota) โ’ mark failed `SAVE_FAILED` เน€เธเนเธ draft เนเธงเนเนเธซเน retry (เธเธฅเธขเธฑเธเธ”เธถเธเธเธฒเธ run เนเธ”เนเธเธเธเธงเนเธฒ token/run เธเธฐเธซเธกเธ”เธญเธฒเธขเธธ)

### 7.2 Provider (`components/PendingAnalysisProvider.tsx`)
- mount เธเธฃเธฑเนเธเน€เธ”เธตเธขเธงเนเธ `app/layout.tsx` เธเธฃเธญเธ children + BottomNav; เธกเธต context เนเธซเน Home/History/Camera เนเธเน
- เนเธซเธฅเธ” drafts เธเธฒเธ IDB เธ•เธญเธ mount; `submitting` เธ—เธตเนเธเนเธฒเธ โ’ `failed/SUBMIT_INTERRUPTED`; drafts เธ—เธตเนเธกเธต runId/token โ’ เน€เธฃเธดเนเธก poll เธ—เธฑเธเธ—เธต
- `submitAnalysis(request, mealType)`: เธ•เธฃเธงเธ active drafts โค 3 โ’ เธชเธฃเนเธฒเธ draft UUID โ’ put IDB โ’ POST jobs โ’ update เน€เธเนเธ queued + token โ’ poll เธเธเธเธ/error; เธเธทเธเธเธฅ/error เนเธซเน Camera เธเนเธฒเธ promise/waiter
- polling: 1.5s โ’ 3s โ’ 5s (cap 5s) เธ•เนเธญ draft; poll เธ—เธฑเธเธ—เธตเน€เธกเธทเนเธญ `visibilitychange` เน€เธเนเธ visible เธซเธฃเธทเธญ `online`;  network error โ’ poll เธ•เนเธญเนเธเธ backoff เธชเธนเธเธชเธธเธ” 15s (เนเธกเน mark failed); HTTP 401/403/404/410 เธซเธฃเธทเธญ token เธซเธกเธ”เธญเธฒเธขเธธ โ’ `expired`; HTTP 429 โ’ เน€เธเธฒเธฃเธ `Retry-After` เนเธฅเนเธง poll เธ•เนเธญ
- เน€เธกเธทเนเธญเนเธ”เน `completed`: validate result เธ”เนเธงเธข shared parser โ’ `finalizePendingAnalysis` โ’ เธ–เนเธฒเนเธ”เน meal เน€เธเธดเนเธก `mealsVersion` + toast + notify waiters โ’ เธฅเธ draft เธญเธญเธเธเธฒเธ state โ’ DELETE run (best-effort)
- เน€เธกเธทเนเธญเนเธ”เน `failed`: เธเธฑเธเธ—เธถเธ errorCode/errorMessage เธฅเธ draft โ’ เธญเธฑเธเน€เธ”เธ• state; waiters reject
- `retryDraft(id)`, `cancelDraft(id)`, `dismissDraft(id)` (เนเธเนเธเธฃเธ“เธต Camera เนเธชเธ”เธ error เน€เธญเธ)
- เธชเนเธ `mealsVersion` (เธซเธฃเธทเธญ event) เนเธซเน Home/History reload เธฃเธฒเธขเธเธฒเธฃเน€เธกเธทเนเธญ finalize/cancel; เน€เธเธดเนเธก event listener เธเธญเธ provider เนเธเธซเธเนเธฒเน€เธซเธฅเนเธฒเธเธฑเนเธ
- เธฃเธญเธเธฃเธฑเธเธซเธฅเธฒเธขเนเธ—เนเธ: atomic finalize เนเธ 7.1 เธเธฑเธเธเธฑเธเธ—เธถเธเธเนเธณ; เธ–เนเธฒเธญเธตเธเนเธ—เนเธ finalize เนเธเนเธฅเนเธง draft เธเธฐเธซเธฒเธขเนเธฅเธฐ state เธฃเธตเน€เธเธฃเธเน€เธกเธทเนเธญ focus
- Toast container เน€เธฅเนเธ เน เนเธ provider (aria-live, เนเธกเนเธเธฑเธ bottom nav)

### 7.3 เธซเธเนเธฒ Home / History
- Home (`app/page.tsx`): เนเธเน `usePendingAnalyses()` เธ”เธถเธ drafts; เนเธ—เธฃเธ pending rows เธเนเธญเธ recent; `recentMeals` + pending เธฃเธงเธกเนเธกเนเน€เธเธดเธ 3 เนเธ–เธง; เธเธนเธ `mealsVersion` เนเธซเน reload `todayMeals`/`recentMeals`; เธฃเธฑเธเธฉเธฒ skeleton/loadError เน€เธ”เธดเธก
- History (`app/history/page.tsx`): เนเธเน drafts เธ—เธตเน filter เธ•เธฒเธกเธเนเธงเธเน€เธงเธฅเธฒ; เธชเนเธ `pendingDrafts` เนเธซเน `PhotoHistory`; เธเธนเธ `mealsVersion` เนเธซเน `getMeals()` เนเธซเธกเน; summary/result count เธขเธฑเธเนเธเน meals เธ—เธตเนเธเธฑเธเธ—เธถเธเนเธฅเนเธงเน€เธ—เนเธฒเธเธฑเนเธ
- `PhotoHistory.tsx`: เน€เธเธดเนเธก props pending; เนเธชเธ”เธ pending cards เธเธเธชเธธเธ”เธเธญเธเธเธฅเธธเนเธกเธงเธฑเธเธเธตเน; เธ–เนเธฒ meals เธงเนเธฒเธเนเธ•เนเธกเธต pending เธ•เนเธญเธเนเธชเธ”เธเธเธฅเธธเนเธกเธงเธฑเธเธเธตเน (เนเธกเนเนเธเน empty state); empty state เน€เธ”เธดเธกเนเธเนเน€เธกเธทเนเธญเนเธกเนเธกเธตเธ—เธฑเนเธ meals เนเธฅเธฐ pending; เธเธ logic filter/deletion/detail/carousel เน€เธ”เธดเธกเธ—เธฑเนเธเธซเธกเธ”

## 8. เนเธเธฅเนเธ—เธตเนเธเธฒเธ”เธงเนเธฒเธเธฐเน€เธเธดเนเธก/เนเธเน

### เน€เธเธดเนเธกเนเธซเธกเน
- `workflows/analyzeMeal.ts` โ€” workflow + step (fixed)
- `lib/analyzeRequest.ts` โ€” strict parser/validator/legacy alias adapter + constants
- `lib/analyzeService.ts` โ€” runAnalyzeRequest + safe error mapping
- `lib/jobToken.ts` โ€” sign/verify token (Node crypto)
- `lib/rateLimit.ts` โ€” Upstash REST atomic counter + in-memory dev fallback + budget helpers
- `lib/analysisResult.ts` (เธซเธฃเธทเธญเธขเนเธฒเธข parser เธเธฒเธ `aiClient.ts`) โ€” validate result เนเธเนเธฃเนเธงเธก server/client
- `app/api/analyze/jobs/route.ts` โ€” POST create job
- `app/api/analyze/jobs/[runId]/route.ts` โ€” GET status / DELETE run
- `components/PendingAnalysisProvider.tsx` โ€” provider/context/toast/poll
- `components/PendingAnalysisCard.tsx` โ€” pending thumb + job reveal popover/copy/hold (เนเธเนเธ—เธฑเนเธ Home row เนเธฅเธฐ History card)
- tests: `lib/__tests__/*.test.ts` เธซเธฃเธทเธญ `tests/*.test.ts` (bun test)

### เนเธเน
- `package.json` / `bun.lock` โ€” เน€เธเธดเนเธก `workflow` (SDK 5.x เธ•เธฒเธก docs เธเธฑเธเธเธธเธเธฑเธ; เธ•เธฃเธงเธ version เธ•เธญเธเธฅเธเธกเธทเธญ)
- `next.config.ts` โ€” wrap `withWorkflow(nextConfig)`
- `.gitignore` โ€” เน€เธเธดเนเธก `/.workflow-data/`
- `app/layout.tsx` โ€” เธเธฃเธญเธ `PendingAnalysisProvider`
- `lib/storage.ts` โ€” v2 + pending store + atomic finalize
- `lib/aiClient.ts` โ€” เนเธเน result parser เธเธฅเธฒเธ; เธเธ API เน€เธ”เธดเธก
- `app/api/analyze/route.ts` โ€” เนเธเน validator/service/rate limit/error generic
- `components/Camera.tsx` โ€” เธ•เนเธญ provider
- `app/page.tsx`, `app/history/page.tsx`, `components/PhotoHistory.tsx` โ€” pending UI + refresh
- `app/globals.css` โ€” pending row/card/thumb animation/popover/error/retry/toast/reduced-motion (เธ•เธฒเธก mockup v2)
- `README.md` โ€” env vars, Vercel setup, Hobby notes (เนเธกเนเธญเธฑเธเน€เธ”เธ• secrets เธเธฃเธดเธ)
- `.plan` โ€” เธเธฑเธเธ—เธถเธเธเธฅ/เธซเธฅเธฑเธเธเธฒเธเธ—เธธเธเธเธฑเนเธ

## 9. Env vars เนเธฅเธฐ Vercel setup (เธ—เธณเธ•เธญเธ deploy/เธ•เธฑเนเธเธเนเธฒ; เนเธกเนเนเธเนเธ•เธญเธ implement local)

### Env vars
| เธเธทเนเธญ | เธเธณเน€เธเนเธ | เธซเธกเธฒเธขเน€เธซเธ•เธธ |
|---|---|---|
| `JOB_TOKEN_SECRET` | production/local | random โฅ 32 chars; เธ•เธฑเนเธเนเธ Vercel env เนเธฅเธฐ `.env.local`; fail closed เธ–เนเธฒเนเธกเนเธกเธต |
| `UPSTASH_REDIS_REST_URL` | production | เธเธฒเธ Vercel Marketplace โ’ Upstash Redis (free) |
| `UPSTASH_REDIS_REST_TOKEN` | production | เธเธฒเธ Marketplace เน€เธ”เธตเธขเธงเธเธฑเธ |
| `BACKGROUND_ANALYSIS_ENABLED` | เนเธกเน | default `true`; `false` = เธซเธขเธธเธ”เธชเธฃเนเธฒเธเธเธฒเธเนเธซเธกเน (kill switch) |
| `ANALYZE_IP_LIMIT`, `ANALYZE_DAILY_JOBS`, `ANALYZE_MONTHLY_JOBS`, `ANALYZE_DAILY_BYTES`, `ANALYZE_MONTHLY_BYTES` | เนเธกเน | override เธเนเธฒ default เนเธเธ•เธฒเธฃเธฒเธ 5.5 |

- เธซเนเธฒเธก hardcode secret เธซเธฃเธทเธญ print เธเนเธฒเนเธ log/เนเธเธ•; `.env.local` เธเธนเนเนเธเนเน€เธเนเธเธเธเน€เธเธดเนเธกเน€เธญเธ; implementation เธเธฐเนเธกเน commit secret
- Local dev เธ•เนเธญเธเธเธฒเธฃ token secret + (เธ–เนเธฒเนเธกเนเธกเธต Upstash) dev in-memory limiter; Workflow เนเธเน Local World เน€เธเธตเธขเธ `.workflow-data/` (gitignored)

### Vercel Dashboard (เธ—เธณเน€เธกเธทเนเธญเธเธฃเนเธญเธก deploy; เธ•เนเธญเธเธชเธฑเนเธเนเธขเธ)
1. เน€เธเธดเธ” **Fluid Compute** (Hobby function เธชเธนเธเธชเธธเธ” 300s)
2. เน€เธเธดเธ” **System Environment Variables** เน€เธเธทเนเธญเนเธซเนเธกเธต `VERCEL_DEPLOYMENT_ID` (Workflow เธ•เนเธญเธเนเธเน; เธ–เนเธฒเธเธฒเธ”เธเธฐ fallback เน€เธเนเธ Local World เธเธ read-only prod)
3. เน€เธเธดเนเธก Upstash Redis เธเนเธฒเธ Marketplace (free tier) เนเธซเน project เนเธฅเนเธงเธ•เธฃเธงเธเธเธทเนเธญ env
4. เธ•เธฑเนเธ `JOB_TOKEN_SECRET`
5. เน€เธเธดเนเธก WAF Rate Limit 1 rule (Hobby): path starts with `/api/analyze` + POST โ’ 10/10min/IP โ’ 429 (per-region caveat; app-level Upstash เน€เธเนเธเธเธฑเนเธเธซเธฅเธฑเธ)
6. เธ–เนเธฒเธญเธเธฒเธเธ•เน€เธเธดเนเธก proxy/middleware โ’ exclude `.well-known/workflow/` เธเธฒเธ matcher (เธ•เธญเธเธเธตเนเธขเธฑเธเนเธกเนเธกเธต proxy)
7. เธ•เธฃเธงเธ quota Hobby: Workflows 50k events + 1 GB data written/เน€เธ”เธทเธญเธ, payload เน€เธเนเธ 1 เธงเธฑเธเธซเธฅเธฑเธเธเธ; Upstash 500k commands/เน€เธ”เธทเธญเธ

## 10. เธฅเธณเธ”เธฑเธเธฅเธเธกเธทเธญ (เธซเธฅเธฑเธเธญเธเธธเธกเธฑเธ•เธด)

1. เน€เธเธดเนเธก dependency `workflow`, `withWorkflow`, gitignore `.workflow-data/`; เธ•เธฃเธงเธ build เธงเนเธฒเธเธเนเธฒเธ
2. เน€เธเธตเธขเธ security core + tests: `analyzeRequest`, `jobToken`, `rateLimit` (fake Redis), `analysisResult`; เธฃเธฑเธ `bun test`
3. เน€เธเธตเธขเธ workflow + jobs routes + refactor legacy `/api/analyze` เนเธซเนเนเธเน shared validator/service/rate limit; เธ—เธ”เธชเธญเธ Local World
4. `storage.ts` v2 + pending store + atomic finalize; `PendingAnalysisProvider` + polling/auto-save/retry/cancel/toast
5. `PendingAnalysisCard` + CSS เธ•เธฒเธก mockup v2; เธ•เนเธญ Home, History, PhotoHistory; เธ•เนเธญ Camera submit เน€เธเนเธฒ provider
6. เธ•เธฃเธงเธ `bun test`, `bunx tsc --noEmit`, `bun run lint`, `bun run build`; integration + headless Chrome (360/390/412/430)
7. เธญเธฑเธเน€เธ”เธ• README + `.plan` progress เธเธฃเนเธญเธกเธซเธฅเธฑเธเธเธฒเธ; commit checkpoint เธ•เธฒเธกเนเธเธเน€เธ”เธดเธก (เธขเธฑเธเนเธกเน deploy/APK)

## 11. เนเธเธเธ•เธฃเธงเธ (Verification)

### Security/API (unit + integration)
- unknown key เธเธฑเนเธเธเธ/เนเธ item, mode เธเธดเธ”, images เธงเนเธฒเธ/เน€เธเธดเธ 8, data URL เนเธกเนเนเธเน jpeg/png/webp, MIME เนเธกเนเธ•เธฃเธ magic bytes, `http(s)://`/SVG/HTML, เน€เธเธดเธ byte/limit โ’ 400/413 เนเธกเนเธกเธต Gemini call
- token: tamper payload/signature, เธซเธกเธ”เธญเธฒเธขเธธ, เนเธเนเธเธฑเธ runId เธญเธทเนเธ, เนเธกเนเธกเธต header โ’ 401/404 generic; token เธ–เธนเธเธ•เนเธญเธเธ–เธถเธเนเธ”เนเธเธฅ/เธฅเธ
- GET เธเธ“เธฐ running เนเธกเน hang; completed เธเธทเธ result เธเนเธฒเธ parser; failed เธเธทเธ generic message เนเธกเนเธกเธต raw provider error
- rate limit: เน€เธเธดเธเธ•เนเธญ IP/token, เธเธเธงเธฑเธ/เน€เธ”เธทเธญเธ, เธเธ byte โ’ 429/503 + `Retry-After`; fail closed เน€เธกเธทเนเธญ env เธซเธฒเธข; kill switch เธซเธขเธธเธ” POST เนเธ•เน GET/DELETE เธเธฒเธเน€เธ”เธดเธกเนเธ”เน
- legacy `/api/analyze` เธขเธฑเธเธ—เธณเธเธฒเธเธเธฑเธ payload เน€เธเนเธฒเนเธฅเธฐเธ–เธนเธ rate limit เน€เธ”เธตเธขเธงเธเธฑเธ; เนเธกเนเธกเธต regression เธเธฑเธเธเธฒเธฃเธงเธดเน€เธเธฃเธฒเธฐเธซเนเน€เธ”เธดเธก

### Background behavior
- เน€เธฃเธดเนเธกเธเธฒเธ 1 เธฃเธนเธ / 8 เธฃเธนเธ / label / text โ’ เธเธดเธ”เนเธ—เนเธเธฃเธฐเธซเธงเนเธฒเธเธเธฒเธ โ’ เธฃเธญเธเธ โ’ เน€เธเธดเธ”เนเธซเธกเน โ’ pending card เนเธชเธ”เธเธฃเธฐเธซเธงเนเธฒเธเธฃเธญ โ’ auto-save เธเธฃเธฑเนเธเน€เธ”เธตเธขเธง โ’ pending เธซเธฒเธข โ’ Home/History/เธชเธฃเธธเธเธญเธฑเธเน€เธ”เธ•
- เธเธฒเธเน€เธชเธฃเนเธเธเนเธญเธเธเธดเธ”เนเธ—เนเธ เน€เธเธดเธ”เนเธซเธกเนเนเธฅเนเธงเนเธ”เนเธเธฅเธ—เธฑเธเธ—เธต; เธเธฒเธเธฅเนเธกเน€เธซเธฅเธง/เธซเธกเธ”เธญเธฒเธขเธธ โ’ เธเธธเนเธก retry/cancel เธ—เธณเธเธฒเธ; draft `submitting` เธเนเธฒเธ โ’ เน€เธเนเธ failed เนเธกเน auto-resubmit
- 2 เนเธ—เนเธเน€เธเธดเธ”เธเธฃเนเธญเธกเธเธฑเธ โ’ finalize เธชเธณเน€เธฃเนเธเธเธฃเธฑเนเธเน€เธ”เธตเธขเธง (meals เน€เธเธดเนเธก 1, draft เธ–เธนเธเธฅเธ)
- legacy meals เน€เธ”เธดเธก + DB v1โ’v2 migration เนเธกเนเธซเธฒเธข; text mode เนเธกเนเธกเธตเธฃเธนเธเนเธเน SVG เน€เธ”เธดเธก; food/label เน€เธเนเธ `imageDatas` เธเธฃเธ

### UI
- Home/History pending cards เธ•เธฃเธ mockup v2: เธเธฃเธญเธเน€เธ”เธตเธขเธงเธเธฑเธเธเธฒเธฃเนเธ”เธญเธทเนเธ, title `เธเธณเธฅเธฑเธเธเธณเธเธงเธ“...`, status `เธ—เธณเธเธฒเธเธญเธขเธนเนเน€เธเธทเนเธญเธเธซเธฅเธฑเธ`, Job ID เธเนเธญเธเธเนเธฒเน€เธฃเธดเนเธกเธ•เนเธ
- hover/focus-visible เนเธชเธ”เธ popover; hold 450ms เน€เธเธดเธ”เธเนเธฒเธ, เธเธขเธฑเธ >8px เธขเธเน€เธฅเธดเธ, เธเธฅเนเธญเธขเธเธดเนเธงเธเนเธฒเธ, เนเธ•เธฐเธเธญเธ/Esc เธเธดเธ”; click/copy โ’ `เธเธฑเธ”เธฅเธญเธเนเธฅเนเธง` ~2s เนเธฅเนเธงเธเธฅเธฑเธ; keyboard Enter/Space เนเธเนเนเธ”เน
- animation เธงเธเธฅเธทเนเธเนเธกเนเธเนเธฒเธเธกเธธเธกเธเธญ; reduced-motion เน€เธเนเธเธ เธฒเธเธเธดเนเธ
- pending เนเธกเนเธ–เธนเธเธเธฑเธเนเธเธขเธญเธ” kcal/เธกเธฒเนเธเธฃ/เธเธณเธเธงเธเธกเธทเนเธญ/เธเธฅเธฅเธฑเธเธเน; Home เธฃเธงเธกเนเธ–เธงเนเธกเนเน€เธเธดเธ 3; History เนเธชเธ”เธ pending เนเธ”เนเนเธกเนเนเธกเนเธกเธตเธกเธทเนเธญเธ—เธตเนเธเธฑเธเธ—เธถเธ
- Capture เนเธกเนเน€เธเธฅเธตเนเธขเธเธซเธเนเธฒเธ•เธฒ; result card/detail/carousel เน€เธ”เธดเธกเนเธกเน regression
- viewport 360/390/412/430: เนเธกเนเธกเธต horizontal overflow, เนเธกเนเธกเธต console error, popover เนเธกเนเธฅเนเธเธเธฒเธฃเนเธ”/เธเธญ

## 12. เธเธงเธฒเธกเน€เธชเธตเนเธขเธ / rollback

- **Workflow deploy เธ•เนเธญเธเธกเธต Fluid Compute + System Env Vars**: เธ–เนเธฒเธเธฒเธ”เธเธฐเธฃเธฑเธ Local World เธเธ read-only เนเธกเนเนเธ”เน โ’ เธ—เธณ checklist เธเนเธญเธ deploy; jobs route เธ•เธฃเธงเธ config เนเธฅเธฐเธ•เธญเธ 503 เนเธ—เธ crash
- **Rollback UI**: เธชเธฅเธฑเธ Camera เธเธฅเธฑเธเนเธเน€เธฃเธตเธขเธ legacy `/api/analyze` + `saveMeal` เนเธ”เนเธ—เธฑเธเธ—เธตเนเธ”เธขเนเธกเนเธ•เนเธญเธเธฅเธ workflow; เธเธ jobs routes + workflow เนเธงเนเธญเธขเนเธฒเธเธเนเธญเธข 1 เธงเธฑเธเธซเธฅเธฑเธเธเธดเธ”เธฃเธฑเธเธเธฒเธเนเธซเธกเนเน€เธเธทเนเธญเนเธซเน run/pending clients เน€เธ”เธดเธกเธเธ (payload retention 1 เธงเธฑเธ)
- **Kill switch**: `BACKGROUND_ANALYSIS_ENABLED=false` เธซเธขเธธเธ”เธชเธฃเนเธฒเธเธเธฒเธเนเธซเธกเนเนเธ•เนเธขเธฑเธเนเธซเน GET/DELETE เธ—เธณเธเธฒเธ; legacy route เธขเธฑเธเนเธเน rate limit/เธเธเน€เธซเธกเธทเธญเธเน€เธ”เธดเธก
- **Upstash เธฅเนเธก/เธ•เธฑเนเธเธเนเธฒเนเธกเนเธเธฃเธ**: fail closed (503) เนเธกเนเธขเธญเธกเนเธซเนเนเธเน Gemini เนเธเธเนเธกเนเธกเธตเน€เธเธ”เธฒเธ; เธเธนเนเนเธเนเน€เธซเนเธเธเนเธญเธเธงเธฒเธกเนเธ—เธข generic
- **Token secret เน€เธเธฅเธตเนเธขเธ**: token เน€เธ”เธดเธกเธ—เธฑเนเธเธซเธกเธ”เธเธฅเธฒเธขเน€เธเนเธ expired โ’ draft เนเธชเธ”เธ retry เนเธ”เน
- **Hobby quota**: เธเธเธฃเธฒเธขเธงเธฑเธ/เน€เธ”เธทเธญเธ + เธ•เธฑเธงเน€เธฅเธ payload cap เธเนเธงเธขเธเธฑเธ; เธ•เธฃเธงเธ Usage เนเธ Vercel เน€เธเนเธเธฃเธฐเธขเธฐ; เธ–เนเธฒเนเธเธฅเน 1 GB เธฅเธ” `ANALYZE_DAILY_BYTES`/`ANALYZE_MONTHLY_BYTES`
- **IndexedDB เน€เธเธดเนเธกเธเธทเนเธเธ—เธตเน**: draft เน€เธเนเธ base64 เธฃเธนเธเนเธ”เนเธชเธนเธเธชเธธเธ” 8 เธฃเธนเธเน€เธซเธกเธทเธญเธ meal; เธฅเธ draft เธ—เธฑเธเธ—เธตเธซเธฅเธฑเธ finalize/cancel; เธเธณเธเธฑเธ” 3 เธเธฒเธ
- **Browser background tab**: timer เธ–เธนเธ throttle โ’ resume poll เธ—เธฑเธเธ—เธตเน€เธกเธทเนเธญเธเธฅเธฑเธเธกเธฒ visible/online; เนเธกเนเธกเธตเธเธฒเธฃเธฑเธเธ•เธต polling เธเธ“เธฐเธเธดเธ”เนเธ—เนเธ (server run เธ—เธณเธเธฒเธเธ•เนเธญเน€เธญเธ)
- **Clipboard เธเธ Android WebView**: เนเธเน Clipboard API + fallback `execCommand`; เธกเธตเธเนเธญเธเธงเธฒเธก error เธ–เนเธฒเธเธฑเธ”เธฅเธญเธเนเธกเนเนเธ”เน
- **Hold gesture เธเธเธเธฑเธเธเธฒเธฃเน€เธฅเธทเนเธญเธเธซเธเนเธฒ**: เน€เธฃเธดเนเธกเธเธฑเธเน€เธงเธฅเธฒเธเธเธเธฒเธฃเนเธ”เน€เธ—เนเธฒเธเธฑเนเธ, เธขเธเน€เธฅเธดเธเธ—เธตเน >8px, `touch-action: pan-y`; เธเธธเนเธก reveal เน€เธเนเธเธ—เธฒเธเธชเธณเธฃเธญเธ
- **เนเธกเนเธกเธต Push เธ•เธญเธเธเธดเธ”เนเธญเธ**: เธเธฅเธฃเธญเนเธ server 1 เธงเธฑเธ (เธ•เธฒเธก Hobby retention); เน€เธเธดเธเธเธฑเนเธเธ•เนเธญเธ retry เธเธฒเธ draft เนเธเน€เธเธฃเธทเนเธญเธ

## 13. เน€เธเธ“เธ‘เนเธชเธณเน€เธฃเนเธเธฃเธงเธก

- เธเธดเธ”เนเธ—เนเธเธฃเธฐเธซเธงเนเธฒเธเธงเธดเน€เธเธฃเธฒเธฐเธซเนเนเธฅเนเธงเธเธฅเธฑเธเธกเธฒ เธเธฅเธ–เธนเธเธเธฑเธเธ—เธถเธเธญเธฑเธ•เนเธเธกเธฑเธ•เธดเธเธฃเธฑเนเธเน€เธ”เธตเธขเธงเธเธฃเนเธญเธกเธฃเธนเธ/items เธเธฃเธ
- Security tests เธเนเธฒเธเธ—เธฑเนเธเธซเธกเธ”: เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธชเธฑเนเธเธเธฒเธเธญเธทเนเธเธเธญเธเธเธฒเธเธงเธดเน€เธเธฃเธฒเธฐเธซเน, เนเธกเนเธกเธต SSRF เธซเธฃเธทเธญ field เนเธเธฅเธเธเธฅเธญเธก, token เธ•เธฃเธงเธเธ–เธนเธเธ•เนเธญเธ, error เนเธกเนเธซเธฅเธธเธ”เธเนเธญเธกเธนเธฅ provider
- Rate limit/เธเธ/kill switch เธ—เธณเธเธฒเธเธ•เธฒเธกเธ•เธฒเธฃเธฒเธเนเธฅเธฐ fail closed
- UI เธ•เธฃเธ mockup v2 เนเธฅเธฐ interaction เธเธฃเธ; animation เธฅเธทเนเธเนเธกเนเธเนเธฒเธ; reduced motion เธเนเธฒเธ
- tsc/lint/build/test เธเนเธฒเธ; เนเธกเนเธกเธต horizontal overflow/console error เธ—เธตเน 360โ€“430px
- README/.plan เธญเธฑเธเน€เธ”เธ•; เนเธกเนเธกเธต secret/เนเธเธฅเน mockup เธ–เธนเธ commit; เนเธกเนเนเธ”เน deploy/rebuild APK

## 14. เธเนเธฒเน€เธฃเธดเนเธกเธ•เนเธเธ—เธตเนเธฅเนเธญเธเนเธงเนเนเธเนเธเธ (เนเธเนเนเธ”เนเธเนเธญเธเธญเธเธธเธกเธฑเธ•เธด)

1. เนเธเน **Upstash Redis เธเนเธฒเธ Vercel Marketplace (free)** เน€เธเนเธ app-level limiter เธฃเนเธงเธกเธเธฑเธ WAF 1 rule
2. Job ID เธ—เธตเนเธเธฑเธ”เธฅเธญเธเน€เธเนเธเธฃเธซเธฑเธชเธญเนเธฒเธเธญเธดเธ `job_xxxxxxxx` (เนเธกเนเนเธเน token); token เน€เธ•เนเธกเน€เธเนเธเนเธ IndexedDB เน€เธ—เนเธฒเธเธฑเนเธ
3. เธเธณเธเธงเธ active pending เธชเธนเธเธชเธธเธ” 3 เธเธฒเธ; token เธญเธฒเธขเธธ 24 เธเธก.
4. เธเนเธฒ quota: WAF 10/10min/IP, POST 6/5min/IP, global 40/เธงเธฑเธ + 600/เน€เธ”เธทเธญเธ, byte 10MB/เธงเธฑเธ + 250MB/เน€เธ”เธทเธญเธ, GET 90/min/token + 180/min/IP, DELETE 20/5min/token, auth fail 60/min/IP
5. เธเธฒเธฃเนเธ” failed/expired เธกเธตเธเธธเนเธก retry/cancel; History pending เธกเธตเธเธธเนเธกเธขเธเน€เธฅเธดเธเนเธเธ `.meal-del`; Home pending เนเธกเนเธกเธตเธเธธเนเธกเธขเธเน€เธฅเธดเธ
6. เธเธ legacy `/api/analyze` เนเธงเนเนเธฅเธฐ hardening เธ”เนเธงเธข validator/rate limit เธเธธเธ”เน€เธ”เธตเธขเธงเธเธฑเธ
7. เธกเธต kill switch `BACKGROUND_ANALYSIS_ENABLED`; production fail closed เธ–เนเธฒ secret/Upstash เนเธกเนเธเธฃเธ

## 15. Progress log (implementation)

- [2026-12-31] เธเธนเนเนเธเนเธญเธเธธเธกเธฑเธ•เธด Full Plan เนเธฅเธฐเธชเธฑเนเธเนเธซเนเนเธเน boss-loop + git-checkpoint + fanout subagents; เน€เธฃเธดเนเธก Wave 1 (dependency/config + security core)
- [2026-12-31] Wave 1 เน€เธชเธฃเนเธ: เน€เธเธดเนเธก `workflow` + `withWorkflow` + `@types/bun` + `bun test`; เธชเธฃเนเธฒเธ `lib/analyzeRequest.ts`, `lib/analysisResult.ts`, `lib/jobToken.ts`, `lib/rateLimit.ts` เนเธฅเธฐ tests 70 เธเนเธฒเธ; tsc/lint เธเนเธฒเธ; commit `e8bf0f7`
- [2026-12-31] Wave 2 เน€เธชเธฃเนเธ: เน€เธเธดเนเธก `lib/jobHttp.ts`, `/api/analyze/jobs`, `/api/analyze/jobs/[runId]`, เธเธฃเธฑเธ legacy `/api/analyze` เนเธซเนเนเธเน validator/rate limit เน€เธ”เธตเธขเธงเธเธฑเธ, `lib/analyzeService.ts` + `workflows/analyzeMeal.ts`, `lib/jobClient.ts`, `lib/aiClient.ts`, เนเธฅเธฐ storage v2 (`pendingAnalyses` + `finalizePendingAnalysis` atomic); tests 91 เธเนเธฒเธ; commit `42e6c46`
- [2026-12-31] เธ•เธฃเธงเธ security เน€เธเธดเนเธก: เธเธฑเธเธเธฑเธ Content-Type เน€เธเนเธ `application/json` เธเธฃเธดเธ + เธขเธเน€เธฅเธดเธ stream เน€เธกเธทเนเธญ error, Upstash เธฃเธฑเธเน€เธเธเธฒเธฐ https (เธซเธฃเธทเธญ http localhost), เนเธขเธ error เธเธญเธ `run.returnValue` เธเธฒเธ parse result, เน€เธเธดเนเธก `tests/jobHttp.test.ts` 47 tests (เธฃเธงเธก 138 เธเนเธฒเธ); commit `c0dda69`
- [2026-12-31] Wave 3โ€“4 เน€เธชเธฃเนเธ: `PendingAnalysisProvider` (poll/resume/finalize/toast/retry/cancel/dismiss/multi-tab refresh), `PendingAnalysisCard` + CSS เธ•เธฒเธก mockup v2 (Home/History, animation เนเธฃเนเธฃเธญเธขเธเนเธฒเธ, เธเนเธญเธ Job ID, hover/focus/hold 450ms + copy feedback 2s, failed/expired actions, reduced-motion static), เธ•เนเธญ Home/History/Camera เนเธฅเธฐ atomic save; tsc/lint/build เธเนเธฒเธ; commit `acca924`
- [2027-01-01] เธ•เธฃเธงเธ browser (Chrome headless + mocked jobs API): Home/History เนเธชเธ”เธ pending เธ–เธนเธเน€เธเธฃเธก, pending-only เนเธชเธ”เธ list เนเธ”เธขเนเธกเนเธ•เธดเธ” empty state เนเธฅเธฐเนเธกเนเธเธฑเธเธฃเธงเธกเธขเธญเธ” kcal/เธเธณเธเธงเธเธกเธทเนเธญ, เธเนเธญเธ Job ID เธเนเธฒเน€เธฃเธดเนเธกเธ•เนเธ, hover/focus/hold เน€เธเธดเธ” popover, copy เธชเธณเน€เธฃเนเธ/เธฅเนเธกเน€เธซเธฅเธงเนเธฅเธฐ reset 2 เธงเธดเธเธฒเธ—เธต, เธเธญเธเธเธฒเธฃเนเธ”/Esc เธเธดเธ”, drag >8px เธขเธเน€เธฅเธดเธ hold, failed/expired retry/cancel เนเธ”เน, เธขเธเน€เธฅเธดเธเธเธฒเธ History เน€เธฃเธตเธขเธ DELETE, capture text/food (2 เธฃเธนเธ) เธเธฑเธเธ—เธถเธเธญเธฑเธ•เนเธเธกเธฑเธ•เธดเธเธฃเนเธญเธก toast, reload เธฃเธฐเธซเธงเนเธฒเธ pending เนเธฅเนเธง resume เธ•เนเธญ, stuck submitting เธเธฅเธฒเธขเน€เธเนเธ failed `SUBMIT_INTERRUPTED` เนเธ”เธขเนเธกเนเธขเธดเธ POST เธเนเธณ, DB v1โ’v2 เธญเธฑเธเน€เธเธฃเธ”เนเธ”เธขเธกเธทเนเธญเน€เธ”เธดเธกเธญเธขเธนเนเธเธฃเธ; viewport 360/390/412/430 เนเธกเนเธฅเนเธเนเธเธงเธเธญเธเนเธฅเธฐเนเธกเนเธกเธต console error
