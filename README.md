# 7日間AI導入診断

AIに任せる候補業務を整理し、7日間の試行計画を表示する静的Webアプリです。

公開サイト: https://horizon-ai-lab.github.io/ai-delegation-check/

## 公開記事の追加

`_templates/article.md` を `articles/YYYY-MM-DD-slug.md` にコピーし、front matterと本文を編集します。`main`へpushすると、GitHub Pagesが自動更新されます。

記事には機密情報、個人情報、未公開URL、ローカルパスを含めないでください。README、テスト、テンプレートは公開サイトの成果物から除外されます。

## ローカルテスト

```bash
node --test *.test.js
node --check app.js
node --check logic.js
```
