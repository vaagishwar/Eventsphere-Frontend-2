import { useState } from 'react';
import { Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import Brand from './Brand';
import ThemeToggle from './ThemeToggle';

export default function AuthLayout({ title, description, children, photo = 'festival' }) {
  return (
    <div className="wrap flex min-h-dvh flex-col">
      <header className="flex h-20 items-center justify-between">
        <Brand />
        <ThemeToggle />
      </header>
      <main className="my-auto grid items-center gap-12 py-6 lg:grid-cols-2 lg:py-9">
        <div className="mx-auto w-full max-w-[430px] min-w-0">
          <h1 className="page-title">{title}</h1>
          <p className="mt-3 mb-7 text-muted [overflow-wrap:anywhere]">{description}</p>
          {children}
        </div>
        <div className="relative hidden h-[clamp(560px,72dvh,780px)] overflow-hidden rounded-3xl bg-zinc-950 lg:block">
          <img src={'/assets/' + photo + '.webp'} alt="" className="size-full object-cover" />
          <img className="sticker top-8 right-8 w-[19%] -rotate-12" src="/assets/record.svg" alt="" />
          <div className="absolute inset-0 flex items-end bg-linear-to-t from-black/90 via-black/5 to-transparent p-12">
            <p className="text-5xl leading-tight font-extrabold tracking-[-.05em] text-white">
              Better together.
              <br />
              <span className="text-[#ff794e]">Better live.</span>
            </p>
          </div>
        </div>
      </main>
      <footer className="py-5 text-center text-xs text-subtle">
        © {new Date().getFullYear()} EventSphere
      </footer>
    </div>
  );
}

export function EmailField({ email, setEmail, disabled }) {
  return (
    <label className="field">
      Email address
      <input
        className="input"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={disabled}
      />
    </label>
  );
}

export function PasswordField({ password, setPassword, fresh = false, label = 'Password' }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label className="field" htmlFor="password">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id="password"
          className="input pr-12"
          type={visible ? 'text' : 'password'}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={fresh ? 'new-password' : 'current-password'}
          placeholder={fresh ? 'Choose a password' : 'Enter your password'}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 px-4 text-muted hover:text-brand"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  );
}

export function Submit({ loading, children }) {
  return (
    <button className="btn w-full py-3.5" disabled={loading} aria-busy={loading}>
      {children} {loading ? <Loader2 className="animate-spin" size={18} /> : <ArrowRight size={18} />}
    </button>
  );
}
