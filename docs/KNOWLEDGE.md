# nz-holiday-pay 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `nz-holiday-pay` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 為紐西蘭（NZ）勞工與雇主提供零上傳、離線可用的 NZ Holidays Act 2003 快速試算工具，一次釐清 4 週年假（OWP vs AWE 取大者）、8% 假期薪資、國定假日 1.5× ＋ Alternative Day 與離職 Final Pay。

### 🏛️ 不可動憲法原則
- 屬 **(A) 類硬法規／硬格式地區限定 App**（`data-region="NZ"`），主畫面與「？」說明頁必附清晰免責聲明與 2025–2026 官方常數來源。
- 雙導流必備：`#moreApps` 嚴格僅放「？」彈窗底部（無參數指向 `https://peterkuo.github.io/webApps/`），`#share` 依 R053 放「？」彈窗頂端，守住主頁極簡。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜Holidays Act s.25(2) 離職 8% 計算基礎｜紐西蘭 Holidays Act 第 25(2) 條規定離職未滿週年之 8% 計算基礎（gross earnings）依法包含當次給付之未休年假（entitled annual holidays）與補休日（alternative holidays），這是多數薪資系統最容易算錯的坑；本工具預設開啟該法定規則，並在「？」彈窗提供 `#s25Toggle` 開關讓使用者對照差異。
- `2026-12-27`｜稅前 Gross 預估｜離職給付與假日津貼均依 NZ Holidays Act 以稅前 Gross 計算，實際入帳仍受個人 IRD 稅碼（PAYE）、ACC 稅率、KiwiSaver 與學生貸款影響。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-27`｜三合一模式切換（Final Pay / 8% Casual / Public Holiday 1.5×）｜將離職 Final Pay（含 12m+ 與 <12m）、Casual 8% 時薪與國定假日 1.5× 整合為頂部三鍵切換，單頁首屏 1 秒可用，避免多層跳頁與長捲動。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
