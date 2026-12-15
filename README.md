# MATCHING GAME (Nuxt 4 + TypeScript)

[English](README.en.md)

トランプ52枚の神経衰弱です。jQuery + Vanilla JS で作っていたものを、Nuxt 4 / Vue 3（`<script setup lang="ts">`）/ Pinia に移行しました。
同じ数字の2枚で1ペア（全26ペア）。一時停止、ギブアップ、ミス回数、タイマー、ベストタイム（`localStorage`）に対応しています。

デモ: https://portfolio.rs-works.workers.dev/matching_game/

## 技術スタック

Nuxt 4 / Vue 3 / TypeScript / Pinia / Vitest / 98.css

## jQuery版からの変更点

| 項目 | 移行前 | 移行後 |
|---|---|---|
| 状態管理 | モジュール変数 + DOMのクラス | 型付きの Pinia ストア（`GameStatus` のユニオン型、`CardItem`） |
| 描画 | `$('<div>')`、`.addClass()`、`.css()` | `v-for` + リアクティブな状態、4つの小さなコンポーネント |
| カード | `div` + クリックイベント（キーボード操作不可） | `<button>` + `aria-label`、キーボードフォーカス表示 |
| シャッフル | `sort(() => 0.5 - Math.random())`（偏りあり、元配列を破壊） | コピーに対する Fisher-Yates |
| 結果表示 | 要素の表示/非表示 | ダイアログ、表示時に NEW GAME へフォーカス移動 |
| アニメーション | なし | フリップ演出（`prefers-reduced-motion` で無効化） |
| カード画像 | 52枚のSVGを個別管理 | 表面は `tools/generate-cards.mjs` で生成、裏面は `card_back.png` |
| テスト | なし | Vitest: デッキ、タイマー、一時停止、マッチ/ミス、クリア、ギブアップ |

## ディレクトリ構成

```
app/
  pages/index.vue          ゲーム開始と画像のプリロード
  components/              GameBoard / GameCard / GameControls / GameResult
  stores/game.ts           ゲームのルールとタイマー
  utils/deck.ts            デッキ生成、シャッフル、カードの読み上げ名
  types/game.ts
  assets/css/main.css
public/img/
  cards/                   生成されたSVG（表面52枚）
  card_back.png            裏面
tools/generate-cards.mjs   public/img/cards/*.svg を生成
tests/game.test.ts
```

## コマンド

```bash
npm install
npm run cards      # カードのSVGを public/img/cards に生成
npm run dev        # http://localhost:3000/matching_game/
npm run test
npm run typecheck
npm run generate   # 静的ファイルを .output/public に出力
```

## 公開について

`nuxt.config.ts` の `app.baseURL` を `/matching_game/` にしています。画像パスは相対パスなので、サブパス配下でも動作します。
ルート直下に置く場合は `baseURL` を `/` に変更してください。

補足: `98.css` に含まれる `@media(not(hover))` を Vite 8 の lightningcss が読めないため、`vite.build.cssMinify` を `esbuild` にしています。
