# 綠維康生技 / GRACEROOT

企業與三品牌的響應式展示網站，發布於 https://xieyaozhong.github.io/GRACEROOT/ 。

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

GLB 包含實體幾何、PBR 材質與內嵌貼圖，經 Khronos glTF Validator 驗證：三檔皆為 0 errors、0 warnings。這些是包裝外觀概念，未依實際尺寸、容量或製程規格建模，不是製造用 CAD。

重建模型需額外安裝 `@napi-rs/canvas`，再執行 `node scripts/export-models.mjs`；或透過 `GRACEROOT_CANVAS_MODULE` 指定該套件的入口。下載按鈕直接提供已驗證的 GLB，無 WebGL 的裝置仍可下載。

## 內容與素材

保留原站的企業定位、GRACEROOT／Niaier／YAN YU 三品牌，以及尚未開放交易或聯絡提交的狀態。頁面未新增療效、認證、產地、容量或客戶證言。

視覺研究參考 [Aesop](https://www.aesop.com/)、[Audo Copenhagen](https://audocph.com/) 與 [Typology](https://us.typology.com/) 的編輯式布局、留白與商品聚焦方式；未複製其商標、攝影或網站程式。首頁概念圖使用內建 imagegen 生成，原始提示記於 [assets/IMAGE-PROMPT.txt](assets/IMAGE-PROMPT.txt)。

已檢查桌面與手機版導覽、模型切換、縮放、鍵盤操作、自轉開關與響應式寬度；`npm run check` 檢查資產路徑、HTML 錨點、JS 語法與 GLB 結構。
