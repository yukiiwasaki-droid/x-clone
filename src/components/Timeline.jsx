import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Timeline() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPosts = async () => {
    setLoading(true)
    setError(null)

    const { data, error } = await supabase
      .from('posts')
      .select(`
        id,
        content,
        created_at,
        profiles (
          id,
          username
        )
      `)
      .order('created_at', { ascending: false })
      .limit(100)

    if (error) {
      setError(error.message)
    } else {
      setPosts(data)
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchPosts()

    const channel = supabase
      .channel('public:posts')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'posts' },
        () => fetchPosts()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString('ja-JP', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) return <div className="loading">Loading posts...</div>
  if (error) return <div className="error-message" style={{ padding: '16px' }}>Error: {error}</div>
  if (posts.length === 0) return <div className="empty-state">No posts yet. Be the first!</div>

  return (
    <div className="timeline">
      {posts.map((post) => (
        <article key={post.id} className="post-card">
          <div className="post-header">
            <span className="post-username">
              @{post.profiles?.username ?? 'unknown'}
            </span>
            <time className="post-time" dateTime={post.created_at}>
              {formatDate(post.created_at)}
            </time>
          </div>
          <p className="post-content">{post.content}</p>
        </article>
      ))}
    </div>
  )
}
