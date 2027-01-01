# tomio2480 portfolio

`tomio2480` の公開ポートフォリオサイトのリポジトリである．
活動の全体像へ最短で到達できる単一の入口を提供する．
要求・要件は [ポートフォリオサイト 要求・要件](docs/spec/requirements.md) を参照する．

## 目次

- 役割分担
- 構成
- 掲載内容の更新
- 開発
- 公開と独自ドメイン
- 問い合わせフォーム
- 権利について

## 役割分担

公開可能な実績・リンク・プロフィールは本リポジトリを単一情報源とする．
非公開の履歴書・職務経歴書は別リポジトリ `resume` が担う．
個人情報は本リポジトリへ持ち込まない．

## 構成

- `src/pages/` : トップページと 404 ページ．`_` で始まるファイルは公開されない．
- `src/data/` : 作品・リンク集・実績の構造化データ（YAML）．
- `src/lib/site.ts` : タイトルバーと見出しで共有するサイトの題名．
- `src/lib/feeds.ts` : RSS フィードのビルド時取得．
- `src/lib/posts.ts` : 最新の投稿の取得元と記事一覧の URL．
- `src/lib/works.ts` : 作品の一覧と，各ページの OGP 画像の組み合わせ．
- `src/lib/links.ts` : リンク集と，コミュニティに添える画像の組み合わせ．
- `src/lib/ogp.ts` : 作品などのページからの `og:image` の読み取り．
- `src/lib/thumbnails.ts` : 作品・記事・コミュニティの画像の取得と縮小．
- `src/assets/logos/` : コミュニティのロゴなどの元画像．
- `public/og-image.png` : 本サイトの OGP 画像（1200×630）．正方形に切られても題名が残る配置にする．
- `public/og-image-x.png` : X 用の OGP 画像（1200×600）．
- `public/favicon.svg` : `tomio2480` のアイコンを 10×10 マスの SVG に描き起こした画像．favicon と見出しに使う．
- `docs/spec/` : 要求・要件文書．
- `.github/workflows/` : GitHub Pages デプロイと日次再ビルド．

## 掲載内容の更新

作品は `src/data/works.yaml`，リンクは `src/data/links.yaml` へ追記する．
GitHub Pages で新しい作品を公開しても自動では載らない．
作品の画像は，そのページの `og:image` をビルド時に取得して表示する．
差し替えるときは作品側の OGP を直す．次の再ビルドで反映される．

コミュニティの画像は，了承を得た元画像を `src/assets/logos/` に置く．
`links.yaml` の該当項目へ `logo: ファイル名` を書くと，タイルに表示される．
切らずに収めるため縦横比は問わないが，横 480px・縦 252px 以上が望ましい．
公式サイトの `og:image` を使う場合は，代わりに `ogp: true` を書く．
connpass は自動アクセスを利用規約で禁じているため，`ogp: true` を指定しない．

実績ページは未公開である．データを確定した後，`_activities.astro` の `_` を外して公開する．

## 開発

```bash
npm install
npm run dev
```

ビルドは `npm run build`，出力確認は `npm run preview`，テストは `npm test` で行う．
フィードはビルド時に取得するため，最新化には再ビルドが必要である．

## 公開と独自ドメイン

`main` への push と日次の定期実行で，GitHub Pages へデプロイする．
`https://tomio.info/` で配信するための手順は次の文書にまとめる．

- [独自ドメイン設定手順](docs/custom-domain-setup.md)

公開リポジトリの定期実行は，60 日間活動がないと GitHub が停止する．
停止した場合は Actions の画面から再開する．

リポジトリ名は `tomio2480.github.io` にしない．
その名前で独自ドメインを設定すると，既存の全作品の URL が `tomio.info` 配下へ変わるためである．

## 問い合わせフォーム

Google Form の回答を Discord へ転送する構成とする．
設定手順は [問い合わせフォーム設定手順](docs/contact-form-setup.md) を参照する．

## 権利について

本リポジトリは OSS ではなく，ライセンスを付与していない．
文章・データ・コードの権利は `tomio2480` が留保する．
