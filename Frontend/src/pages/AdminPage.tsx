import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { Article } from '../types'

const TOKEN_KEY = 'blog_token'

export function AdminPage() {

    const [token, setToken] = useState<string | null>(localStorage.getItem(TOKEN_KEY))
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')

    const [articles, setArticles] = useState<Article[]>([])
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const logout = (msg?: string) => {
        localStorage.removeItem(TOKEN_KEY)
        setToken(null)
        if (msg) setError(msg)
    }

    const loadArticles = () => {
        fetch('/api/articles')
            .then((res) => {
                if (!res.ok) throw new Error(`请求失败: ${res.status}`)
                return res.json()
            })
            .then((data: Article[]) => setArticles(data))
            .catch((err: Error) => setError(err.message))
    }

    // 只有登录后（token 存在）才拉取文章列表
    useEffect(() => {
        if (token) {
            loadArticles()
        }
    }, [token]) // 注意：这里放了 token，表示每次 token 变化时重新检查

    // ③ 登录：调用 POST /api/auth/login
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }), // 发给后端的 LoginRequest
            })
            if (!res.ok) {
                throw new Error(res.status === 401 ? '账号或密码错误' : `登录失败: ${res.status}`)
            }
            const data = await res.json() // 后端返回的是 { token: "eyJ..." }
            localStorage.setItem(TOKEN_KEY, data.token) // 存进浏览器，刷新页面也在
            setToken(data.token)                        // 更新 state，自动切换到管理界面
            setPassword('')
        } catch (err) {
            setError(err instanceof Error ? err.message : '登录失败')
        }
    }

    // ④ 发布文章：改走 /api/admin/articles，并带上 Authorization 请求头
    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim() || !content.trim()) return
        setSubmitting(true)
        setError(null)
        try {
            const res = await fetch('/api/admin/articles', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`, // 关键！亮出“防伪手环”
                },
                body: JSON.stringify({ title, content }),
            })
            if (res.status === 401) {
                logout('登录已过期，请重新登录')
                return
            }
            if (!res.ok) throw new Error(`发布失败: ${res.status}`)
            setTitle('')
            setContent('')
            loadArticles()
        } catch (err) {
            setError(err instanceof Error ? err.message : '发布失败')
        } finally {
            setSubmitting(false)
        }
    }

    // ⑤ 删除文章：同样改走 /api/admin/articles/{id}，带上 Authorization
    const handleDelete = async (id: number) => {
        setError(null)
        try {
            const res = await fetch(`/api/admin/articles/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            if (res.status === 401) {
                logout('登录已过期，请重新登录')
                return
            }
            if (!res.ok) throw new Error(`删除失败: ${res.status}`)
            loadArticles()
        } catch (err) {
            setError(err instanceof Error ? err.message : '删除失败')
        }
    }

    // 没登录时：只渲染登录框（这就是 React 的“条件渲染”，跟普通 if-return 一样！）
    if (!token) {
        return (
            <main style={{ maxWidth: 360, margin: '80px auto', padding: '0 16px', textAlign: 'left' }}>
                <h1>管理员登录</h1>
                {error && <p style={{ color: 'crimson' }}>{error}</p>}
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <input
                        placeholder="用户名"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        style={{ padding: 8 }}
                    />
                    <input
                        type="password"
                        placeholder="密码"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ padding: 8 }}
                    />
                    <button type="submit" style={{ padding: '8px 16px' }}>登录</button>
                </form>
                <p style={{ marginTop: 16 }}>
                    <Link to="/">返回前台</Link>
                </p>
            </main>
        )
    }

    // 已登录时：渲染原来的管理界面 + 退出按钮
    return (
        <main style={{ maxWidth: 720, margin: '40px auto', padding: '0 16px', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1>博客后台</h1>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <Link to="/">返回前台</Link>
                    <button type="button" onClick={() => logout()}>退出登录</button>
                </div>
            </div>

            {error && <p style={{ color: 'crimson' }}>出错了：{error}</p>}

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 10, margin: '20px 0' }}>
                <input placeholder="文章标题" value={title} onChange={(e) => setTitle(e.target.value)} style={{ padding: 8 }} />
                <textarea placeholder="正文内容" rows={4} value={content} onChange={(e) => setContent(e.target.value)} style={{ padding: 8 }} />
                <button type="submit" disabled={submitting} style={{ alignSelf: 'flex-end', padding: '8px 16px' }}>
                    {submitting ? '发布中...' : '发布文章'}
                </button>
            </form>

            {articles.map((article) => (
                <div key={article.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #444' }}>
                    <span>{article.title}</span>
                    <button type="button" onClick={() => handleDelete(article.id)}>删除</button>
                </div>
            ))}
        </main>
    )
}
