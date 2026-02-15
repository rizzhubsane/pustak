'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getSupabaseBrowser } from '@/lib/supabase'

export default function LandingPage() {
  const [stats, setStats] = useState({ books: 0, borrows: 0, members: 0 })

  useEffect(() => {
    async function fetchStats() {
      try {
        const supabase = getSupabaseBrowser()
        const [booksRes, borrowsRes, membersRes] = await Promise.all([
          supabase.from('books').select('id', { count: 'exact', head: true }),
          supabase.from('borrows').select('id', { count: 'exact', head: true }).eq('status', 'returned'),
          supabase.from('users').select('id', { count: 'exact', head: true }),
        ])
        setStats({
          books: booksRes.count || 0,
          borrows: borrowsRes.count || 0,
          members: membersRes.count || 0,
        })
      } catch {
        // Stats will show 0 if Supabase not configured
      }
    }
    fetchStats()
  }, [])

  const steps = [
    { step: '01', icon: '📝', title: 'List Your Books', desc: 'Add books you own and are willing to lend. Just enter the title, author, and optionally an ISBN for auto cover.' },
    { step: '02', icon: '🔍', title: 'Find What You Need', desc: 'Browse the catalog, search by title, author, or subject. Filter by condition and availability.' },
    { step: '03', icon: '🤝', title: 'Borrow & Connect', desc: 'Request books from fellow students, chat with the owner, and arrange the handover. It\'s all free!' },
  ]

  const statItems = [
    { value: stats.books, label: 'Books Listed', icon: '📚' },
    { value: stats.borrows, label: 'Borrows Completed', icon: '🤝' },
    { value: stats.members, label: 'Student Members', icon: '🎓' },
  ]

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #0A1628 0%, #132039 40%, #0A1628 100%)',
        color: '#F5F0E8',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* ── Navbar ── */}
      <nav
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '24px' }}>📕</span>
          <span
            style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 700,
              fontSize: '20px',
              background: 'linear-gradient(135deg, #FCD34D, #F59E0B)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            IITD BookShare
          </span>
        </div>
        <Link
          href="/auth"
          style={{
            padding: '10px 20px',
            background: '#F59E0B',
            color: '#0A1628',
            fontWeight: 700,
            fontSize: '14px',
            borderRadius: '10px',
            textDecoration: 'none',
            transition: 'background 0.2s',
          }}
        >
          Join / Sign In
        </Link>
      </nav>

      {/* ── Hero ── */}
      <section
        style={{
          maxWidth: '800px',
          margin: '0 auto',
          padding: '80px 24px 60px',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10,
        }}
      >
        {/* Ambient glow behind hero */}
        <div
          style={{
            position: 'absolute',
            top: '0',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '500px',
            height: '400px',
            background: 'radial-gradient(ellipse, rgba(245,158,11,0.07) 0%, transparent 70%)',
            pointerEvents: 'none',
            zIndex: -1,
          }}
        />

        <div
          style={{
            display: 'inline-block',
            padding: '6px 16px',
            background: 'rgba(245,158,11,0.1)',
            border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#F59E0B',
            marginBottom: '28px',
            letterSpacing: '0.5px',
          }}
        >
          ✦ For IIT Delhi Students Only ✦
        </div>

        <h1
          style={{
            fontFamily: "'Syne', sans-serif",
            fontWeight: 800,
            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
            lineHeight: 1.1,
            marginBottom: '24px',
            letterSpacing: '-0.02em',
          }}
        >
          Share Books.<br />
          <span
            style={{
              background: 'linear-gradient(135deg, #FCD34D, #F59E0B, #D97706)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Save Money.
          </span>
          <br />
          Help Each Other.
        </h1>

        <p
          style={{
            color: 'rgba(245,240,232,0.45)',
            fontSize: '16px',
            lineHeight: 1.7,
            maxWidth: '520px',
            margin: '0 auto 36px',
          }}
        >
          A peer-to-peer book sharing platform built exclusively for the IIT Delhi community.
          List your books, find what you need, and connect with fellow students.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <Link
            href="/auth"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 28px',
              background: '#F59E0B',
              color: '#0A1628',
              fontWeight: 700,
              fontSize: '15px',
              borderRadius: '12px',
              textDecoration: 'none',
              transition: 'all 0.2s',
            }}
          >
            Get Started →
          </Link>
          <Link
            href="/books"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 28px',
              border: '1px solid rgba(27,45,74,0.8)',
              color: 'rgba(245,240,232,0.7)',
              fontWeight: 500,
              fontSize: '15px',
              borderRadius: '12px',
              textDecoration: 'none',
              transition: 'all 0.2s',
            }}
          >
            Browse Books 📚
          </Link>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section
        style={{
          maxWidth: '1000px',
          margin: '0 auto',
          padding: '40px 24px 80px',
          position: 'relative',
          zIndex: 10,
        }}
      >
        <h2
          style={{
            fontFamily: "'Syne', sans-serif",
            fontWeight: 700,
            fontSize: '28px',
            textAlign: 'center',
            marginBottom: '8px',
          }}
        >
          How It Works
        </h2>
        <p
          style={{
            color: 'rgba(245,240,232,0.3)',
            fontSize: '14px',
            textAlign: 'center',
            marginBottom: '40px',
          }}
        >
          Three simple steps to start sharing
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px',
          }}
        >
          {steps.map((item) => (
            <div
              key={item.step}
              style={{
                background: 'rgba(19,32,57,0.7)',
                border: '1px solid rgba(27,45,74,0.6)',
                borderRadius: '16px',
                padding: '28px 24px',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '8px',
                  fontSize: '48px',
                  fontFamily: "'Syne', sans-serif",
                  fontWeight: 800,
                  color: 'rgba(27,45,74,0.4)',
                  lineHeight: 1,
                }}
              >
                {item.step}
              </span>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <span style={{ fontSize: '28px', display: 'block', marginBottom: '14px' }}>{item.icon}</span>
                <h3
                  style={{
                    fontFamily: "'Syne', sans-serif",
                    fontWeight: 700,
                    fontSize: '17px',
                    marginBottom: '8px',
                  }}
                >
                  {item.title}
                </h3>
                <p style={{ color: 'rgba(245,240,232,0.35)', fontSize: '13px', lineHeight: 1.6 }}>
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Stats ── */}
      <section
        style={{
          borderTop: '1px solid rgba(27,45,74,0.5)',
          borderBottom: '1px solid rgba(27,45,74,0.5)',
          position: 'relative',
          zIndex: 10,
        }}
      >
        <div
          style={{
            maxWidth: '900px',
            margin: '0 auto',
            padding: '48px 24px',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px',
            textAlign: 'center',
          }}
        >
          {statItems.map((stat) => (
            <div key={stat.label}>
              <div style={{ fontSize: '20px', marginBottom: '8px' }}>{stat.icon}</div>
              <div
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontWeight: 800,
                  fontSize: '36px',
                  color: '#F5F0E8',
                  marginBottom: '4px',
                }}
              >
                {stat.value}+
              </div>
              <div style={{ color: 'rgba(245,240,232,0.3)', fontSize: '13px' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer
        style={{
          maxWidth: '900px',
          margin: '0 auto',
          padding: '48px 24px',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ fontSize: '18px' }}>📕</span>
          <span
            style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 700,
              fontSize: '16px',
              color: 'rgba(245,240,232,0.6)',
            }}
          >
            IITD BookShare
          </span>
        </div>
        <p style={{ color: 'rgba(245,240,232,0.2)', fontSize: '13px', fontStyle: 'italic', marginBottom: '12px' }}>
          Your campus. Your books. Shared.
        </p>
        <p style={{ color: 'rgba(245,240,232,0.12)', fontSize: '11px' }}>
          Built with ❤️ for the IIT Delhi community
        </p>
      </footer>
    </div>
  )
}
