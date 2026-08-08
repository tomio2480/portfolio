# アクセシビリティ水準の記録

最終レビュー日: 2026-08-08
準拠目標:
  - WCAG 2.2 レベル AA
  - JIS X 8341-3:2016
  - デジタル庁ウェブアクセシビリティ導入ガイドブック（参照時点の最新版）
次回見直し推奨: 2027-08-08

## 実装済みの配慮

- `lang="ja"` の指定と本文へのスキップリンク．
- ランドマーク（header・nav・main・footer）と `aria-current` による現在地表示．
- `prefers-color-scheme` 対応と `focus-visible` の可視化．

## 自動検出

Pull Request 時に `pa11y-ci` で全ページを検査する（`.github/workflows/ci.yml`）．
自動検出できる範囲は一部にとどまるため，目視確認を併用する．
