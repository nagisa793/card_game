# DUEL ARENA — パソコン版

公開版: https://nagisa793.github.io/card_game/

GitHub Pagesには自動テストを通過したパソコン版 `www/` を公開します。
カード49種の画像を元の描画処理で事前生成し、同じフォントの字形を維持したWOFF2を使用します。
同じ状態のHTML再生成を省き、使われていないカード画像のメモリーを解放します。

右上の矢印でゲームメニューを、右下の矢印で操作・履歴・攻防連鎖のメニューを開きます。
元のボタンとイベントを移動しているため、対戦開始・一つ戻る・一つ進む・観戦の一時停止も利用できます。
画面の回転や横向き固定は行いません。パソコン版のカメラ・盤面サイズ・マウス座標を維持します。

## 構成

- `dist/`: 元のゲーム本体。ルール・画像・音源・素材・ライセンスを含みます。
- `VERIFY-SHA256.json`: 元のゲーム本体のハッシュ。ビルドごとに照合します。
- `desktop/`: パソコン版のメニューと描画最適化の補助処理。
- `scripts/`: カード画像・フォントの事前生成と、元ソースからの描画アダプター生成。
- `www/`: 生成された公開用ゲーム。GitHub Actionsの `duel-arena-desktop-web` にも保存します。

`dist/` はスマホ版が同期するゲームの基準です。パソコンの表示変更は `desktop/` に置き、スマホ版の表示設定には混入させません。

## 開発と確認

Node.js 22以降とPython 3が必要です。実際に遊ぶ場合は上記の公開URLを開いてください。

```sh
npm ci
python3 -m pip install -r requirements-web-build.txt
npx playwright install --with-deps chromium webkit
npm run prepare:assets
npm run check
npm run test:browser
python3 -m http.server 8000 --bind 127.0.0.1 --directory www
```

ブラウザで http://127.0.0.1:8000/ を開きます。Windowsでは `python3` を `py -3` に置き換えてください。
HTMLのダブルクリックではなくHTTPサーバーを使います。
元のゲームを変更せず起動する場合は `--directory dist` も利用できます。
ゲーム実行にChatGPTのログインや外部CDNは必要ありません。

## 公開用ファイルの整理

GitHub Pages には自動テスト済みの `www/` から `scripts/stage-pages.mjs` で生成した `pages-dist/` を配信します。元の `src/`、未使用の旧地面素材、生成用Python、元フォントは制作・検証用に保持し、一般配信には含めません。
