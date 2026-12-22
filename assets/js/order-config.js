/* figurer.jp — 注文送信先の設定
   endpoint に Google Apps Script（Web アプリ）の URL を入れると、
   「注文を確定する」で注文内容が自動で contact@woods-corp.jp に届き、
   お客様へ自動返信メールが送られます。
   endpoint が空のあいだは、従来どおりメール送信ボタン（mailto）で運用します。 */
window.FIG_ORDER = {
  apiBase: "",    // 例: https://account.figurer.jp（PHP API。設定すると会員・注文・在庫が本番動作）
  endpoint: "",   // 例: https://script.google.com/macros/s/AKfycbxxxxx/exec
  notifyEmail: "contact@woods-corp.jp",
  autoReply: true
};
