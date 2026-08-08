# tomio2480 portfolio

`tomio2480` の公開ポートフォリオサイトのリポジトリである．
活動の全体像へ最短で到達できる単一の入口を提供する．
要求・要件は [ポートフォリオサイト 要求・要件](docs/spec/requirements.md) を参照する．

## 目次

- 役割分担
- 構成
- 開発
- 問い合わせフォーム

## 役割分担

公開可能な実績・リンク・プロフィールは本リポジトリを単一情報源とする．
非公開の履歴書・職務経歴書は別リポジトリ `resume` が担う．
個人情報は本リポジトリへ持ち込まない．

## 構成

- `src/pages/` : 各ページ（index・activities・links・contact）．
- `src/data/` : リンク集・実績などの構造化データ（YAML）．
- `src/lib/feeds.ts` : RSS フィードのビルド時取得．
- `docs/spec/` : 要求・要件文書．
- `.github/workflows/` : GitHub Pages デプロイと日次再ビルド．

## 開発

```bash
npm install
npm run dev
```

ビルドは `npm run build`，出力確認は `npm run preview` で行う．
フィードはビルド時に取得するため，最新化には再ビルドが必要である．

## 問い合わせフォーム

Google Form の回答を Discord へ転送する構成とする．
設定手順は [問い合わせフォーム設定手順](docs/contact-form-setup.md) を参照する．
