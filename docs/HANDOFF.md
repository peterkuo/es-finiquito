# es-finiquito 接手紀錄

## 目標與使用情境
- 專為西班牙（`data-region="ES"`）勞工設計的離職結算（Finiquito）與資遣費（Indemnización）純靜態本機試算器。
- 涵蓋：離職當月按日比例薪資、今年度未休年假折現（Art. 38 ET）、14 薪制度雙獎金按日比例（支援半年制 Semestral／年制 Anual 累積切換）、以及 4 種離職原因（33 天不當解雇含 2012-02-12 前 45 天雙軌制、20 天客觀解雇上限 12 個月、12 天臨時約期滿、0 天自願離職）與「20 天 vs 33/45 天」即時差額對照。

## 產品分類、版號與待發布狀態
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 `data-region="ES"`（Spain）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `const RELEASE = 'v001';`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。
- **GH 發布狀態**：**已完成本機測試、驗收與乾淨 `git commit`（`main` 分支），尚未建立 GitHub 遠端倉或推送，待「GH 發布員」單線排隊建倉、啟用 Pages、線上驗收與投遞 `directory-queue`**。
- 預定公開網址：`https://peterkuo.github.io/es-finiquito/`（公開目錄：`https://peterkuo.github.io/webApps/`）。

## 檔案分工、資料保存、版本與快取機制
- `calc.js`：純計算引擎（零 DOM），匯出 `computeFiniquito`、`computeIndemnityForType`、`monthsRoundedUp`、`normalizeConfig`。
- `locales.js`：Beta 期提供 `es`、`en` 雙語介面與法規說明；不支援之首選語系回退 `en`。
- `index.html` / `style.css` / `app.js`：無印風格極簡低彩度界面、線條感 SVG 比例條、等寬數字 `tabular-nums`、`localStorage`（`es-finiquito.state.v1`、`es-finiquito.language`）皆包於 `try/catch` 容錯。
- 雙導流按鈕：`#moreApps`（`https://peterkuo.github.io/webApps/`）只放「？」彈窗底部 `#feedback` 旁；依 R053 純個人試算定位，分享鍵 `#share` 放「？」彈窗頂端。
- `sw.js` 採 `manual` / `browser` 雙快取隔離，含 `./calc.js` 等全部本機資源。
- `tools/prepare-preview.mjs` 建置單檔 `offline.html`（含 `#moreApps` 與 `#feedback` 精確白名單）。

## 單檔離線版與驗收結果
- `node tools/icons.mjs`：產生專屬極簡帳本金綠圖示（`icons/app-180.png`、`192.png`、`512.png`）。
- `node tools/prepare-preview.mjs`：確認 `v001` 並產出 `offline.html`。
- `node --test tools/verify.mjs`：全數 PASS（含 Finiquito／Pagas Extras／2012 前 45d+33d 雙軌／20d vs 33d 上限／IRPF 免稅與 12d 課稅差異邊界、雙語回退、18 語系 `directory-names.json`、雙導流白名單、離線單檔一致性、SW 快取隔離、GoatCounter 隱私隔離、孤兒控件掃描）。
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-finiquito --strict`：PASS（0 errors, 0 warnings）。
- `node C:\projects\webApp\webapp-kit\tools\concurrency-gate.mjs` + `stability-smoke.mjs es-finiquito`：PASS（5/5 關：clean-load、corrupt-storage、3 viewports overflow、offline-mode、rapid-clicks）。

## 已知限制與下一步
- **實機待測**：iOS Safari／Android Chrome 主畫面加入名稱與離線獨立更新待實機確認。
- **Beta 轉正條件**：轉正（移除 `Beta` 標記）前須補齊全 18 語系 `locales.js` 翻譯，並通過 5 角色黑盒假人驗貨（Persona QA）。
- **發布員接手**：由 GH 發布員統一建立 `es-finiquito` 公開 Repo、推送 `main`、啟用 GitHub Pages（`main` `/`）、驗收正式站並投遞 `directory-queue`（附 `data-region="ES"`）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T23:07:59.376Z
- **GitHub 儲存庫**：https://github.com/peterkuo/es-finiquito（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/es-finiquito/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs es-finiquito --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
