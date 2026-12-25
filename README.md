# 地域ロボット工房 — Webサイト 拡張版

上司共有の構成案（2026年12月25日「地域ロボット工房 - Claude.pdf」）をベースに、既存サイトを複数ページ構成に拡張しました。HTML・CSS・JavaScriptは分離し、追加ライブラリ・ビルド処理なしで閲覧できます。

## 1. 構成

- `index.html`：トップページ（お知らせ・活動・フォーム）
- `news/index.html`：お知らせ一覧（カテゴリ、キーワード、日付順）
- `news/year-end.html`、`news/transport-robot.html`、`news/website.html`：3件の詳細記事
- `activities/index.html`：活動記事一覧（カテゴリ、キーワード、日付順）
- `activities/test-run.html`、`wiring.html`、`assembly.html`、`processing.html`、`design.html`：5件の詳細記事
- `contact.html`：お問い合わせ、送信手順、FAQ
- `privacy.html`：個人情報の取り扱い（運営者確認前の原稿）
- `style.css`：全ページのデザインとスマートフォン対応
- `script.js`：検索・絞り込み・並び替え・フォーム処理
- `config.js`：お問い合わせサービスの設定
- `images/`：6点の構成案イラストとファビコン

## 2. 確認と編集

ZIPを展開し、VS Codeでフォルダを開きます。`index.html`をブラウザで開くと全ページを確認できます。HTTPサーバーを使う場合は、VS CodeのLive Server等、またはPythonが入っている場合に `python -m http.server 8000` を実行して http://localhost:8000/ を開いてください。

記事は個別HTMLの本文を編集してください。記事タイトル・概要・日付・カテゴリを変更する場合は、トップと対応する一覧ページも更新してください。記事の追加時は既存詳細ページをコピーし、一覧・トップへリンクを追加します。画像は `images/` に配置し、相対パスで参照します。デザインは `style.css` の冒頭の変数を変更すれば統一的に変更できます。

## 3. お問い合わせを実際に受け付ける設定

GitHub Pagesは静的サイトのため、それ単独ではメール送信を処理できません。本サイトではFormspreeを受付サービスとして接続する構成です。送信先未設定時は受付を停止し、送信成功を装う処理は入れていません。

1. https://formspree.io/ で工房の運営者用アカウントを用意し、フォームを作成します。
2. 通知先の正式なメールアドレスを設定・確認します。フォーム受付、メール通知、迷惑投稿対策、利用上限等を管理画面で確認します。
3. 管理画面に表示されたフォームのエンドポイント（`https://formspree.io/f/XXXXXXXX` 形式）をコピーします。
4. 運営者と個人情報の取り扱いを確定した後、`config.js` を編集します。`XXXXXXXX` は実際のフォームIDに変更してください。

```js
window.WORKSHOP_CONFIG = {
  contactEndpoint: "https://formspree.io/f/XXXXXXXX",
  contactEnabled: true
};
```

5. GitHubへ反映し、実際の公開URLからテスト問い合わせを1件送信します。画面の受付完了表示だけでなく、管理画面への到着と通知メール受信を確認します。送信先のアカウント設定、プランによって利用上限などが異なります。

**重要：** エンドポイントは公開用です。APIキー・メールパスワード・秘密鍵はHTMLやJavaScript、GitHubに入れないでください。本サイトは入力値をlocalStorageやGitHubに保存しません。受付を有効にすると、入力内容はFormspreeへ送信されます。迷惑投稿対策・サーバー側検証・保存期間・アクセス権限などはFormspree側でも設定・確認してください。ブラウザ側の検証だけで迷惑投稿を完全に防げるわけではありません。

公式ドキュメント:
- https://help.formspree.io/articles/building-your-form/submit-forms-with-javascript-ajax
- https://help.formspree.io/articles/building-your-form/honeypot-spam-filtering
- https://help.formspree.io/articles/form-and-project-settings/system-limits

## 4. 正式公開前のチェック

- 提供PDFでは全8件の記事・日付・イラストが見本とされていたため、記事内および一覧に確認前である旨を記載しています。詳細本文は見本を基にした説明・工程解説であり、実際の作業実績、測定結果、活動日程などを新たに確認したものではありません。正式な原稿に差し替えて注記を外してください。
- イラストは元の構成案を使用しています。使用許諾の確認または正式な写真への差し替えを行ってください。
- `privacy.html` の運営者、連絡先、取り扱い・保存期間等の方針を確定してください。法令対応の確認が必要です。
- 全ページに `noindex, nofollow` を付けています。検索エンジンへの掲載を希望する正式公開時には各HTMLの該当metaタグを取り除いてください（noindexはアクセス制限ではありません）。
- 問い合わせの設定・実際の送信テスト・通知確認を行ってください。

## 5. 既存のGitHub Pagesに反映

既存の `robot-workshop` ローカルリポジトリの**ルートへ、このフォルダの中身**をコピーしてください。フォルダごと入れ子にせず、既存の `.git` は消さないでください。未コミットの編集がある場合はコピー前にバックアップしてください。以前の `index.html`、`style.css`、`script.js` などは置き換えます。

```powershell
git status
git add .
git commit -m "Add news and activity pages and contact form"
git push origin main
```

公開許諾・正式記事・個人情報の方針・フォーム受信先が確認できるまでは、公開リポジトリへ反映せずローカルでの確認を推奨します。

## 6. 動作確認

全13ページの内部リンク・画像ファイル・アンカーと重複IDを検証しました。Chromiumに各ページのHTML、CSS、画像、JavaScriptを読み込ませ、PC（1440px）・スマートフォン（390px）で表示と横方向のはみ出しを確認しました。検索・カテゴリ絞り込み・並び替え・解除、未設定時の送信停止、フォームの確認・修正・成功・429エラー・通信失敗をテストしました。外部APIへの送信はテスト用の応答に置き換えており、実際のメール受信やGitHub Pages上の動作は未確認です。
