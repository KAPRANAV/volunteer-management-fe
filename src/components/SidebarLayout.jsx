import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Calendar,
    User,
    LogOut,
    Menu,
    X,
    Award,
    CheckSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SidebarLayout = ({ children, role = 'volunteer' }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);

    const volunteerLinks = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'My Events', path: '/my-events', icon: Calendar },
        { name: 'Certifications', path: '/certifications', icon: Award },
        { name: 'Profile', path: '/profile', icon: User },
    ];

    const adminLinks = [
        { name: 'Overview', path: '/admin', icon: LayoutDashboard },
        { name: 'Manage Events', path: '/admin/events', icon: Calendar },
        { name: 'Applications', path: '/admin/applications', icon: Award },
        { name: 'Attendance', path: '/admin/attendance', icon: CheckSquare },
    ];

    const links = role === 'admin' ? adminLinks : volunteerLinks;

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOpen(false)}
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-gray-200 flex flex-col transition-transform lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-brand-600">
                        <Award className="h-8 w-8" />
                        <span className="text-xl font-bold tracking-tight">Volunteer Management</span>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden text-gray-500">
                        <X size={24} />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {links.map((link) => {
                        const isActive = location.pathname === link.path;
                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                onClick={() => setIsOpen(false)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                                    ? 'bg-brand-50 text-brand-700 font-medium'
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                            >
                                <link.icon
                                    size={20}
                                    className={isActive ? 'text-brand-600' : 'text-gray-400 group-hover:text-gray-600'}
                                />
                                {link.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-100">
                    <div className="flex items-center gap-3 px-4 py-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-2 text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg transition text-sm font-medium"
                    >
                        <LogOut size={18} />
                        Sign Out
                    </button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 min-w-0">
                <header className="lg:hidden bg-white border-b border-gray-100 p-4 flex items-center gap-4 sticky top-0 z-30">
                    <button onClick={() => setIsOpen(true)} className="text-gray-600">
                        <Menu size={24} />
                    </button>
                    <span className="font-semibold text-gray-900">Dashboard</span>
                </header>

                <div className="p-4 lg:p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default SidebarLayout;
