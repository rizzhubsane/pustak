-- IITD BookShare Database Schema
-- Run this in Supabase SQL Editor

-- ============================================
-- TABLE: users
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  entry_number text NOT NULL,
  contact_number text NOT NULL,
  department text,
  hostel text,
  created_at timestamptz DEFAULT now()
);

-- ============================================
-- TABLE: books
-- ============================================
CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  author text NOT NULL,
  isbn text,
  subject text,
  edition text,
  condition text CHECK (condition IN ('new', 'good', 'fair', 'worn')),
  description text,
  status text DEFAULT 'available' CHECK (status IN ('available', 'lent')),
  cover_url text,
  created_at timestamptz DEFAULT now()
);

-- ============================================
-- TABLE: borrows
-- ============================================
CREATE TABLE IF NOT EXISTS borrows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid REFERENCES books(id) ON DELETE CASCADE,
  borrower_id uuid REFERENCES users(id) ON DELETE CASCADE,
  owner_id uuid REFERENCES users(id) ON DELETE CASCADE,
  status text DEFAULT 'requested' CHECK (status IN ('requested', 'active', 'returned', 'declined')),
  requested_at timestamptz DEFAULT now(),
  due_date date,
  returned_at timestamptz,
  notes text
);

-- ============================================
-- TABLE: wishlists
-- ============================================
CREATE TABLE IF NOT EXISTS wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  author text,
  subject text,
  notes text,
  is_fulfilled boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- ============================================
-- TABLE: messages
-- ============================================
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  borrow_id uuid REFERENCES borrows(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES users(id) ON DELETE CASCADE,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_books_owner ON books(owner_id);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);
CREATE INDEX IF NOT EXISTS idx_books_subject ON books(subject);
CREATE INDEX IF NOT EXISTS idx_borrows_borrower ON borrows(borrower_id);
CREATE INDEX IF NOT EXISTS idx_borrows_owner ON borrows(owner_id);
CREATE INDEX IF NOT EXISTS idx_borrows_book ON borrows(book_id);
CREATE INDEX IF NOT EXISTS idx_borrows_status ON borrows(status);
CREATE INDEX IF NOT EXISTS idx_wishlists_user ON wishlists(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_borrow ON messages(borrow_id);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE borrows ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- USERS: Users can read all users, update only themselves
CREATE POLICY "Users can read all users" ON users FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- BOOKS: Anyone authenticated can read all books, owners can CUD their own
CREATE POLICY "Books are publicly readable" ON books FOR SELECT USING (true);
CREATE POLICY "Users can insert their own books" ON books FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Users can update their own books" ON books FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Users can delete their own books" ON books FOR DELETE USING (auth.uid() = owner_id);

-- BORROWS: Parties can read their borrows, borrowers can insert
CREATE POLICY "Users can read their borrows" ON borrows FOR SELECT
  USING (auth.uid() = borrower_id OR auth.uid() = owner_id);
CREATE POLICY "Users can create borrow requests" ON borrows FOR INSERT
  WITH CHECK (auth.uid() = borrower_id);
CREATE POLICY "Owners can update borrows on their books" ON borrows FOR UPDATE
  USING (auth.uid() = owner_id OR auth.uid() = borrower_id);

-- WISHLISTS: Anyone authenticated can read all wishlists, users can CUD their own
CREATE POLICY "Wishlists are publicly readable" ON wishlists FOR SELECT USING (true);
CREATE POLICY "Users can insert their own wishlists" ON wishlists FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own wishlists" ON wishlists FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own wishlists" ON wishlists FOR DELETE
  USING (auth.uid() = user_id);

-- MESSAGES: Only borrow parties can read/write messages
CREATE POLICY "Borrow parties can read messages" ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM borrows
      WHERE borrows.id = messages.borrow_id
      AND (borrows.borrower_id = auth.uid() OR borrows.owner_id = auth.uid())
    )
  );
CREATE POLICY "Borrow parties can send messages" ON messages FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM borrows
      WHERE borrows.id = messages.borrow_id
      AND (borrows.borrower_id = auth.uid() OR borrows.owner_id = auth.uid())
    )
  );

-- ============================================
-- Enable Realtime for messages table
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
