# 📚 IITD BookShare

A peer-to-peer book sharing platform built exclusively for IIT Delhi students. List books you own, discover books your peers have, and borrow — all for free.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| Database + Auth + Realtime | Supabase |
| Styling | Tailwind CSS v4 |
| Notifications | react-hot-toast |
| Book Covers | Open Library Covers API |

## Features

- **Magic Link Auth** — Passwordless email login via Supabase
- **Onboarding** — Name, entry number, department, hostel
- **Book Listing** — ISBN-based auto cover fetch, condition grading
- **Browse & Filter** — Search by title/author, filter by subject/condition/availability
- **Borrow Workflow** — Request → Accept/Decline → Return
- **Wishlist** — Post books you're looking for; get matched when they appear
- **Realtime Chat** — In-app messaging for active borrows
- **User Profiles** — Public profile with available books
- **Admin Panel** — Manage users and books (email-gated)

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd Pustak
npm install
```

### 2. Configure Environment

Copy the example env file and fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_ADMIN_EMAIL=admin@iitd.ac.in
```

### 3. Set Up Database

Run the SQL in `supabase/schema.sql` in your Supabase SQL editor. This creates all tables, indexes, RLS policies, and enables realtime.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── page.tsx           # Landing page
│   ├── auth/              # Login (magic link)
│   ├── onboarding/        # Profile completion
│   ├── dashboard/         # User home
│   ├── books/             # Browse, new, [id]
│   ├── my-books/          # Manage listed books
│   ├── my-borrows/        # Borrowing activity
│   ├── wishlist/          # Personal + community
│   ├── messages/[borrowId]/ # Realtime chat
│   ├── profile/           # Edit profile
│   ├── users/[id]/        # Public profile
│   └── admin/             # Admin panel
├── components/
│   ├── Navbar.tsx
│   ├── BookCard.tsx
│   └── LoadingSkeleton.tsx
├── lib/
│   ├── supabase.ts        # Client helpers
│   └── utils.ts           # Formatting, constants
└── middleware.ts           # Route protection
```

## Deployment

Deploy to [Vercel](https://vercel.com):

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

## License

MIT
