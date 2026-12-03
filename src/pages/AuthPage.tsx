import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Gift,
  Heart,
  Leaf,
  LockKeyhole,
  LogOut,
  MapPin,
  PackageCheck,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserRound,
} from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../auth/useAuth'
import { formatOrderStatus } from '../lib/format'
import { useAddresses, useOrders } from '../hooks/useAccount'
import { api } from '../lib/api'
import type { Address, AddressInput } from '../types'
import { LoyaltyDashboard } from '../components/LoyaltyDashboard'

type Mode = 'sign-in' | 'sign-up' | 'reset' | 'set-password' | 'otp-request' | 'otp-verify'

const emptyAddress: AddressInput = {
  label: 'Home',
  recipient_name: '',
  phone: '',
  address_line: '',
  area: '',
  city: 'Lahore',
  postal_code: '',
  is_default: false,
}

export function AuthPage() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const resetToken = searchParams.get('token') ?? ''
  const [mode, setMode] = useState<Mode>(() => location.pathname === '/account/reset-password' ? 'set-password' : 'sign-in')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [referralCode, setReferralCode] = useState('')
  const [email, setEmail] = useState(() => searchParams.get('email') ?? '')
  const [identifier, setIdentifier] = useState(() => searchParams.get('email') ?? '')
  const [challengeId, setChallengeId] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { user, login, loginWithOtp, register } = useAuth()
  const navigate = useNavigate()

  const changeMode = (nextMode: Mode) => {
    setError('')
    setMessage('')
    setMode(nextMode)
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    try {
      if (mode === 'otp-request') {
        const result = await api.auth.requestOtp(identifier.trim())
        setChallengeId(result.challenge_id)
        setOtpCode('')
        setMessage(result.message)
        setMode('otp-verify')
      } else if (mode === 'otp-verify') {
        await loginWithOtp({ challenge_id: challengeId, code: otpCode.trim() })
        navigate('/account')
      } else if (mode === 'reset') {
        const result = await api.auth.forgotPassword(email.trim())
        setMessage(result.message)
      } else if (mode === 'set-password') {
        const result = await api.auth.resetPassword({
          token: resetToken,
          email: email.trim(),
          password,
          password_confirmation: confirmation,
        })
        setMessage(result.message)
        setMode('sign-in')
        setPassword('')
        setConfirmation('')
      } else if (mode === 'sign-up') {
        await register({
          name: name.trim(),
          email: email.trim(),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
          password,
          password_confirmation: confirmation,
          ...(referralCode.trim() ? { referral_code: referralCode.trim().toUpperCase() } : {}),
        })
        navigate('/account')
      } else {
        await login(email.trim(), password)
        navigate('/account')
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'We could not complete that request. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (user) return <SignedInAccount />

  const title = mode === 'sign-in' ? 'Welcome back'
    : mode === 'sign-up' ? 'Join Grovia'
      : mode === 'set-password' ? 'Choose a new password'
        : mode === 'otp-request' ? 'Sign in with a code'
          : mode === 'otp-verify' ? 'Enter your code'
            : 'Reset your password'
  const description = mode === 'sign-in' ? 'Sign in to pick up where you left off.'
    : mode === 'sign-up' ? 'Create an account for a fresher everyday.'
      : mode === 'set-password' ? 'Set a new password for your Grovia account.'
        : mode === 'otp-request' ? 'Receive a one-time sign-in code by email or SMS.'
          : mode === 'otp-verify' ? `Enter the six-digit code sent to ${identifier}.`
            : 'We’ll send instructions if an account exists for this email.'

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link to="/" className="auth-back"><ArrowLeft size={15} /> Back to Grovia</Link>
        <div className="auth-story-content">
          <span><Leaf size={22} /></span>
          <small>GOOD FOOD, GOOD DAYS</small>
          <h1>Make fresh<br />living a little<br /><em>more effortless.</em></h1>
          <p>Keep your favourites close, track deliveries and make every grocery run simpler.</p>
        </div>
        <div className="auth-story-foot">FRESHNESS AT YOUR FINGERTIPS.</div>
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          {(mode === 'sign-in' || mode === 'sign-up') && (
            <div className="auth-tabs" role="tablist" aria-label="Account access">
              <button type="button" className={mode === 'sign-in' ? 'active' : ''} onClick={() => changeMode('sign-in')} role="tab" aria-selected={mode === 'sign-in'}>Sign in</button>
              <button type="button" className={mode === 'sign-up' ? 'active' : ''} onClick={() => changeMode('sign-up')} role="tab" aria-selected={mode === 'sign-up'}>Create account</button>
            </div>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              className="auth-mode-content"
              key={mode}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <h2>{title}</h2>
              <p>{description}</p>
              <div className="integration-notice"><LockKeyhole size={17} /><span><strong>Secure Grovia account</strong><small>Your account is managed by Grovia’s Laravel service.</small></span></div>
              {mode === 'set-password' && !resetToken ? (
                <div className="auth-error" role="alert">This reset link is incomplete or invalid. Request a new password reset link to continue.</div>
              ) : <form onSubmit={(event) => void submit(event)}>
                {mode === 'sign-up' && <>
                  <label>Full name<input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" /></label>
                  <label><span>Phone number <small className="optional-label">(optional)</small></span><input type="tel" maxLength={30} value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+92 300 1234567" autoComplete="tel" /></label>
                  <label><span>Referral code <small className="optional-label">(optional)</small></span><input maxLength={20} value={referralCode} onChange={(event) => setReferralCode(event.target.value.toUpperCase())} placeholder="Enter a friend’s code" autoComplete="off" /></label>
                </>}
                {mode === 'otp-request' ? (
                  <label>Email or phone number<input required value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="you@example.com or +92 300 1234567" autoComplete="username" /></label>
                ) : mode === 'otp-verify' ? (
                  <label>Six-digit code<input required inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" value={otpCode} onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" /></label>
                ) : (
                  <label>Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" /></label>
                )}
                {(mode === 'sign-in' || mode === 'sign-up' || mode === 'set-password') && (
                  <label>Password<input required minLength={8} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'} /></label>
                )}
                {(mode === 'sign-up' || mode === 'set-password') && (
                  <label>Confirm password<input required minLength={8} type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" /></label>
                )}
                {error && <div className="auth-error" role="alert">{error}</div>}
                {message && <div className="auth-success" role="status">{message}</div>}
                <button type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'sign-in' ? 'Sign in' : mode === 'sign-up' ? 'Create account' : mode === 'set-password' ? 'Update password' : mode === 'otp-request' ? 'Send sign-in code' : mode === 'otp-verify' ? 'Verify and sign in' : 'Send reset link'} <ArrowRight size={16} /></button>
              </form>}
              {mode === 'sign-in' && <button className="forgot-link" type="button" onClick={() => changeMode('reset')}>Forgot password?</button>}
              {mode === 'sign-in' && <button className="forgot-link" type="button" onClick={() => changeMode('otp-request')}>Sign in with a one-time code</button>}
              {(mode === 'otp-request' || mode === 'otp-verify') && <button className="forgot-link" type="button" onClick={() => changeMode('sign-in')}>Back to password sign in</button>}
              {mode === 'otp-verify' && <button className="forgot-link" type="button" onClick={() => changeMode('otp-request')}>Use a different email or phone</button>}
              {(mode === 'reset' || mode === 'set-password') && <button className="forgot-link" type="button" onClick={() => changeMode(mode === 'set-password' ? 'reset' : 'sign-in')}>{mode === 'set-password' ? 'Request a new reset link' : 'Back to sign in'}</button>}
              <small className="auth-legal">By continuing, you agree to Grovia Mart’s store policies.</small>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </main>
  )
}

function SignedInAccount() {
  const { user, logout, updateProfile } = useAuth()
  const { data: orders = [], isLoading: ordersLoading, error: ordersError } = useOrders()
  const { data: addresses = [], isLoading: addressesLoading, error: addressesError } = useAddresses()
  const [showAllOrders, setShowAllOrders] = useState(false)
  const [rewardsOpen, setRewardsOpen] = useState(false)

  if (!user) return null

  const sortedOrders = [...orders].sort((left, right) => Date.parse(right.placedAt) - Date.parse(left.placedAt))
  const activeOrders = sortedOrders.filter((order) =>
    order.status !== 'delivered' && order.status !== 'cancelled' && order.status !== 'refunded',
  )
  const featuredOrder = activeOrders[0]
  const visibleOrders = showAllOrders ? sortedOrders : sortedOrders.slice(0, 3)
  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase() ?? '')
    .join('')

  return (
    <main className="account-page account-dashboard">
      <header className="account-hero">
        <div className="account-hero__identity">
          <div className="account-avatar" aria-hidden="true">{initials || <UserRound size={25} />}</div>
          <div className="account-hero__welcome">
            <span>YOUR GROVIA ACCOUNT</span>
            <h1>Welcome back, {user.name.split(' ')[0]}.</h1>
            <p>{user.email}</p>
            {user.emailVerifiedAt && <small><BadgeCheck size={14} /> Email verified</small>}
          </div>
        </div>
        <button className="account-signout" type="button" onClick={() => void logout()}><LogOut size={16} /> Sign out</button>
      </header>

      <nav className="account-shortcuts account-dashboard-section" aria-label="Account shortcuts">
        <a href="#orders">
          <PackageCheck size={21} />
          <span><strong>My orders</strong><small>{orders.length ? `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}` : 'Track and reorder'}</small></span>
          <ChevronRight size={17} />
        </a>
        <Link to="/wishlist">
          <Heart size={21} />
          <span><strong>Saved items</strong><small>Your favourites</small></span>
          <ChevronRight size={17} />
        </Link>
        <a href="#addresses">
          <MapPin size={21} />
          <span><strong>Addresses</strong><small>{addresses.length ? `${addresses.length} saved` : 'Add a delivery place'}</small></span>
          <ChevronRight size={17} />
        </a>
        <a href="#rewards" onClick={() => setRewardsOpen(true)}>
          <Gift size={21} />
          <span><strong>Rewards</strong><small>Points and benefits</small></span>
          <ChevronRight size={17} />
        </a>
      </nav>

      {!user.emailVerifiedAt && <EmailVerificationSection />}

      <section className="account-featured-order account-dashboard-section" aria-labelledby="account-active-order-title">
        <div className="account-section-title">
          <div><small>DELIVERY AT A GLANCE</small><h2 id="account-active-order-title">Your active order</h2></div>
          <a href="#orders">Order history <ArrowRight size={15} /></a>
        </div>
        {ordersError ? <div className="auth-error" role="alert">Could not load active orders: {ordersError.message}</div>
          : ordersLoading ? <p className="account-loading">Checking your latest orders…</p>
            : featuredOrder ? (
              <article className="account-active-card">
                <span className="account-active-icon"><PackageCheck size={21} /></span>
                <div className="account-active-copy">
                  <small>{activeOrders.length > 1 ? `${activeOrders.length} orders in progress` : 'ORDER IN PROGRESS'}</small>
                  <strong>{featuredOrder.orderNumber}</strong>
                  <p>{formatOrderStatus(featuredOrder.status)}{featuredOrder.itemCount ? ` · ${featuredOrder.itemCount} ${featuredOrder.itemCount === 1 ? 'item' : 'items'}` : ''}</p>
                </div>
                <Link to={`/account/orders/${featuredOrder.id}`}>Track order <ArrowRight size={15} /></Link>
              </article>
            ) : (
              <div className="account-active-empty">
                <span><Leaf size={21} /></span>
                <div><strong>Nothing on the way right now</strong><p>Your order progress will appear here after checkout.</p></div>
                <Link to="/shop">Explore groceries <ArrowRight size={15} /></Link>
              </div>
            )}
      </section>

      <section className="account-order-history account-dashboard-section" id="orders">
        <div className="account-section-title">
          <div><small>YOUR ACTIVITY</small><h2>Recent orders</h2></div>
          <Link to="/shop">Shop groceries <ArrowRight size={15} /></Link>
        </div>
        {ordersError && <div className="auth-error" role="alert">Could not load orders: {ordersError.message}</div>}
        {ordersLoading ? <p className="wishlist-empty">Loading your orders…</p>
          : sortedOrders.length === 0 && !ordersError ? (
            <div className="account-empty-state"><span><ShoppingBag size={23} /></span><strong>Your order history will appear here</strong><p>Your first shop is only a few taps away.</p><Link to="/shop">Explore the market <ArrowRight size={14} /></Link></div>
          ) : (
            <div className="account-orders">
              {visibleOrders.map((order) => (
                <article key={order.id}>
                  <div><strong>{order.orderNumber}</strong><small>{new Intl.DateTimeFormat('en-PK', { dateStyle: 'medium' }).format(new Date(order.placedAt))}</small></div>
                  <span className={`status-pill ${order.status}`}>{formatOrderStatus(order.status)}</span>
                  <b>Rs. {order.total.toLocaleString('en-PK')}</b>
                  <Link to={`/account/orders/${order.id}`}>View details <ArrowRight size={13} /></Link>
                </article>
              ))}
              {sortedOrders.length > 3 && (
                <button className="account-show-orders" type="button" onClick={() => setShowAllOrders((show) => !show)}>
                  {showAllOrders ? 'Show fewer orders' : `Show all ${sortedOrders.length} orders`}
                  <ChevronDown size={15} className={showAllOrders ? 'is-reversed' : ''} />
                </button>
              )}
            </div>
          )}
      </section>

      <section className="account-rewards account-dashboard-section" id="rewards">
        <button className="account-rewards-toggle" type="button" onClick={() => setRewardsOpen((open) => !open)} aria-expanded={rewardsOpen} aria-controls="account-rewards-panel">
          <span className="account-shortcut-icon"><Gift size={20} /></span>
          <span><strong>Rewards & loyalty</strong><small>See your points, benefits, and reward activity</small></span>
          <ChevronDown size={18} className={rewardsOpen ? 'is-reversed' : ''} />
        </button>
        <div id="account-rewards-panel" hidden={!rewardsOpen}>{rewardsOpen && <LoyaltyDashboard />}</div>
      </section>

      <AddressBook addresses={addresses} loading={addressesLoading} error={addressesError?.message ?? ''} />

      <section className="account-settings account-dashboard-section" aria-labelledby="account-settings-title">
        <div className="account-section-title"><div><small>PERSONALISE YOUR ACCOUNT</small><h2 id="account-settings-title">Account settings</h2></div></div>
        <ProfileSection key={`${user.id}:${user.name}:${user.phone ?? ''}`} name={user.name} phone={user.phone ?? ''} updateProfile={updateProfile} />
        <PasswordSecuritySection />
        <div className="account-help-links">
          <Link to="/contact"><CircleHelp size={18} /><span><strong>Help & support</strong><small>Talk to the Grovia team</small></span><ChevronRight size={17} /></Link>
          <Link to="/privacy"><ShieldCheck size={18} /><span><strong>Privacy & data</strong><small>How we handle account information</small></span><ChevronRight size={17} /></Link>
        </div>
      </section>
    </main>
  )
}

function EmailVerificationSection() {
  const { user, refresh } = useAuth()
  const [challengeId, setChallengeId] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  if (!user || user.emailVerifiedAt) return null

  const requestCode = async () => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await api.auth.requestEmailVerification()
      setChallengeId(result.challenge_id)
      setMessage(result.message)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'We could not send a verification code.')
    } finally {
      setBusy(false)
    }
  }

  const verify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await api.auth.verifyEmail({ challenge_id: challengeId, code })
      setMessage(result.message)
      await refresh()
    } catch (verifyError) {
      setError(verifyError instanceof Error ? verifyError.message : 'This code could not be verified.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="profile-section">
      <div className="account-section-title"><div><small>ACCOUNT SECURITY</small><h2>Verify your email</h2></div></div>
      <p>Verify {user.email} to confirm it belongs to you. Grovia only sends codes when you request them.</p>
      {error && <div className="auth-error" role="alert">{error}</div>}
      {message && <div className="auth-success" role="status">{message}</div>}
      {challengeId ? (
        <form className="profile-form" onSubmit={(event) => void verify(event)}>
          <label>Six-digit code<input required inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} /></label>
          <button type="submit" disabled={busy}>{busy ? 'Please wait…' : 'Verify email'}</button>
        </form>
      ) : (
        <button className="btn btn--primary" type="button" onClick={() => void requestCode()} disabled={busy}>
          {busy ? 'Sending…' : 'Send verification code'}
        </button>
      )}
    </section>
  )
}

function ProfileSection({
  name,
  phone,
  updateProfile,
}: {
  name: string
  phone: string
  updateProfile: (input: { name: string; phone?: string | null }) => Promise<unknown>
}) {
  const [fullName, setFullName] = useState(name)
  const [phoneNumber, setPhoneNumber] = useState(phone)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await updateProfile({ name: fullName.trim(), phone: phoneNumber.trim() || null })
      setMessage('Profile updated.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Your profile could not be updated.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <details className="account-disclosure account-profile-disclosure" id="profile">
      <summary>
        <span className="account-disclosure-title"><UserRound size={19} /><span><strong>Profile information</strong><small>Update your name and phone number</small></span></span>
        <ChevronDown size={18} />
      </summary>
      <div className="account-disclosure-body">
        {error && <div className="auth-error" role="alert">{error}</div>}
        {message && <div className="auth-success" role="status">{message}</div>}
        <form className="profile-form" onSubmit={(event) => void save(event)}>
          <label>Full name<input required maxLength={100} value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" /></label>
          <label>Phone number<input type="tel" maxLength={30} value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} autoComplete="tel" /></label>
          <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
        </form>
      </div>
    </details>
  )
}

function PasswordSecuritySection() {
  const { user, changePassword } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [resetBusy, setResetBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const updatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (password !== confirmation) {
      setError('Your new password entries do not match.')
      return
    }
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await changePassword({
        current_password: currentPassword,
        password,
        password_confirmation: confirmation,
      })
      setCurrentPassword('')
      setPassword('')
      setConfirmation('')
      setMessage('Your password has been updated.')
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Your password could not be updated.')
    } finally {
      setBusy(false)
    }
  }

  const requestPasswordReset = async () => {
    if (!user) return
    setResetBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await api.auth.forgotPassword(user.email)
      setMessage(result.message)
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'A password reset link could not be sent.')
    } finally {
      setResetBusy(false)
    }
  }

  return (
    <details className="account-disclosure">
      <summary>
        <span className="account-disclosure-title"><LockKeyhole size={19} /><span><strong>Password & security</strong><small>Change the password for your Grovia account</small></span></span>
        <ChevronDown size={18} />
      </summary>
      <div className="account-disclosure-body">
        <p className="account-security-note"><ShieldCheck size={16} /> Your current password is required before it can be changed.</p>
        {error && <div className="auth-error" role="alert">{error}</div>}
        {message && <div className="auth-success" role="status">{message}</div>}
        <form className="account-password-form" onSubmit={(event) => void updatePassword(event)}>
          <label>Current password<input required type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
          <label>New password<input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <label>Confirm new password<input required minLength={8} type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label>
          <button type="submit" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
        </form>
        <button className="account-password-reset" type="button" onClick={() => void requestPasswordReset()} disabled={resetBusy}>
          {resetBusy ? 'Sending reset link…' : 'Forgot your current password? Email me a reset link.'}
        </button>
      </div>
    </details>
  )
}

function AddressBook({ addresses, loading, error: loadError }: { addresses: Address[]; loading: boolean; error: string }) {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [form, setForm] = useState<AddressInput>(emptyAddress)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null)
  const [removingId, setRemovingId] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const updateForm = (field: keyof AddressInput, value: string | boolean) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const saveAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      if (editingId) await api.addresses.update(editingId, form)
      else await api.addresses.create(form)
      setMessage(editingId ? 'Address updated.' : 'Address saved.')
      setForm(emptyAddress)
      setEditingId(null)
      setFormOpen(false)
      await queryClient.invalidateQueries({ queryKey: ['addresses', user?.id] })
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'This address could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  const editAddress = (address: Address) => {
    setEditingId(address.id)
    setFormOpen(true)
    setDeleteConfirmId(null)
    setForm({
      label: address.label ?? 'Home',
      recipient_name: address.recipientName,
      phone: address.phone,
      address_line: address.addressLine,
      area: address.area,
      city: address.city,
      postal_code: address.postalCode ?? '',
      is_default: address.isDefault,
    })
    setError('')
    setMessage('')
  }

  const deleteAddress = async (id: number) => {
    setError('')
    setMessage('')
    setRemovingId(id)
    try {
      await api.addresses.remove(id)
      await queryClient.invalidateQueries({ queryKey: ['addresses', user?.id] })
      setDeleteConfirmId(null)
      if (editingId === id) {
        setEditingId(null)
        setForm(emptyAddress)
        setFormOpen(false)
      }
      setMessage('Address removed.')
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : 'This address could not be removed.')
    } finally {
      setRemovingId(null)
    }
  }

  const toggleAddressForm = () => {
    setError('')
    setMessage('')
    setDeleteConfirmId(null)
    if (formOpen && editingId === null) {
      setFormOpen(false)
      return
    }
    setEditingId(null)
    setForm(emptyAddress)
    setFormOpen(true)
  }

  return (
    <section className="address-book account-dashboard-section" id="addresses">
      <div className="account-section-title">
        <div><small>DELIVERY PREFERENCES</small><h2>Saved addresses</h2></div>
        <button className="account-action-link" type="button" onClick={toggleAddressForm} aria-expanded={formOpen} aria-controls="address-entry-form">
          <Plus size={15} /> {formOpen && editingId === null ? 'Close form' : 'Add address'}
        </button>
      </div>
      {(error || loadError) && <div className="auth-error" role="alert">{error || `Could not load addresses: ${loadError}`}</div>}
      {message && <div className="auth-success" role="status">{message}</div>}
      {loading ? <p className="address-empty">Loading saved addresses…</p>
        : addresses.length === 0 ? (
          <div className="account-address-empty">
            <span><MapPin size={20} /></span>
            <div><strong>No saved delivery addresses yet</strong><p>Add a trusted delivery place to make checkout quicker.</p></div>
            <button type="button" onClick={toggleAddressForm}>Add your first address <ArrowRight size={14} /></button>
          </div>
        )
        : <div className="saved-address-grid">{addresses.map((address) => (
          <article key={address.id} className="account-address-card">
            <div className="saved-address-icon"><MapPin size={17} /></div>
            <div className="account-address-copy">
              <div className="account-address-heading">
                <strong>{address.label ?? 'Address'}</strong>
                {address.isDefault && <span className="account-address-default">Default</span>}
              </div>
              <p>{address.recipientName} · {address.phone}<br />{address.addressLine}<br />{address.area}, {address.city}{address.postalCode ? ` ${address.postalCode}` : ''}</p>
              <div className="saved-address-actions">
                <button type="button" onClick={() => editAddress(address)} aria-label={`Edit ${address.label ?? 'saved'} address`}><Pencil size={14} /> Edit</button>
                <button type="button" onClick={() => { setError(''); setDeleteConfirmId((current) => current === address.id ? null : address.id) }} aria-label={`Remove ${address.label ?? 'saved'} address`}><Trash2 size={14} /> Remove</button>
              </div>
              {deleteConfirmId === address.id && (
                <div className="account-address-confirm" role="group" aria-label={`Confirm removal of ${address.label ?? 'saved'} address`}>
                  <span>Remove this address?</span>
                  <button type="button" onClick={() => void deleteAddress(address.id)} disabled={removingId === address.id}>
                    {removingId === address.id ? 'Removing…' : 'Yes, remove'}
                  </button>
                  <button type="button" onClick={() => setDeleteConfirmId(null)}>Keep it</button>
                </div>
              )}
            </div>
          </article>
        ))}</div>}
      {formOpen && <form className="address-form" id="address-entry-form" onSubmit={(event) => void saveAddress(event)}>
        <h3>{editingId ? 'Edit address' : 'Add a delivery address'}</h3>
        <div className="address-form-grid">
          <label>Address label<input required maxLength={40} value={form.label ?? ''} onChange={(event) => updateForm('label', event.target.value)} placeholder="Home, work..." /></label>
          <label>Recipient name<input required maxLength={100} value={form.recipient_name} onChange={(event) => updateForm('recipient_name', event.target.value)} autoComplete="name" /></label>
          <label>Phone<input required maxLength={30} value={form.phone} onChange={(event) => updateForm('phone', event.target.value)} autoComplete="tel" /></label>
          <label>City<input required maxLength={80} value={form.city} onChange={(event) => updateForm('city', event.target.value)} /></label>
          <label className="address-form-wide">Street address<input required maxLength={200} value={form.address_line} onChange={(event) => updateForm('address_line', event.target.value)} autoComplete="street-address" /></label>
          <label>Area<input required maxLength={100} value={form.area} onChange={(event) => updateForm('area', event.target.value)} /></label>
          <label>Postal code<input maxLength={20} value={form.postal_code ?? ''} onChange={(event) => updateForm('postal_code', event.target.value)} autoComplete="postal-code" /></label>
          <label className="admin-checkbox"><input type="checkbox" checked={Boolean(form.is_default)} onChange={(event) => updateForm('is_default', event.target.checked)} /> Make default address</label>
        </div>
        <div className="address-form-actions">
          <button type="submit" disabled={busy}>{busy ? 'Saving…' : editingId ? <><Check size={15} /> Save changes</> : <><Plus size={15} /> Save address</>}</button>
          <button type="button" onClick={() => { setEditingId(null); setForm(emptyAddress); setFormOpen(false); setError(''); setMessage('') }}>Cancel</button>
        </div>
      </form>}
    </section>
  )
}
