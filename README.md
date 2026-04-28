# X Clone

シンプルなX風アプリ。React + Vite + Supabase。

## ローカル起動

```bash
npm install
cp .env.example .env.local
# .env.local に Supabase URL と anon key を記入
npm run dev
```

## デプロイ

`main` に push すると GitHub Actions が GitHub Pages にデプロイします。
リポジトリの Settings → Secrets and variables → Actions に以下を設定:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Settings → Pages → Source を **GitHub Actions** にしてください。

## セキュリティ

- `.env*` は `.gitignore` 済み
- anon key はクライアント公開前提のキー。RLS で保護
- `service_role` キーは絶対にコミットしない
