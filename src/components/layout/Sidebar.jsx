import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
 Home,
 Layers,
 Share2,
 Clock,
 CheckCircle,
 Award,
 Info,
 LogOut,
 Sparkles,
 Zap,
 ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
 const { user, logout } = useAuth();
 const navigate = useNavigate();

 const handleLogout = () => {
  logout();
  navigate('/login');
 };

 const navItems = [
  { icon: <Home size={20} />, label: 'Home', path: '/dashboard' },
  { icon: <Layers size={20} />, label: 'My Ideas', path: '/dashboard?tab=my-ideas' },
  { icon: <Share2 size={20} />, label: 'Requested Icons', path: '/dashboard?tab=requested' },
  { icon: <Clock size={20} />, label: 'In Progress', path: '/dashboard?tab=progress' },
  { icon: <CheckCircle size={20} />, label: 'Completed', path: '/dashboard?tab=completed' },
  { icon: <Award size={20} />, label: 'Leaderboard', path: '/leaderboard' },
  { icon: <Info size={20} />, label: 'About', path: '/about' },
 ];

 return (
  <div className="w-72 bg-white min-h-screen border-r border-surface-200/50 flex flex-col fixed left-0 top-0 z-[60] shadow-sm">
   {/* Brand Header */}
   <div className="p-8 flex items-center gap-3">
    <div className="w-10 h-10 premium-gradient rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-500/30">
     <Sparkles className="w-6 h-6 fill-current" />
    </div>
    <span className="text-2xl font-black text-surface-900 tracking-tighter uppercase italic">
     Idea<span className="text-brand-600">Waves</span>
    </span>
   </div>

   {/* Navigation Space */}
   <nav className="flex-1 px-4 space-y-1.5 mt-4">
    <div className="px-4 mb-4">
     <p className="text-[10px] font-black text-surface-400 uppercase tracking-[0.2em]">Platform Hub</p>
    </div>
    {navItems.map((item) => (
     <NavLink
      key={item.label}
      to={item.path}
      className={({ isActive }) =>
       `flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 font-bold text-sm group ${isActive
        ? 'bg-brand-50 text-brand-600 shadow-sm'
        : 'text-surface-500 hover:bg-surface-50 hover:text-surface-900 outline-none'
       }`
      }
     >
      <div className="flex items-center gap-3">
       <span className="transition-transform duration-300 group-hover:scale-110">{item.icon}</span>
       {item.label}
      </div>
      <ChevronRight size={14} className={`opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 font-black`} />
     </NavLink>
    ))}
   </nav>

   {/* Gamification / Level Card */}
   <div className="px-6 mb-6">
    <div className="p-5 rounded-3xl bg-surface-900 text-white relative overflow-hidden group">
     <div className="absolute top-0 right-0 p-3 opacity-20"><Zap size={24} /></div>
     <p className="text-[10px] font-black opacity-50 uppercase tracking-widest mb-1">Current Tier</p>
     <p className="text-lg font-black italic tracking-tight">Pro Builder</p>
     <div className="mt-4 h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
      <div className="h-full bg-brand-400 w-3/4 shadow-[0_0_10px_rgba(129,140,248,0.5)]"></div>
     </div>
    </div>
   </div>

   {/* User Session */}
   <div className="p-6 border-t border-surface-100 bg-surface-50/30">
    <div
     onClick={() => navigate('/profile')}
     className="flex items-center gap-3 p-3 rounded-2xl hover:bg-white hover:shadow-premium cursor-pointer group transition-all duration-500 border border-transparent hover:border-surface-200/50"
    >
     <div className="relative">
      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-600 to-indigo-800 flex items-center justify-center text-white font-black overflow-hidden shadow-lg group-hover:scale-105 transition-transform">
       {user?.name?.[0] || 'U'}
      </div>
      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full shadow-sm animate-pulse"></div>
     </div>

     <div className="flex-1 min-w-0">
      <p className="text-sm font-black text-surface-900 truncate tracking-tight">{user?.name || 'User'}</p>
      <p className="text-[10px] font-bold text-brand-600 uppercase tracking-widest group-hover:text-brand-700">Account Settings</p>
     </div>

     <button
      onClick={(e) => {
       e.stopPropagation();
       handleLogout();
      }}
      className="text-surface-300 hover:text-red-500 transition-all p-2 hover:bg-red-50 rounded-xl active:scale-95"
      title="Logout"
     >
      <LogOut size={18} />
     </button>
    </div>
   </div>
  </div>
 );
};

export default Sidebar;
