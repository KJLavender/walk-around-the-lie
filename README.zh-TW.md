# 房間搜證（Walk Around the Lie）

[English](README.md) | **繁體中文**

給 Snap SPECS 做的推理小遊戲。SPECS 是一副 AR 眼鏡，會把虛擬的東西畫在你身邊的房間裡。檯燈、一杯茶和一扇窗上面各飄著一句證詞，從正面看都很合理。繞到桌子後面或蹲下來找出破綻，抓起那句證詞丟到破綻上，謊話就碎掉。

眼鏡上的 App 叫 Lens，做 Lens 用的編輯器叫 Lens Studio。它的預覽畫面是電腦上的模擬房間，所以沒有眼鏡也能玩。

## 目前進度

程式、音效和測試寫好了，**還沒有在 Lens Studio 裡跑過**。

已經在一般電腦上檢查過的：

- 照目前的尺寸和位置，破綻從正面看不到，繞到後面或蹲下才看得到。
- 規則：怎樣放才算對、箭頭何時出現、何時結案、重玩。
- 程式用 Snap 公開的 InteractionKit 和 LEAF 原始碼做過型別檢查（LEAF 是 Snap 在預覽裡跑自動測試的工具）。Lens Studio 內建的型別沒有公開，那部分還沒檢查。

還沒檢查的：專案在 Lens Studio 編不編得過、畫面長怎樣、拖曳順不順手、場景裡的音效，以及 LEAF 測試。

## 安裝步驟

1. 安裝最新版 Lens Studio 並登入。要 5.25 以上，因為程式用的套件名稱是這一版才改的。
2. 在 Home 畫面把 **I'm Building For** 設成 **SPECS**，選 **Base Template**。先存到別的地方，關掉 Lens Studio，把裡面的東西複製進 `WalkAroundTheLie/`，再從那裡打開專案。原本的 `Assets` 和 `devpost` 資料夾不要刪。
3. 在 Asset Library 確認 `InteractionKit` 和 `Leaf` 已經安裝。
4. 在場景最上層新增一個空物件，取名 `RoomEvidence`。掛上 `Assets/Scripts/RoomEvidenceMain.ts`，`material` 欄位放任一個 unlit（不受光影影響的）材質。
5. 要跑測試的話，再新增一個物件 `LeafIndex`，掛上 `Assets/Tests/LeafIndex.ts`。
6. 在 Preview 面板把裝置設成 **SPECS 27**，再從 **Interactive Previews** 選一個房間。WASD 移動，Q、E 下降和上升，按住滑鼠右鍵拖曳轉視角，點一下等於捏一下。

第 4、5 步也可以交給 AI 寫程式工具做，需要先裝 CLAD（Snap 用來把這類工具接上 Lens Studio 的外掛），做法看 [Snap 的設定說明](https://developers.specs.com/docs/clad)。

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
WalkAroundTheLie/
  Assets/Scripts/CaseData.ts          尺寸、位置、三句證詞
  Assets/Scripts/Sight.ts             從你站的地方看不看得到某個點
  Assets/Scripts/CaseLogic.ts         遊戲規則
  Assets/Scripts/Shapes.ts            用程式產生物品
  Assets/Scripts/RoomEvidenceMain.ts  卡片、拖曳、音效、箭頭、結案畫面
  Assets/Tests/                       設計說明裡每個完成條件各一個 LEAF 測試
  Assets/Audio/                       tools/make-sfx.mjs 產生的音效
  devpost/                            設計說明、影片腳本、送件說明（英文）
tools/                                檢查程式、場景畫圖、音效產生器
```
