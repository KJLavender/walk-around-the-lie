# 房間搜證（Walk Around the Lie）

[English](README.md) | **繁體中文**

給 Snap SPECS 做的推理小遊戲。SPECS 是一副 AR 眼鏡，會把虛擬的東西畫在你身邊的房間裡。檯燈、一杯茶和一扇窗上面各飄著一句證詞，從正面看都很合理。繞到桌子後面或蹲下來找出破綻，抓起那句證詞丟到破綻上，謊話就碎掉。

眼鏡上的 App 叫 Lens，做 Lens 用的編輯器叫 Lens Studio。它的預覽畫面是電腦上的模擬房間，所以沒有眼鏡也能玩。

## 目前進度

在 Lens Studio 5.26 的預覽裡，整個案子可以從頭玩到結案。

已經檢查過的：

- 專案編得過，五個自動測試在預覽裡都通過。測試用的是 LEAF（Snap 在 Lens 裡跑測試的工具），檢查起始畫面、藏起來的破綻、放對和放錯、指向窗戶的箭頭，以及結案畫面和重玩。
- 從四個位置截圖看過（起點、桌子後面、在窗前站著和蹲下），破綻只在該看到的地方看得到。
- 尺寸、位置和規則另外有不用開 Lens Studio 就能跑的檢查。

還沒檢查的：用滑鼠或手實際拖曳順不順、音效聽起來如何，以及在真的眼鏡上的樣子。

## 安裝步驟

1. 安裝 Lens Studio 5.25 以上，以及 [Git LFS](https://git-lfs.com)（Git 存大檔案的外掛，這個 repo 的套件檔會用到）。
2. clone 這個 repo，打開 `WalkAroundTheLie/WalkAroundTheLie.esproj`。
3. 在 Preview 面板把裝置設成 **SPECS 27**，再從 **Interactive Previews** 選一個房間。WASD 移動，Q、E 下降和上升，按住滑鼠右鍵拖曳轉視角，點一下等於捏一下。

要跑測試的話，在 Lens Studio 打開 LEAF 面板，執行裡面的五個情境。

如果預覽裡的地板不是在起始視線下方約 150 公分，改 `CaseData.ts` 裡的 `EYE_HEIGHT`。

## 不開 Lens Studio 也能跑的檢查

需要 Node 24 以上，不用裝任何套件。

```
node --test tools/*.test.mjs
node tools/make-sfx.mjs       # 重新產生四個音效檔
node tools/render-views.mjs   # 從四個位置把場景畫成圖，存到 preview/
```

## 檔案

```
devpost/                              用 plan-lens 做的設計說明、影片腳本、送件說明（英文）
WalkAroundTheLie/                     Lens Studio 專案
  Assets/Scripts/CaseData.ts          尺寸、位置、三句證詞
  Assets/Scripts/Sight.ts             從你站的地方看不看得到某個點
  Assets/Scripts/CaseLogic.ts         遊戲規則
  Assets/Scripts/Shapes.ts            用程式產生物品
  Assets/Scripts/RoomEvidenceMain.ts  卡片、拖曳、音效、箭頭、結案畫面
  Assets/Tests/                       設計說明裡每個完成條件各一個 LEAF 測試
  Assets/Audio/                       tools/make-sfx.mjs 產生的音效
  Packages/                           Snap 的套件（MIT 授權，見 Packages-LICENSE.md）
tools/                                檢查程式、場景畫圖、音效產生器
```
