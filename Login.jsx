import { useState } from 'react'
import { motion } from 'motion/react'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import HeroDemo from '../components/HeroDemo'
import { signIn } from '../lib/auth'

export default function Login() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const submit = (e) => {
    e.preventDefault()
    signIn({ name, email })
  }

  return (
    <div className="login">
      <header className="login-top">
        <Logo to="/login" />
        <ThemeToggle />
      </header>

      <main className="login-grid">
        <section className="login-hero">
          <h1>One document, everyone typing at once.</h1>
          <p className="lede">
            SyncDoc merges every edit as it happens, so nobody's changes get overwritten.
          </p>
          <HeroDemo />
        </section>

        <motion.form
          className="login-card"
          onSubmit={submit}
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24, delay: 0.1 }}
        >
          <h2>Start writing</h2>
          <label className="field">
            <span>Your name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Asha Rao" autoComplete="name" required />
          </label>
          <label className="field">
            <span>Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="asha@example.com" autoComplete="email" />
          </label>
          <motion.button className="btn btn-primary btn-block" type="submit" whileTap={{ scale: 0.97 }}>
            Open my documents
          </motion.button>
          <button className="btn btn-ghost btn-block" type="button" onClick={() => signIn({ name: 'Guest ' + Math.floor(Math.random() * 90 + 10), email: '' })}>
            Continue as guest
          </button>
          <p className="fine">This is a demo sign-in. Your name is stored on this device only.</p>
        </motion.form>
      </main>
    </div>
  )
}
