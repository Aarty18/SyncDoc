import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import HeroDemo from '../components/HeroDemo'
import { signIn } from '../lib/auth'
import { LIMITS, normalizeName, validateLogin } from '../lib/validate'

function Field({ id, label, error, inputRef, ...props }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        ref={inputRef}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            className="field-error"
            role="alert"
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Login() {
  const [values, setValues] = useState({ name: '', email: '' })
  const [touched, setTouched] = useState({})
  const shake = useAnimationControls()
  const refs = { name: useRef(null), email: useRef(null) }

  const errors = useMemo(() => validateLogin(values), [values])
  const shown = (key) => (touched[key] ? errors[key] : '')

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }))
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }))

  const submit = (e) => {
    e.preventDefault()
    const first = ['name', 'email'].find((k) => errors[k])
    if (first) {
      setTouched({ name: true, email: true })
      refs[first].current?.focus()
      shake.start({ x: [0, -10, 9, -6, 4, 0], transition: { duration: 0.38 } })
      return
    }
    signIn({ name: normalizeName(values.name), email: values.email })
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

        <motion.div animate={shake} className="login-shake">
          <motion.form
            className="login-card"
            onSubmit={submit}
            noValidate
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24, delay: 0.1 }}
          >
            <h2>Start writing</h2>
            <Field
              id="login-name"
              label="Your name"
              inputRef={refs.name}
              value={values.name}
              onChange={set('name')}
              onBlur={blur('name')}
              error={shown('name')}
              maxLength={LIMITS.nameMax + 10}
              placeholder="Asha Rao"
              autoComplete="name"
              aria-required="true"
            />
            <Field
              id="login-email"
              label="Email"
              inputRef={refs.email}
              type="email"
              value={values.email}
              onChange={set('email')}
              onBlur={blur('email')}
              error={shown('email')}
              maxLength={LIMITS.emailMax}
              placeholder="asha@example.com"
              autoComplete="email"
              aria-required="true"
            />
            <motion.button className="btn btn-primary btn-block" type="submit" whileTap={{ scale: 0.97 }}>
              Open my documents
            </motion.button>
            <button className="btn btn-ghost btn-block" type="button" onClick={() => signIn({ name: 'Guest ' + Math.floor(Math.random() * 90 + 10), email: '' })}>
              Continue as guest
            </button>
            <p className="fine">This is a demo sign-in. Your name is stored on this device only.</p>
          </motion.form>
        </motion.div>
      </main>
    </div>
  )
}
