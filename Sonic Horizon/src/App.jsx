import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import EventDetails from './pages/EventDetails';
import AdminDashboard from './pages/AdminDashboard';
import FanDashboard from './pages/FanDashboard';
import AiDiscovery from './pages/AiDiscovery';

// Layout with Navbar
const Layout = ({ children }) => {
  const { currentUser, logout } = useAuth();
  
  return (
    <div className="min-h-screen flex flex-col bg-obsidian-dark text-text-crisp">
      <nav className="sticky top-0 z-50 bg-obsidian-dark/80 backdrop-blur-xl border-b border-white/10 w-full">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center w-full">
          <a href="/" className="text-2xl font-black tracking-tighter flex items-center gap-2">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400">🎵 Sonic Horizon</span>
          </a>
          <div className="flex items-center gap-8">
            <a href="/" className="text-sm text-zinc-400 hover:text-white transition-colors font-medium">Events</a>
            <a href="/discover" className="text-sm text-zinc-400 hover:text-violet-400 transition-colors font-medium flex items-center gap-1.5">
              <span>✦</span> AI Discover
            </a>
            <div className="w-px h-6 bg-white/10 mx-2"></div>
            {currentUser ? (
              <>
                <a href="/dashboard" className="text-sm text-zinc-400 hover:text-cyan-400 transition-colors font-medium">Dashboard</a>
                <button onClick={logout} className="text-sm text-zinc-400 hover:text-white transition-colors font-medium">Logout</button>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <a href="/login" className="text-sm text-zinc-300 hover:text-white transition-colors font-medium">Sign in</a>
                <a href="/register" className="bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white px-5 py-2 rounded-full text-sm font-bold transition-all shadow-[0_0_15px_rgba(139,92,246,0.5)] hover:shadow-[0_0_25px_rgba(236,72,153,0.6)]">Sign Up Free</a>
              </div>
            )}
          </div>
        </div>
      </nav>
      <main className="flex-1 w-full mx-auto flex flex-col">
        {children}
      </main>
      
      <footer className="border-t border-white/10 py-14 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-900/20 via-transparent to-cyan-900/20 pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
          <div className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400">🎵 Sonic Horizon</div>
          <div className="flex gap-8 text-sm text-zinc-500">
            <span className="hover:text-white cursor-pointer transition-colors">Privacy</span>
            <span className="hover:text-white cursor-pointer transition-colors">Terms</span>
            <span className="hover:text-white cursor-pointer transition-colors">Contact</span>
          </div>
          <div className="text-sm text-zinc-600">© 2026 Sonic Horizon Technologies Inc.</div>
        </div>
      </footer>
    </div>
  );
};

// Protected Dashboard Router
const DashboardRouter = () => {
  const { currentUser, userRole } = useAuth();
  
  if (!currentUser) return <Navigate to="/login" />;
  if (!userRole) return <div>Loading role...</div>; // Still loading role
  
  return userRole === 'admin' ? <AdminDashboard /> : <FanDashboard />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/events" element={<Home />} />
            <Route path="/discover" element={<AiDiscovery />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/events/:id" element={<EventDetails />} />
            <Route path="/dashboard" element={<DashboardRouter />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;
