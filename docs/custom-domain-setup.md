<!-- 本ファイルは手順書のため「ですます調」で書く．この 1 ルールだけ無効化する． -->
<!-- textlint-disable ja-technical-writing/no-mix-dearu-desumasu -->

# 🌐 独自ドメイン設定手順

`tomio.info` で GitHub Pages のポートフォリオを公開する手順です．
ドメインの乗っ取りを防ぐため，作業の順序を固定しています．
DNS は Value Domain，公開先は `tomio2480/portfolio` です．

## 📑 目次

- 🛡 守るべき順序
- 👥 作業分担
- 🔐 手順 1: アカウントとドメインの保護
- 🧹 手順 2: 古いレコードの削除
- 🚀 手順 3: 仮の URL での公開確認
- ✅ 手順 4: GitHub でのドメイン検証
- 🔗 手順 5: リポジトリへのドメイン設定
- 📮 手順 6: 公開用レコードの追加
- 🔒 手順 7: HTTPS の強制と再デプロイ
- 🧱 手順 8: 追加の保護
- 🚪 公開をやめるとき
- 📚 参考資料

## 🛡 守るべき順序

乗っ取りは「DNS が GitHub を向いているのに，GitHub 側の持ち主が決まっていない」ときに起きます．
その状態では，第三者が自分のリポジトリへ同じドメインを設定できてしまいます．
そこで，次の順序を守ります．

1. GitHub でドメインの所有を検証する．
2. リポジトリへドメインを設定する．
3. 最後に，DNS を GitHub へ向ける．

公開をやめるときは逆順とし，DNS から先に外します．

次の 2 つは，時期を問わず行いません．

- ワイルドカード（`*`）のレコードを作る．検証済みでも，深い階層の名前を乗っ取られます．
- 検証用の TXT レコードを消す．検証の維持に必要です．

## 👥 作業分担

表 1. 作業項目と担当

| 手順 | 担当 |
|---|---|
| 1. アカウントとドメインの保護 | 本人 |
| 2. 古いレコードの削除 | 本人，または MCP 経由で Claude（許可後） |
| 3. 仮の URL での公開確認 | Claude（公開の許可後） |
| 4. GitHub でのドメイン検証 | 本人．TXT の反映確認は Claude |
| 5. リポジトリへのドメイン設定 | Claude（許可後） |
| 6. 公開用レコードの追加 | 本人，または MCP 経由で Claude（許可後） |
| 7. HTTPS の強制と再デプロイ | Claude（許可後） |
| 8. 追加の保護 | 本人．反映の確認は Claude |

Value Domain の MCP（One MCP）を接続すると，DNS とドメインロックを Claude から変更できます．
使うときは次の点を守ります．

- DNS の更新は，1 件ずつの追加ではなく全レコードの置き換えです．
  検証用の TXT も含め，残す行をすべて渡します．
- 変更の前に今の設定を読み取り，置き換え後の全行を本人が確かめます．
- 作業が終わったら，One パネルの「MCP・連携アプリ」で連携を解除します．

## 🔐 手順 1: アカウントとドメインの保護

DNS を書き換えられると，以降の対策はすべて無効になります．先に入口を固めます．

1. Value Domain の 2 段階認証を有効にします．
   画面は「マイページ」→「2 段階認証の設定確認」→「設定する」と進みます．
2. 認証コードは登録メールアドレスへ届きます．
   受信する Google アカウントの 2 段階認証も確かめてください．
3. GitHub の 2 要素認証が有効か確かめます．
4. Value Domain の「ドメインパスワード，ドメインロックの設定」を開きます．
   `tomio.info` のドメインロックを有効にしてください．
5. 自動更新と支払い方法を確かめます．失効すると，第三者が取得できてしまいます．

## 🧹 手順 2: 古いレコードの削除

以前のサーバーを向いたレコードが残っていれば，先に消します．
解約済みのサーバーの IP は，他人へ割り当てられる可能性があります．

1. Value Domain の「ドメインの設定操作（登録済みドメイン一覧）」を開きます．
2. `tomio.info` の「DNS/URL」を選びます．
3. 今の設定内容をすべてコピーし，手元へ控えます．
4. 今のレコードが向いているサーバーを使っていないことを確かめます．
5. `tomio.info` の A と，`www` の CNAME の行を消して保存します．

使用中のサーバーであれば，ここで止めて構成を見直します．

消した後しばらくは，「レコードなし」という応答が各地の DNS に残ります．
手順 6 の反映が最長 1 時間ほど遅れて見えることがあります．

## 🚀 手順 3: 仮の URL での公開確認

独自ドメインを付ける前に，`https://tomio2480.github.io/portfolio/` で表示を確かめます．
この段階で不具合を直しておくと，ドメインの問題と切り分けられます．

## ✅ 手順 4: GitHub でのドメイン検証

検証はリポジトリではなく，**アカウント** の設定で行います．

1. GitHub の右上のアイコンから「Settings」→「Pages」を開きます．
2. 「Add a domain」で `tomio.info` を追加します．
3. 表示された TXT レコードの値を控えます．
4. Value Domain の DNS 設定へ，次の形で 1 行を追加します．

   ```text
   txt _github-pages-challenge-tomio2480 <画面に表示された値>
   ```

5. 反映を確かめます．

   ```powershell
   Resolve-DnsName _github-pages-challenge-tomio2480.tomio.info -Type TXT -Server 8.8.8.8
   ```

6. GitHub の画面へ戻り，「Verify」を押します．反映には最大 24 時間かかります．

検証が済むと，他の利用者は `tomio.info` とその直下のサブドメインを Pages で使えなくなります．

## 🔗 手順 5: リポジトリへのドメイン設定

検証済みになったことを確かめてから進めます．
`tomio2480/portfolio` の「Settings」→「Pages」→「Custom domain」へ `tomio.info` を設定します．

この時点から仮の URL は `tomio.info` へ転送されます．
手順 6 が反映されるまで，サイトは一時的に見られません．

GitHub Actions で公開しているため，`CNAME` ファイルは不要です．

## 📮 手順 6: 公開用レコードの追加

Value Domain の DNS 設定へ，次の行を追加します．検証用の TXT は残してください．

```text
a @ 185.199.108.153
a @ 185.199.109.153
a @ 185.199.110.153
a @ 185.199.111.153
aaaa @ 2606:50c0:8000::153
aaaa @ 2606:50c0:8001::153
aaaa @ 2606:50c0:8002::153
aaaa @ 2606:50c0:8003::153
cname www tomio2480.github.io.
```

- `cname` の値は，末尾のドットまで入力します．
  ドットがないと，`tomio2480.github.io.tomio.info` と解釈されます．
- `aaaa` の行も，上の書式のまま登録できます（2026-12-29 に確認）．
- IP アドレスは，入力の直前に GitHub の公式資料と照合してください．

反映は次のコマンドで確かめます．

```powershell
Resolve-DnsName tomio.info -Type A -Server 8.8.8.8
```

```powershell
Resolve-DnsName www.tomio.info -Type CNAME -Server 8.8.8.8
```

## 🔒 手順 7: HTTPS の強制と再デプロイ

1. Pages の設定画面で，DNS の確認が成功し，証明書が発行されるまで待ちます．
   最大 24 時間かかります．
   DNS の確認が成功しても発行が始まらないときは，「Custom domain」を一度外して設定し直します．
   外してよいのは，手順 4 の検証が済んでいる場合に限ります．
2. 「Enforce HTTPS」を有効にします．
3. デプロイの workflow を手動で実行します．
   配信パスが `/portfolio` から `/` へ変わるため，再デプロイするまで見た目が崩れます．
   配信のキャッシュにより，反映まで 10 分ほどかかることがあります．
4. 次の 4 つを開き，すべて `https://tomio.info/` へ着くことを確かめます．
   - `http://tomio.info/`
   - `https://tomio.info/`
   - `https://www.tomio.info/`
   - `https://tomio2480.github.io/portfolio/`

## 🧱 手順 8: 追加の保護

公開が安定してから，1 つずつ追加します．公開に必須ではありません．

- **証明書の発行元を限定します．** GitHub Pages は Let's Encrypt を使います．

  ```text
  caa @ 0 issue "letsencrypt.org"
  ```

- なりすましメールを防ぎます．`tomio.info` のメールを使わない場合に限ります．

  ```text
  txt @ v=spf1 -all
  txt _dmarc v=DMARC1; p=reject
  ```

- DNSSEC を有効にします．「ネームサーバーの設定」の画面下部で切り替えます．
  有効なままネームサーバーを変えると，名前解決に失敗します．
  変更するときは先に無効化し，72 時間ほど空けてください．

## 🚪 公開をやめるとき

リポジトリの削除・非公開化・Pages の停止より先に，DNS を外します．

1. Value Domain で，手順 6 の A・AAAA・CNAME を消します．
2. 反映を確かめます．
3. リポジトリの「Custom domain」を外します．
4. 検証用の TXT は，ドメインを持っている間は残します．

## 📚 参考資料

- [GitHub Docs: Verifying your custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
- [GitHub Docs: Managing a custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [GitHub Docs: Securing your site with HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)
- [GitHub Docs: Troubleshooting custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages)
- [Value Domain: 2 段階認証](https://www.value-domain.com/userguide/manual/twostep_auth)
- [Value Domain: ドメインロックの設定](https://www.value-domain.com/userguide/manual/cnfdom)
- [Value Domain: 自動更新の設定](https://www.value-domain.com/userguide/manual/autorenewal_set)
- [Value Domain: DNSSEC](https://www.value-domain.com/userguide/manual/dnssec)
- [CNAME の末尾ドットについての報告](https://blog.supersonico.info/archives/1820/)
