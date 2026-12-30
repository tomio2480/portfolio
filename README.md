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
- `src/lib/feeds.ts` : RSS フィードのビルド時取得．
- `src/lib/posts.ts` : 最新の投稿の取得元と記事一覧の URL．
- `src/lib/thumbnails.ts` : 記事画像の取得と縮小．
- `docs/spec/` : 要求・要件文書．
- `.github/workflows/` : GitHub Pages デプロイと日次再ビルド．

## 掲載内容の更新

作品は `src/data/works.yaml`，リンクは `src/data/links.yaml` へ追記する．
GitHub Pages で新しい作品を公開しても自動では載らない．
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
