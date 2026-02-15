'use client'

import { useState } from 'react'
import { getSupabaseBrowser } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function AuthPage() {
    const [isSignUp, setIsSignUp] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const supabase = getSupabaseBrowser()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!email.trim() || !password.trim()) return
        if (isSignUp && !name.trim()) return

        setLoading(true)

        try {
            if (isSignUp) {
                // Sign up — no email verification
                const { error } = await supabase.auth.signUp({
                    email: email.trim(),
                    password: password.trim(),
                    options: {
                        data: { full_name: name.trim() },
                        emailRedirectTo: undefined,
                    },
                })

                if (error) {
                    toast.error(error.message)
                } else {
                    toast.success('Account created! Redirecting...')
                    router.push('/onboarding')
                }
            } else {
                // Sign in
                const { error } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password: password.trim(),
                })

                if (error) {
                    toast.error(error.message)
                } else {
                    toast.success('Signed in!')
                    router.push('/dashboard')
                }
            }
        } catch {
            toast.error('Something went wrong. Please try again.')
        }

        setLoading(false)
    }

    return (
        <div
            style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #0A1628 0%, #132039 50%, #0A1628 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '24px',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Background glow */}
            <div
                style={{
                    position: 'absolute',
                    top: '30%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '600px',
                    height: '600px',
                    background: 'radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)',
                    pointerEvents: 'none',
                }}
            />

            {/* Card */}
            <div style={{ width: '100%', maxWidth: '420px', position: 'relative', zIndex: 10 }}>
                {/* Logo */}
                <Link
                    href="/"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        marginBottom: '32px',
                        textDecoration: 'none',
                    }}
                >
                    <span style={{ fontSize: '28px' }}>📕</span>
                    <span
                        style={{
                            fontFamily: "'Syne', sans-serif",
                            fontWeight: 700,
                            fontSize: '22px',
                            background: 'linear-gradient(135deg, #FCD34D, #F59E0B, #D97706)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        IITD BookShare
                    </span>
                </Link>

                {/* Form Card */}
                <div
                    style={{
                        background: 'rgba(19, 32, 57, 0.85)',
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)',
                        border: '1px solid rgba(245, 158, 11, 0.15)',
                        borderRadius: '20px',
                        padding: '36px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                    }}
                >
                    <h1
                        style={{
                            fontFamily: "'Syne', sans-serif",
                            fontWeight: 700,
                            fontSize: '24px',
                            color: '#F5F0E8',
                            textAlign: 'center',
                            marginBottom: '6px',
                        }}
                    >
                        {isSignUp ? 'Create Account' : 'Welcome Back'}
                    </h1>
                    <p
                        style={{
                            color: 'rgba(245,240,232,0.4)',
                            fontSize: '14px',
                            textAlign: 'center',
                            marginBottom: '28px',
                        }}
                    >
                        {isSignUp ? 'Join the IITD BookShare community' : 'Sign in to continue'}
                    </p>

                    <form onSubmit={handleSubmit}>
                        {isSignUp && (
                            <div style={{ marginBottom: '16px' }}>
                                <label
                                    htmlFor="name"
                                    style={{
                                        display: 'block',
                                        fontSize: '13px',
                                        fontWeight: 500,
                                        color: 'rgba(245,240,232,0.5)',
                                        marginBottom: '8px',
                                    }}
                                >
                                    Full Name
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Your full name"
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '14px 16px',
                                        background: 'rgba(10, 22, 40, 0.8)',
                                        border: '1px solid rgba(27, 45, 74, 0.8)',
                                        borderRadius: '12px',
                                        color: '#F5F0E8',
                                        fontSize: '15px',
                                        outline: 'none',
                                        transition: 'border-color 0.2s',
                                        boxSizing: 'border-box',
                                    }}
                                    onFocus={(e) => { e.target.style.borderColor = '#F59E0B' }}
                                    onBlur={(e) => { e.target.style.borderColor = 'rgba(27, 45, 74, 0.8)' }}
                                />
                            </div>
                        )}

                        <div style={{ marginBottom: '16px' }}>
                            <label
                                htmlFor="email"
                                style={{
                                    display: 'block',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    color: 'rgba(245,240,232,0.5)',
                                    marginBottom: '8px',
                                }}
                            >
                                Email Address
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="your.email@iitd.ac.in"
                                required
                                style={{
                                    width: '100%',
                                    padding: '14px 16px',
                                    background: 'rgba(10, 22, 40, 0.8)',
                                    border: '1px solid rgba(27, 45, 74, 0.8)',
                                    borderRadius: '12px',
                                    color: '#F5F0E8',
                                    fontSize: '15px',
                                    outline: 'none',
                                    transition: 'border-color 0.2s',
                                    boxSizing: 'border-box',
                                }}
                                onFocus={(e) => { e.target.style.borderColor = '#F59E0B' }}
                                onBlur={(e) => { e.target.style.borderColor = 'rgba(27, 45, 74, 0.8)' }}
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label
                                htmlFor="password"
                                style={{
                                    display: 'block',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    color: 'rgba(245,240,232,0.5)',
                                    marginBottom: '8px',
                                }}
                            >
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                minLength={6}
                                style={{
                                    width: '100%',
                                    padding: '14px 16px',
                                    background: 'rgba(10, 22, 40, 0.8)',
                                    border: '1px solid rgba(27, 45, 74, 0.8)',
                                    borderRadius: '12px',
                                    color: '#F5F0E8',
                                    fontSize: '15px',
                                    outline: 'none',
                                    transition: 'border-color 0.2s',
                                    boxSizing: 'border-box',
                                }}
                                onFocus={(e) => { e.target.style.borderColor = '#F59E0B' }}
                                onBlur={(e) => { e.target.style.borderColor = 'rgba(27, 45, 74, 0.8)' }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%',
                                padding: '14px',
                                background: loading ? '#D97706' : '#F59E0B',
                                color: '#0A1628',
                                fontWeight: 700,
                                fontSize: '15px',
                                borderRadius: '12px',
                                border: 'none',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                opacity: loading ? 0.7 : 1,
                                transition: 'all 0.2s',
                            }}
                        >
                            {loading
                                ? (isSignUp ? 'Creating Account...' : 'Signing In...')
                                : (isSignUp ? 'Create Account' : 'Sign In')
                            }
                        </button>
                    </form>

                    <div
                        style={{
                            marginTop: '20px',
                            textAlign: 'center',
                        }}
                    >
                        <button
                            onClick={() => { setIsSignUp(!isSignUp); setName('') }}
                            style={{
                                fontSize: '13px',
                                color: 'rgba(245,240,232,0.4)',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'color 0.2s',
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#F59E0B' }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(245,240,232,0.4)' }}
                        >
                            {isSignUp
                                ? 'Already have an account? Sign In'
                                : "Don't have an account? Sign Up"
                            }
                        </button>
                    </div>
                </div>

                <div
                    style={{
                        marginTop: '16px',
                        padding: '12px 16px',
                        background: 'rgba(245, 158, 11, 0.05)',
                        borderRadius: '12px',
                        border: '1px solid rgba(245, 158, 11, 0.08)',
                    }}
                >
                    <p
                        style={{
                            fontSize: '12px',
                            color: 'rgba(245,240,232,0.3)',
                            textAlign: 'center',
                            lineHeight: '1.6',
                        }}
                    >
                        🏛️ This platform is exclusively for <strong style={{ color: 'rgba(245,240,232,0.5)' }}>IIT Delhi students</strong>.
                    </p>
                </div>
            </div>
        </div>
    )
}
