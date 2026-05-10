import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Auth from './components/Auth'
import Timeline from './components/Timeline'
import PostForm from './components/PostForm'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
  }

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  if (!session) {
    return <Auth />
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>X Clone</h1>
        <div className="header-right">
          <span className="user-email">{session.user.email}</span>
          <button onClick={handleSignOut} className="btn btn-ghost">
            Sign out
          </button>
        </div>
      </header>
      <main className="app-main">
        <PostForm userId={session.user.id} />
        <Timeline />
      </main>
    </div>
  )
}
