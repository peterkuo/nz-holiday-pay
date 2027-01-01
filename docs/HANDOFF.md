# nz-holiday-pay 專案交接

## 專案定位與地區標記
- **產品名稱**：NZ Holiday & Leave Payout（中文：紐西蘭年假與 8% Holiday Pay）
- **Slug / Repo**：`nz-holiday-pay` / `peterkuo/nz-holiday-pay`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`NZ`**（公開清單 `webApps` 標記 `data-region="NZ"`）。
- **語系政策**：Beta 首版產品內文 UI 支援 `[en]`（其餘語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附紐西蘭地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 檔案分工、資料保存、版本與快取機制
- `calc.js`：NZ Holidays Act 2003 純計算引擎（OWP vs AWE 最大值、4 週年假、8% 計算與 s.25 基礎開關、國定假日 1.5× + OWD Alternative Day、2025/2026 最低時薪檢核）。
- `app.js`、`index.html`、`style.css`、`locales.js`：單頁工具介面、純 SVG 比較長條圖、本機 `localStorage` 狀態保存（鍵名 `nz-holiday-pay.state.v1` / `nz-holiday-pay.language`）、Undo Toast（`popover="manual"`）。
- `sw.js`、`site.js`、`download.js`、`versions.js`：雙快取（`browser` / `manual`）、GoatCounter 正式站瀏覽計數、單檔離線下載與歷史版本。
- `offline.html`：由 `node tools/prepare-preview.mjs` 建置之零 CDN 單檔離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nz-holiday-pay --strict
node C:\projects\webApp\webapp-kit\tools\concurrency-gate.mjs acquire-slot "nz-holiday-pay-dev" "stability-smoke" --max 3 --ttl 300
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nz-holiday-pay
node C:\projects\webApp\webapp-kit\tools\concurrency-gate.mjs release-slot <slotToken>
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**已完成本機 `main` 初始化與 `v001 · Beta` 乾淨提交，尚未建立 GitHub 遠端倉**。
- **待辦交接**：**待「GH 發布員」單線統一執行 `gh repo create peterkuo/nz-holiday-pay --public`、推送 `main`、啟用 Pages（`main` `/` 根目錄）、線上煙霧驗收並投遞 `directory_queue`（標註 `data-region="NZ"`、`Beta` 標籤）**。
- **預期公開網址**：`https://peterkuo.github.io/nz-holiday-pay/`
- **Local 測試清單**：已透過 `catalog.mjs --add nz-holiday-pay "NZ Holiday & Leave Payout"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（確認 `v001` 並產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` OWP/AWE/8%/s.25/1.5×/2025–2026 最低時薪邊界單元測試、`(A)` 類 `en` 回退、18 語 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nz-holiday-pay --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nz-holiday-pay`（經 `concurrency-gate` 槽位保護）：PASS（5/5 gates：desktop+mobile 零溢位與 Hit-Test、`file://offline.html`、損毀 `localStorage` 自癒、可見按鈕存活）

## 免責與法規常數依據（2025–2026）
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考（稅前 Gross，未扣 PAYE / ACC / KiwiSaver / Student Loan），非正式法律／稅務／薪資意見」。
- 模型依據：NZ Holidays Act 2003（4 週年假採 `max(OWP, AWE)`；8% holiday pay 與 s.25(2) final pay 基礎；12 天國定假日含 11 天全國＋1 天地區紀念日、1.5× 時薪與 OWD 補休 1 天）；NZ 官方成人最低時薪 $23.50/h（2025/04/01 起）與 $23.95/h（2026/04/01 起）。

## 已知限制與下一步
- 實機結果為稅前 Gross 預估，實際實領需另依 IRD 稅碼扣除 PAYE、ACC 與 KiwiSaver。
- 待「GH 發布員」完成建倉推送與公開目錄上架；日後轉正（移除 `Beta`）前需補齊 5 角色黑盒假人驗貨（Persona QA）與視需要擴充 18 語系 UI。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T00:02:25.424Z
- **GitHub 儲存庫**：https://github.com/peterkuo/nz-holiday-pay（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/nz-holiday-pay/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs nz-holiday-pay --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v003 本機候選

phase6 wave4 NZ-HOLIDAY-PAY-P2-001 零工時使摘要否定工作日選項 local_candidate。Chrome 與離線版原例、邊界及恢復紀錄見 _codex-review/lifecycle-20261229/phase6/wave4/T4/nz-holiday-pay.json。未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、9 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/nz-holiday-pay.json。未提交、發布或獨立驗收。

## v003 A 軌 `calculator-kit` 同位取代紀錄（2027-01-01）

- **基底與 R0 狀態**：承接 `eb38362`（`docs/LAW-SPEC.md` `R0-VERIFIED`，2026 制度窗口 `2026-01-01`～`2026-12-31`，`reviewDue: 2027-04-01`）與既有未提交 `v003` 修正（`pubHours === 0` OWD 文案修正、`#language` 移入 `<dialog>`、`grid-template-columns: minmax(0, 1fr)`）。
- **Parity Matrix（零功能閹割）**：
  | 功能 / 賣點 | 狀態 | 說明 |
  | --- | --- | --- |
  | 三合一模式（Final Pay / 8% Casual / Holiday 1.5×） | `preserved` | 完整保留全部欄位、步進鈕與 SVG 長條圖 |
  | OWP vs AWE（`gross12m ÷ 52`）比較 | `improved` | 改為 BigInt 精確有理數比較（`owp * 52 >= gross12m`），避免浮點誤差 |
  | s.25(2) 離職 8% 計算基礎開關（`#s25Toggle`） | `preserved` | 預設開啟並留於「？」說明彈窗可對照切換 |
  | 補休日價值（`owpWeekly ÷ daysPerWeek × altDays`） | `improved` | 以 `mulDivRound` 單步計算至分，消除日薪提前捨入誤差 |
  | 2025/2026 成人最低時薪預設與警示（`$23.50` / `$23.95`） | `preserved` | 已對 `employment.govt.nz` 複核 2026-04-01 起成人 `$23.95`、訓練 `$19.16` |
  | 國定假日 0 小時 OWD 提示修正 | `preserved` | 完整承接既有未提交修正，文案抽回 `locales.js` |
  | `LAW_META` 與 `#reviewBanner`（R130/R196） | `improved` | 由 `calc-descriptor.js` 驅動，消除最後 2 項 `stability-lint` 警告 |
  | 桌機 `1280×800` 雙欄一屏與手機 `390×844` 單列三格頁籤 | `improved` | 解決 `docs/REVIEW.md`（88→94）Top 3；桌機 `scrollH=800` 零捲動、手機 `hdrH=44`、`tabsH=44`、零 `<44px` 按鈕 |
  | `nz-holiday-pay.state.v1` 無損遷移與回退 | `improved` | 改採 `createRevisionSafeStorage`（v1↔v2 雙寫鏡像＋損毀原鍵保護＋跨分頁 `storage` 事件同步） |
  | PWA manifest / SW / `offline.html` / `history/` | `preserved` | `scope: "./"` / `start_url: "./"` 不變；`sw.js` 納入 `calc-kit.js` / `calc-descriptor.js` |
- **新產出與編譯檔**：`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/descriptor.json`、`tools/calculator-kit/calculator-kit.lock.json`、`tools/calculator-kit/calc-kit.css`、`tools/calculator-kit/runtime/*`、`tools/oracles/compact.json`、`tools/oracles/index.json`（36 筆獨立手算 Oracle）、`tools/oracles/legacy-calc-baseline.cjs`、`tools/r230-probes.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`、`tools/differential-test.mjs`。
- **驗收結果（全綠）**：
  - `check-law-spec.mjs nz-holiday-pay --require-r0-verified`：PASS（`R0-VERIFIED`，2 官源、5 獨立手算抽驗）
  - 三方對拍（`tools/differential-test.mjs`）：**1,178 組**（含 36 筆獨立 Oracle、邊界與 1,100 筆固定種子隨機值）**0 未決差異**（419 筆完全相等，1,603 筆欄位值屬舊浮點未先捨入分位 vs 新母版分項精確至分 HALF_UP 之 `±1–2c` 捨入順序改良；布林與天數 100% 一致；跨年 `2027-01-01` 正確回傳 `notApplicable`）
  - `node --test tools/verify.mjs`：**22/22 PASS**（保留原 19 項＋新增 `LAW_META`/Oracle/遷移回退 3 項）
  - `verify-calc-app.mjs nz-holiday-pay --require-law-spec --smoke`：PASS（`oracleCount=36`, `r230Checks=6`, `stability-lint --strict` **0 error / 0 warn**, `stability-smoke` **8/8 gates**）
  - 雙端實拍自評（評審團 2.1 標準）：**94 / 100**（0 P0 / 0 P1；桌機 `1280×800` `scrollH=800` 零捲動，手機 `390×844` `hdrH=44`、`tabsH=44`、`tinyBtns=[]`、`hiddenViolations=0`；瀏覽器實測 `v1→v2` 遷移與鏡像寫回成功）
- **法規複核備註**：`ruleSets` 嚴守 `docs/LAW-SPEC.md` 窗口 `[2026-01-01, 2027-01-01)`（不擅自順延），`reviewDue` 為 `2027-04-01`；2027 新年度官方變動須另案查證並更新 `LAW-SPEC.md` 後再擴展 `ruleSets`。
- **公開清單 1 行介紹草稿**：計算紐西蘭 Holidays Act 2003 4 週年假（OWP/AWE 取高）、8% 假期薪資與國定假日 1.5× 加補休的離線試算工具。
