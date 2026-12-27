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
