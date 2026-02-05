import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, LayoutDashboard, MessageSquare } from 'lucide-react';

const Navbar = () => {
 const { user, logout } = useAuth();
 const navigate = useNavigate();

 const handleLogout = () => {
  logout();
  navigate('/login');
 };

 return (
  <nav className="bg-white shadow-sm border-b border-gray-200">
   <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="flex justify-between h-16">
     <div className="flex">
      <Link to="/" className="flex-shrink-0 flex items-center">
       <span className="text-xl font-bold text-blue-600">IdeaWaves</span>
      </Link>
     </div>
     <div className="flex items-center space-x-6">
      {user ? (
       <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
         <p className="text-sm font-bold text-gray-900 leading-none">{user.name}</p>
         <p className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider mt-1">Student</p>
        </div>

        <div className="h-10 w-px bg-gray-200"></div>

        <button
         onClick={handleLogout}
         className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors font-semibold text-sm"
        >
         <LogOut size={18} />
         <span>Logout</span>
        </button>
       </div>
      ) : (
       <>
        <Link to="/login" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">Login</Link>
        <Link to="/register" className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-md text-sm font-medium ml-2">Register</Link>
       </>
      )}
     </div>
    </div>
   </div>
  </nav>
 );
};

export default Navbar;
