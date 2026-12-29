# 問い合わせフォーム設定手順

Google Form の回答を Google Apps Script（GAS）で Discord へ転送する手順を示す．
サーバー管理が不要で無料の構成である．手作業が必要な箇所は担当を分担する．

## 目次

- 作業分担
- 手順 1: Discord Webhook の作成
- 手順 2: Google Form の作成
- 手順 3: GAS スクリプトの設定
- 手順 4: サイトへの反映
- 動作確認

## 作業分担

表 1．作業項目と担当の一覧．

| 作業 | 担当 |
|---|---|
| Discord Webhook の作成と URL 取得 | 本人 |
| Google Form の作成 | 本人 |
| GAS スクリプトの貼り付けと設定 | 本人（スクリプトは下記を使用） |
| `index.astro` への Form URL 設定 | Claude（URL を受領後） |

## 手順 1: Discord Webhook の作成

1. 通知を受けたい Discord サーバーのチャンネル設定を開く．
2. 「連携サービス」→「ウェブフック」→「新しいウェブフック」を選ぶ．
3. 名前（例: 問い合わせ通知）と対象チャンネルを設定する．
4. 「ウェブフック URL をコピー」で URL を控える．
   この URL は秘密情報として扱い，リポジトリへコミットしない．

## 手順 2: Google Form の作成

1. [Google Forms](https://docs.google.com/forms/) で新規フォームを作成する．
2. 質問の構成案は次のとおり．
   - お名前（記述式・必須）．
   - ご連絡先メールアドレス（記述式・必須）．
   - ご用件の種別（選択式: 講演依頼・取材・採用・その他）．
   - 内容（段落・必須）．
3. 設定でメールアドレスの収集を有効にしてもよい．

## 手順 3: GAS スクリプトの設定

1. フォーム編集画面の右上メニューから「スクリプト エディタ」を開く．
2. 次のスクリプトを貼り付ける．

   ```javascript
   const DISCORD_CONTENT_LIMIT = 2000;

   function onFormSubmit(e) {
     const webhookUrl = PropertiesService.getScriptProperties()
       .getProperty('DISCORD_WEBHOOK_URL');
     if (!webhookUrl) {
       throw new Error('DISCORD_WEBHOOK_URL が未設定です');
     }
     const lines = e.response.getItemResponses().map(function (r) {
       return '**' + r.getItem().getTitle() + '**\n' + r.getResponse();
     });
     let content = '📮 新しい問い合わせが届きました\n\n' + lines.join('\n\n');
     if (content.length > DISCORD_CONTENT_LIMIT) {
       content = content.slice(0, DISCORD_CONTENT_LIMIT - 3) + '...';
     }
     UrlFetchApp.fetch(webhookUrl, {
       method: 'post',
       contentType: 'application/json',
       payload: JSON.stringify({ content: content }),
     });
   }
   ```

3. 「プロジェクトの設定」→「スクリプト プロパティ」に
   `DISCORD_WEBHOOK_URL` を追加し，手順 1 の URL を値に設定する．
4. 「トリガー」→「トリガーを追加」で次を設定する．
   - 実行する関数: `onFormSubmit`．
   - イベントの種類は「フォーム送信時」とする．
5. 初回保存時に Google アカウントの承認を求められるので許可する．

## 手順 4: サイトへの反映

フォームの公開 URL を Claude へ伝える．
`src/pages/index.astro` の `FORM_URL` へ設定し，フォームへの導線を表示する．

## 動作確認

1. フォームへテスト送信する．
2. Discord の対象チャンネルに内容が届くことを確認する．
3. 長文（2000 字超）でも通知が切り詰めて届くことを確認する．
