'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, useRef } from 'react'
import { getSupabaseBrowser } from '@/lib/supabase'

export default function Navbar() {
    const pathname = usePathname()
    const router = useRouter()
    const [user, setUser] = useState<{ email?: string; name?: string } | null>(null)
    const [menuOpen, setMenuOpen] = useState(false)
    const [dropdownOpen, setDropdownOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)
    const supabase = getSupabaseBrowser()
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        async function getUser() {
            const { data: { user: authUser } } = await supabase.auth.getUser()
            if (authUser) {
                const { data } = await supabase
                    .from('users')
                    .select('name')
                    .eq('id', authUser.id)
                    .single()
                setUser({ email: authUser.email, name: data?.name })
            }
        }
        getUser()
    }, [supabase])

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setDropdownOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push('/')
        router.refresh()
    }

    const navLinks = [
        { href: '/books', label: 'Browse', icon: '📚' },
        { href: '/wishlist', label: 'Wishlist', icon: '⭐' },
        { href: '/my-books', label: 'My Books', icon: '📖' },
        { href: '/my-borrows', label: 'Borrows', icon: '🔄' },
    ]

    const isActive = (href: string) => pathname === href

    return (
        <nav
            style={{
                position: 'sticky',
                top: 0,
                zIndex: 50,
                background: scrolled ? 'rgba(10, 22, 40, 0.92)' : 'rgba(10, 22, 40, 0.75)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                borderBottom: scrolled ? '1px solid rgba(27, 45, 74, 0.5)' : '1px solid transparent',
                boxShadow: scrolled ? '0 4px 20px rgba(0,0,0,0.15)' : 'none',
                transition: 'all 0.3s ease',
            }}
        >
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>
                    {/* Logo */}
                    <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
                        <span style={{ fontSize: '24px' }}>📕</span>
                        <span
                            style={{
                                fontFamily: "'Syne', sans-serif",
                                fontWeight: 700,
                                fontSize: '18px',
                                background: 'linear-gradient(135deg, #FCD34D, #F59E0B, #D97706)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}
                        >
                            IITD BookShare
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                style={{
                                    padding: '8px 14px',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    color: isActive(link.href) ? '#F59E0B' : 'rgba(245,240,232,0.6)',
                                    background: isActive(link.href) ? 'rgba(245,158,11,0.1)' : 'transparent',
                                    textDecoration: 'none',
                                    transition: 'all 0.2s',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                <span style={{ marginRight: '6px' }}>{link.icon}</span>
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Profile Dropdown */}
                    <div style={{ position: 'relative' }} ref={dropdownRef}>
                        <button
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '6px 12px',
                                borderRadius: '12px',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                        >
                            <div
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #F59E0B, #D97706)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#0A1628',
                                    fontFamily: "'Syne', sans-serif",
                                    fontWeight: 700,
                                    fontSize: '14px',
                                    boxShadow: '0 2px 8px rgba(245,158,11,0.25)',
                                }}
                            >
                                {user?.name?.[0]?.toUpperCase() || '?'}
                            </div>
                            <span style={{ fontSize: '14px', color: 'rgba(245,240,232,0.7)', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {user?.name || 'Account'}
                            </span>
                            <svg style={{ width: '14px', height: '14px', color: 'rgba(245,240,232,0.4)', transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        {dropdownOpen && (
                            <div
                                style={{
                                    position: 'absolute',
                                    right: 0,
                                    top: '100%',
                                    marginTop: '8px',
                                    width: '210px',
                                    background: 'rgba(19, 32, 57, 0.95)',
                                    backdropFilter: 'blur(20px)',
                                    WebkitBackdropFilter: 'blur(20px)',
                                    border: '1px solid rgba(27, 45, 74, 0.6)',
                                    borderRadius: '12px',
                                    boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
                                    overflow: 'hidden',
                                    zIndex: 60,
                                }}
                            >
                                <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(27, 45, 74, 0.5)' }}>
                                    <p style={{ fontSize: '12px', color: 'rgba(245,240,232,0.3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</p>
                                </div>
                                <Link
                                    href="/dashboard"
                                    onClick={() => setDropdownOpen(false)}
                                    style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '14px', color: 'rgba(245,240,232,0.7)', textDecoration: 'none', transition: 'background 0.15s' }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
                                >
                                    <span>🏠</span> Dashboard
                                </Link>
                                <Link
                                    href="/profile"
                                    onClick={() => setDropdownOpen(false)}
                                    style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '14px', color: 'rgba(245,240,232,0.7)', textDecoration: 'none', transition: 'background 0.15s' }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
                                >
                                    <span>👤</span> My Profile
                                </Link>
                                <div style={{ borderTop: '1px solid rgba(27, 45, 74, 0.5)', margin: '4px 0' }} />
                                <button
                                    onClick={handleSignOut}
                                    style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', textAlign: 'left', padding: '10px 16px', fontSize: '14px', color: 'rgba(248,113,113,0.8)', background: 'none', border: 'none', cursor: 'pointer', transition: 'background 0.15s' }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.05)' }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
                                >
                                    <span>🚪</span> Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}
