# 綠維康生技 / GRACEROOT

企業、三品牌與合作夥伴的多頁響應式展示網站，發布於 https://xieyaozhong.github.io/GRACEROOT/ 。

## 預覽與檢查

使用 Node.js 24：

```sh
npm ci
npm run dev
npm run check
```

開啟 `http://127.0.0.1:4173`。網站是純靜態 HTML/CSS/ES Modules，GitHub Pages 從 `main` 根目錄發布；瀏覽網站不需要 Node.js 或建置程序。Three.js 0.187.0 所需檔案及 MIT 授權放在 `vendor/`，字型使用 Google Fonts 並提供本機替代字型。

## 商品概念模型

模型由 `product-models.js` 產生，`product-viewer.js` 提供展示、鍵盤方向鍵旋轉、拖曳、縮放及重設。三張品牌卡首度渲染後轉為靜態圖並釋放 WebGL；互動場景在離開畫面或隱藏分頁時暫停渲染。模型預設不自轉，尊重減少動態效果偏好。

- `assets/models/graceroot-journal-concept.glb`
- `assets/models/niaier-pump-bottle-concept.glb`
- `assets/models/yanyu-glass-jar-concept.glb`

GLB 包含實體幾何、PBR 材質與內嵌貼圖，經 Khronos glTF Validator 驗證：九個檔案皆為 0 errors、0 warnings。這些是包裝外觀概念，未依實際尺寸、容量或製程規格建模，不是製造用 CAD。

重建模型需額外安裝 `@napi-rs/canvas`，再執行 `node scripts/export-models.mjs`；或透過 `GRACEROOT_CANVAS_MODULE` 指定該套件的入口。下載按鈕直接提供已驗證的 GLB，無 WebGL 的裝置仍可下載。

## 內容與素材

保留原站的企業定位、GRACEROOT／Niaier／YAN YU 三品牌，以及尚未開放交易或聯絡提交的狀態。頁面未新增療效、認證、產地、容量或客戶證言。

視覺研究參考 [Aesop](https://www.aesop.com/)、[Audo Copenhagen](https://audocph.com/) 與 [Typology](https://us.typology.com/) 的編輯式布局、留白與商品聚焦方式；未複製其商標、攝影或網站程式。首頁概念圖使用內建 imagegen 生成，原始提示記於 [assets/IMAGE-PROMPT.txt](assets/IMAGE-PROMPT.txt)。

已檢查桌面與手機版導覽、模型切換、縮放、鍵盤操作、自轉開關與響應式寬度；`npm run check` 檢查資產路徑、HTML 錨點、JS 語法與 GLB 結構。

## 營運架構更新（2026-12-02）

- `index.html`：企業入口，提供 OEM／ODM 與品牌探索兩條路徑。
- `shop.html`：三品牌館、品牌篩選與市場狀態；中國大陸市場尚未開放。
- `inquiry.html`：代工／品牌／通路介紹，以及本機需求草稿下載。
- `partners.html`：KOL／KOC／團購合作介紹、本機合作資料下載與退款分潤試算。
- `site.js`：共用導覽、繁簡切換。OpenCC 1.4.2 的轉換模組與授權檔案放在 `vendor/opencc/`；只有簡體顯示時才載入。語言偏好儲存於瀏覽器，表單資料不持久儲存或上傳。

正式商用主機、實品 SKU、售價、聯絡管道、會員、支付、訂單、庫存及分潤後台尚未接入。本版本提供品牌展示與需求準備工具，不接受訂購、申請或付款。GitHub Pages 上的公開頁維持展示用途；正式交易平台需遷往適合的商用服務。

驗證指令 `npm run check` 涵蓋四頁跨頁連結、ARIA 參照、JavaScript 語法、GLB、分潤四捨五入與退款情境、繁簡轉換模組。

同步保留遠端 `44b73b8` 的公司英文名稱、公司介紹、四項技術平台、產品選集與 `assets/materials/` 品牌素材。既有品牌素材與 3D 概念展示分別標示，不將概念模型當作實品規格。

## 動態互動層（2026-12-09）

`motion.css` 與 `motion.js` 由四個頁面共用，在不改變既有版面、字體與色彩的前提下加入動態。參考 Awwwards 上的天然保養網站：[TrueKind](https://tympanus.net/codrops/2025/06/25/designing-truekind-a-skincare-brands-journey-through-moodboards-motion-and-meaning/)（Site of the Day：標題逐行浮現、植物線條描繪、克制的動態）、[Koba Skincare](https://www.awwwards.com/sites/koba-skincare)（Honorable Mention：鼠尾草綠色調、緩慢的品牌敘事）與 [Uruoi](https://www.awwwards.com/sites/uruoi-japanese-skincare)（Site of the Day：日式留白）；未使用其素材或程式碼，也不依賴外部動畫函式庫。

- 首屏：標題逐行從遮罩中升起、情境圖由下而上展開，並有緩慢飄移的光影；滑鼠移動時圖片微幅偏移。
- 捲動：章節標題逐行浮現、圖片自框內展開、細線自左而右描繪、植物線稿逐筆畫出，圖片帶輕微視差。
- 導覽列：往下閱讀時收起、往上時出現，底部金色細線顯示閱讀進度。
- 營運領域條：改為跟隨捲動移動的文字帶，停止捲動即靜止。
- 互動：按鈕填色與輕微磁吸、文字連結底線重繪、品牌卡箭頭轉向與「探索」游標、3D 分頁滑動指示線與內容淡入、手風琴依實際高度展開、商城篩選後卡片重新排入、聯絡區光線跟隨滑鼠。
- 跨頁：支援的瀏覽器以 View Transitions 淡入切換頁面。

所有初始隱藏狀態只在 `prefers-reduced-motion: no-preference` 下生效，且由 JavaScript 加上類別；無 JavaScript 或偏好減少動態時，網站維持原本的靜態版面。首屏動畫為純 CSS。繁簡切換沿用原文字節點，跑馬燈複本會在切換語言後重建。

## 質感細修（2026-12-09）

`refine.css` 在相同配色、字體與版面上做細修，讓整體更沉穩、精緻：

- 字體排印：標題改用 Noto Serif TC 300 與 Cormorant Garamond 300，加寬字距並啟用 `palt` 標點緊排，標題斷行平衡。
- 節奏：各章節上下留白加大；章節小標前加一段會在出現時描繪的細線。
- 細節：按鈕加細線箭頭並加寬字距；常見問題與原始品牌圖改用細線加號；導覽列在頁面頂端時不顯示底線，捲動後才出現；整頁覆蓋極淡的紙張顆粒。
- 首頁：首屏下方加入 SCROLL 提示；每個工作階段首次從站外進入時，會有約 1.5 秒的品牌開場（標誌描繪後幕布上收），站內換頁與重新整理不再播放。
- 頁尾：加入大字 Green Weikon 字標。
- 捲動：桌面滑鼠與觸控板使用 [Lenis](https://github.com/darkroomengineering/lenis) 1.3.28 慣性捲動（MIT，放在 `vendor/lenis/`），鍵盤與觸控維持原生捲動，同頁錨點會平滑移動並保留導覽列高度。

偏好減少動態效果時，不播放開場、不使用慣性捲動，也不顯示紙張顆粒。

## 圖示與文案精簡（2026-12-09）

- `assets/icons.svg`：自繪的細線圖示集（24px 格線、圓角線端，與品牌標誌的線條一致），以 `<use href="assets/icons.svg#i-名稱">` 引用，顏色與線寬由 CSS 控制。包含葉片、水滴、膠囊、燒瓶、分子、脈搏、盾牌、星芒、地球、連結、帳冊、月曆、下載、資訊、警示、幸運草、燕子、瓶身、層次、色票、箭頭、旋轉、地點、相機、羽毛筆與人群。
- 圖示用於營運領域文字帶、首頁入口、品牌卡分類、技術平台、服務項目、夥伴功能、3D 規格表、下載按鈕、各段說明文字，以及研發與夥伴頁的合作方向卡片；圓框圖示與技術、服務圖示會在區塊出現時描繪。
- 首頁文案縮短：首屏說明、入口說明、品牌描述、章節旁註、關於我們與聯絡區。綠維康命名改為「綠／維／康」三欄。Niaier 噴霧資訊改為規格列與警示框，警語內容完整保留；所有概念示意與「未開放交易」說明皆保留。

## 3D 換色與產品樣板（2026-12-09）

- `product-catalog.js`：系列、樣板文案、色票與預設配色，網頁與 3D 模型共用；不載入 Three.js，首頁可以直接使用。
- 系列分為 GRACEROOT、Niaier、YAN YU 與 OEM 樣板，共九個樣板：筆記本、壓頭瓶、噴霧瓶、玻璃罐、面膜袋，以及代工用的滴管瓶、乳霜罐、保健食品瓶與軟管。代工樣板標籤一律為「YOUR BRAND」示意。
- 每個樣板可選主體顏色（含自訂顏色）與配件質感；金屬色以金屬材質呈現，印刷文字會依底色自動切換深淺。換色只更新材質，不重建模型。
- 下載按鈕匯出目前配色的 GLB（檔名附色碼）；無法顯示 3D 的裝置改為下載 `assets/models/` 中的預設配色檔。
- 相機依模型外框自動取景；`node scripts/export-models.mjs` 會重建全部九個 GLB，`npm run check` 會檢查全部九個檔案。
- 色票與分頁皆可用鍵盤方向鍵操作，並支援繁簡切換。
