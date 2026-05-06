import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { useAuthState } from 'react-firebase-hooks/auth';
import { LogOut, BookOpen, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const [user] = useAuthState(auth);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = () => signOut(auth);

  return (
    <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl px-4 py-3 sticky top-0 z-50" id="navbar">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-indigo-400" id="nav-logo">
          <BookOpen size={28} />
          <span>CloudNotes</span>
        </Link>

        <div className="flex items-center gap-4" id="nav-actions">
          {user ? (
            <div className="flex items-center gap-4" id="nav-user-info">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-100 leading-none">{user.displayName || 'User'}</p>
                <p className="text-xs text-slate-400 leading-none mt-1">{user.email}</p>
              </div>
              <img
                src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`}
                alt="Profile"
                className="h-10 w-10 rounded-full border border-slate-700 shadow-sm"
                id="user-avatar"
              />
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-all"
                id="btn-logout"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogin}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20"
              id="btn-login-nav"
            >
              <LogIn size={18} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
