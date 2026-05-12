'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    } catch (err) {
      console.error('Error fetching user:', err);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/login');
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const isActive = (path) => {
    return pathname === path;
  };

  // Don't render anything until mounted to avoid hydration mismatch
  if (!mounted) {
    return (
      <nav className="navbar">
        <div className="nav-container">
          <Link href="/" className="logo">
            💸 <span>SplitWise</span> Clone
          </Link>
          <div className="nav-links">
            <div style={{ width: '100px', height: '20px' }}></div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link href="/" className="logo" onClick={closeMenu}>
          💸 <span>SplitWise</span> Clone
        </Link>
        
        <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          ☰
        </button>
        
        <div className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
          {user ? (
            <>
              <Link 
                href="/dashboard" 
                className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`} 
                onClick={closeMenu}
              >
                Dashboard
              </Link>
              <Link 
                href="/groups" 
                className={`nav-link ${isActive('/groups') ? 'active' : ''}`} 
                onClick={closeMenu}
              >
                My Groups
              </Link>
              <div className="nav-divider"></div>
              <span className="user-name">👋 {user.name}</span>
              <button onClick={handleLogout} className="nav-link logout-btn">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link" onClick={closeMenu}>Login</Link>
              <Link href="/register" className="nav-link" onClick={closeMenu}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}