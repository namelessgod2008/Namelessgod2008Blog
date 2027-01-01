import { useEffect, useState } from 'react'
import type { Article } from '../types'

export function HomePage() {
    const [articles, setArticles] = useState<Article[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        fetch('/api/articles')
            .then((res) => {
                if (!res.ok) throw new Error(`请求失败: ${res.status}`)
                return res.json()
            })
            .then((data: Article[]) => setArticles(data))
            .catch((err: Error) => setError(err.message))
            .finally(() => setLoading(false))
    }, [])

    return (
        <main style={{ maxWidth: 720, margin: '40px auto', padding: '0 16px', textAlign: 'left' }}>
            <h1 style={{ textAlign: 'center' }}>我的个人博客</h1>

            {loading && <p>加载中...</p>}
            {error && <p style={{ color: 'crimson' }}>出错了：{error}</p>}

            {!loading && !error && articles.map((article) => (
                <article key={article.id} style={{ borderBottom: '1px solid #444', padding: '16px 0' }}>
                    <h2>{article.title}</h2>
                    <p>{article.content}</p>
                    <small>{article.createdAt ?? '暂无时间'}</small>
                </article>
            ))}
        </main>
    )
}
