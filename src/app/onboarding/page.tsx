'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseBrowser } from '@/lib/supabase'
import { DEPARTMENTS } from '@/lib/utils'
import toast from 'react-hot-toast'

const inputStyle: React.CSSProperties = {
    width: '100%', padding: '14px 16px', background: 'rgba(10,22,40,0.8)',
    border: '1px solid rgba(27,45,74,0.8)', borderRadius: '12px', color: '#F5F0E8',
    fontSize: '14px', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
}

const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '13px', fontWeight: 500,
    color: 'rgba(245,240,232,0.6)', marginBottom: '8px',
}

export default function OnboardingPage() {
    const router = useRouter()
    const supabase = getSupabaseBrowser()
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState({ name: '', entry_number: '', contact_number: '', department: '', hostel: '' })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { toast.error('Not authenticated. Please sign in again.'); router.push('/auth'); return }
        const { error } = await supabase.from('users').insert({
            id: user.id, email: user.email!, name: form.name.trim(),
            entry_number: form.entry_number.trim(), contact_number: form.contact_number.trim(),
            department: form.department || null, hostel: form.hostel.trim() || null,
        })
        if (error) toast.error(error.message)
        else { toast.success('Profile created! Welcome to IITD BookShare 🎉'); router.push('/dashboard') }
        setLoading(false)
    }

    const focus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.target.style.borderColor = '#F59E0B' }
    const blur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.target.style.borderColor = 'rgba(27,45,74,0.8)' }

    const filledCount = [form.name, form.entry_number, form.contact_number].filter(v => v.trim()).length

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '24px', position: 'relative',
            background: 'linear-gradient(135deg, #0A1628, #132039, #0A1628)',
        }}>
            {/* Glow */}
            <div style={{
                position: 'absolute', top: '25%', left: '50%', transform: 'translateX(-50%)',
                width: '600px', height: '600px', background: 'rgba(245,158,11,0.05)',
                borderRadius: '50%', filter: 'blur(120px)', pointerEvents: 'none',
            }} />

            <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: '480px' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '36px' }}>
                    <span style={{ fontSize: '48px', marginBottom: '16px', display: 'block' }}>👋</span>
                    <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: '28px', color: '#F5F0E8', marginBottom: '8px' }}>Complete Your Profile</h1>
                    <p style={{ color: 'rgba(245,240,232,0.4)', fontSize: '14px' }}>Tell us a bit about yourself so other students can reach you</p>
                </div>

                <form onSubmit={handleSubmit} style={{
                    background: 'rgba(19,32,57,0.6)', border: '1px solid rgba(27,45,74,0.7)',
                    borderRadius: '20px', padding: '32px', boxShadow: '0 16px 40px rgba(0,0,0,0.2)',
                }}>
                    {/* Progress */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
                        {[0, 1, 2].map(i => (
                            <div key={i} style={{
                                height: '4px', flex: 1, borderRadius: '4px', transition: 'all 0.5s',
                                background: i < filledCount ? '#F59E0B' : 'rgba(27,45,74,0.8)',
                            }} />
                        ))}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                        <div>
                            <label style={labelStyle}>Full Name <span style={{ color: '#F59E0B' }}>*</span></label>
                            <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                                placeholder="e.g. Rishabh Sain" style={inputStyle} onFocus={focus} onBlur={blur} />
                        </div>
                        <div>
                            <label style={labelStyle}>Entry Number <span style={{ color: '#F59E0B' }}>*</span></label>
                            <input type="text" required value={form.entry_number} onChange={e => setForm({ ...form, entry_number: e.target.value })}
                                placeholder="e.g. 2021CS10498" style={inputStyle} onFocus={focus} onBlur={blur} />
                        </div>
                        <div>
                            <label style={labelStyle}>Contact Number <span style={{ color: '#F59E0B' }}>*</span></label>
                            <input type="tel" required value={form.contact_number} onChange={e => setForm({ ...form, contact_number: e.target.value })}
                                placeholder="e.g. 9876543210" style={inputStyle} onFocus={focus} onBlur={blur} />
                        </div>
                        <div>
                            <label style={labelStyle}>Department</label>
                            <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}
                                style={{ ...inputStyle, cursor: 'pointer' }} onFocus={focus as React.FocusEventHandler<HTMLSelectElement>} onBlur={blur as React.FocusEventHandler<HTMLSelectElement>}>
                                <option value="">Select department...</option>
                                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>Hostel <span style={{ color: 'rgba(245,240,232,0.2)' }}>(optional)</span></label>
                            <input type="text" value={form.hostel} onChange={e => setForm({ ...form, hostel: e.target.value })}
                                placeholder="e.g. Jwalamukhi" style={inputStyle} onFocus={focus} onBlur={blur} />
                        </div>
                    </div>

                    <button type="submit" disabled={loading} style={{
                        width: '100%', padding: '16px', background: '#F59E0B', color: '#0A1628',
                        fontWeight: 700, fontSize: '15px', borderRadius: '14px', border: 'none',
                        cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1,
                        marginTop: '24px', transition: 'all 0.2s',
                        boxShadow: '0 4px 16px rgba(245,158,11,0.25)',
                    }}
                        onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#D97706' }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#F59E0B' }}>
                        {loading ? 'Setting up your profile...' : 'Complete Setup →'}
                    </button>
                </form>
            </div>
        </div>
    )
}
