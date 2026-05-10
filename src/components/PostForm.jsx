import { useState } from 'react'
import { supabase } from '../lib/supabase'

const MAX_CHARS = 280

export default function PostForm({ userId }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const charsRemaining = MAX_CHARS - content.length
  const isOverLimit = charsRemaining < 0
  const isEmpty = content.trim().length === 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isEmpty || isOverLimit) return

    setLoading(true)
    setError(null)

    const { error } = await supabase
      .from('posts')
      .insert({ content: content.trim(), user_id: userId })

    if (error) {
      setError(error.message)
    } else {
      setContent('')
    }

    setLoading(false)
  }

  return (
    <div className="post-form-container">
      <form onSubmit={handleSubmit} className="post-form">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's happening?"
          rows={3}
        />
        <div className="post-form-footer">
          <span
            className={`char-count ${isOverLimit ? 'over-limit' : charsRemaining <= 20 ? 'warning' : ''}`}
          >
            {charsRemaining}
          </span>
          <button
            type="submit"
            disabled={loading || isEmpty || isOverLimit}
            className="btn btn-primary"
          >
            {loading ? 'Posting...' : 'Post'}
          </button>
        </div>
        {error && <p className="error-message">{error}</p>}
      </form>
    </div>
  )
}
