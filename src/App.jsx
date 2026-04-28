import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  if (loading) return <div className="center">読み込み中...</div>

  return (
    <div className="app">
      <header className="header">
        <h1>X Clone</h1>
        {session && (
          <button className="logout" onClick={() => supabase.auth.signOut()}>
            ログアウト
          </button>
        )}
      </header>
      {session ? <Timeline session={session} /> : <Auth />}
    </div>
  )
}

function Auth() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    const fn =
      mode === 'signup'
        ? supabase.auth.signUp({ email, password })
        : supabase.auth.signInWithPassword({ email, password })
    const { error } = await fn
    if (error) setMsg(error.message)
    else if (mode === 'signup') setMsg('登録完了。メール確認が必要な場合があります。')
    setBusy(false)
  }

  return (
    <div className="card">
      <h2>{mode === 'signup' ? '新規登録' : 'ログイン'}</h2>
      <form onSubmit={submit}>
        <input
          type="email"
          placeholder="メールアドレス"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="パスワード (6文字以上)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
        <button type="submit" disabled={busy}>
          {busy ? '...' : mode === 'signup' ? '登録' : 'ログイン'}
        </button>
      </form>
      <button
        className="link"
        onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}
      >
        {mode === 'signup' ? 'ログインに切替' : 'アカウント作成'}
      </button>
      {msg && <p className="msg">{msg}</p>}
    </div>
  )
}

function Timeline({ session }) {
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [busy, setBusy] = useState(false)

  const userEmail = session.user.email
  const username = userEmail.split('@')[0]

  async function load() {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)
    if (!error) setPosts(data)
  }

  useEffect(() => {
    load()
    const ch = supabase
      .channel('posts-feed')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'posts' },
        (payload) => setPosts((p) => [payload.new, ...p])
      )
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [])

  async function post(e) {
    e.preventDefault()
    if (!content.trim()) return
    setBusy(true)
    const { error } = await supabase
      .from('posts')
      .insert({ content: content.trim(), username })
    if (error) alert(error.message)
    else setContent('')
    setBusy(false)
  }

  return (
    <div>
      <form className="composer" onSubmit={post}>
        <textarea
          placeholder="いまどうしてる？"
          value={content}
          maxLength={280}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
        <div className="composer-row">
          <span className="count">{content.length} / 280</span>
          <button type="submit" disabled={busy || !content.trim()}>
            投稿
          </button>
        </div>
      </form>
      <ul className="feed">
        {posts.map((p) => (
          <li key={p.id} className="post">
            <div className="post-head">
              <strong>@{p.username}</strong>
              <time>{new Date(p.created_at).toLocaleString('ja-JP')}</time>
            </div>
            <div className="post-body">{p.content}</div>
          </li>
        ))}
        {posts.length === 0 && <li className="empty">まだ投稿がありません</li>}
      </ul>
    </div>
  )
}
