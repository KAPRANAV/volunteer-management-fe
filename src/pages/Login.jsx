import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, ShieldCheck, Mail, Lock, ArrowRight } from 'lucide-react';
import AnimatedBackground from '../components/AnimatedBackground';

const Login = () => {
    const { login, loginWithEmail, register } = useAuth();
    const navigate = useNavigate();
    const [role, setRole] = useState('volunteer'); // 'volunteer' or 'admin'
    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const data = await login(credentialResponse.credential);

            if (role === 'volunteer') {
                // Anyone can be a volunteer
                navigate('/dashboard');
            } else {
                // Only admins can access admin dashboard
                if (data.role === 'admin') {
                    navigate('/admin');
                } else {
                    setError('Access Denied: You do not have admin privileges.');
                }
            }
        } catch (error) {
            console.error('Login failed', error);
            setError('Google Login Failed');
        }
    };

    const handleEmailLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            let data;
            if (isRegister) {
                data = await register(name, email, password);
            } else {
                data = await loginWithEmail(email, password);
            }

            if (role === 'volunteer') {
                navigate('/dashboard');
            } else {
                if (data.role === 'admin') {
                    navigate('/admin');
                } else {
                    setError('Access Denied: You do not have admin privileges.');
                }
            }
        } catch (err) {
            setError(isRegister ? 'Registration Failed' : 'Invalid Email or Password');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 relative overflow-hidden font-sans">
            <AnimatedBackground />

            <div className="glass-card p-10 rounded-[2.5rem] w-full max-w-md relative z-10 border border-white/60">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">Welcome Back</h1>
                    <p className="text-gray-500 font-medium">Access your portal to continue</p>
                </div>

                {/* Role Toggles */}
                <div className="flex bg-gray-100/80 p-1.5 rounded-2xl mb-8 relative">
                    <div className="w-full flex relative z-10">
                        <button
                            onClick={() => { setRole('volunteer'); setError(''); }}
                            className={`flex-1 flex items-center justify-center py-2.5 rounded-xl text-sm font-semibold transition-colors duration-200 ${role === 'volunteer' ? 'text-brand-700' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <User size={18} className="mr-2" />
                            Volunteer
                        </button>
                        <button
                            onClick={() => { setRole('admin'); setError(''); }}
                            className={`flex-1 flex items-center justify-center py-2.5 rounded-xl text-sm font-semibold transition-colors duration-200 ${role === 'admin' ? 'text-secondary-700' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <ShieldCheck size={18} className="mr-2" />
                            Admin
                        </button>
                    </div>

                    {/* Animated Tab Background */}
                    <motion.div
                        className="absolute top-1.5 bottom-1.5 bg-white rounded-xl shadow-sm border border-gray-100/50"
                        initial={false}
                        animate={{
                            left: role === 'volunteer' ? '6px' : '50%',
                            width: 'calc(50% - 6px)',
                            x: role === 'volunteer' ? '0%' : '0px' // adjusted for padding
                        }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                </div>

                {/* Login Area */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={role}
                        initial={{ opacity: 0, x: role === 'volunteer' ? -20 : 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: role === 'volunteer' ? 20 : -20 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col items-center"
                    >
                        <div className={`p-4 rounded-full mb-6 ring-4 ring-opacity-20 ${role === 'volunteer' ? 'bg-brand-50 ring-brand-200' : 'bg-secondary-50 ring-secondary-200'
                            }`}>
                            {role === 'volunteer' ? (
                                <User size={40} className="text-brand-600" />
                            ) : (
                                <ShieldCheck size={40} className="text-secondary-600" />
                            )}
                        </div>

                        <h2 className="text-xl font-bold text-gray-900 mb-6">
                            {isRegister ? `Register as ${role.charAt(0).toUpperCase() + role.slice(1)}` : `${role.charAt(0).toUpperCase() + role.slice(1)} Login`}
                        </h2>

                        <div className="w-full flex flex-col items-center space-y-6">
                            {/* Google Login Section - Available for BOTH roles */}
                            <div className="w-full flex flex-col items-center">
                                <div className="flex justify-center w-full mb-4">
                                    <GoogleLogin
                                        onSuccess={handleGoogleSuccess}
                                        onError={() => setError('Google Login Failed')}
                                        theme="filled_blue"
                                        shape="pill"
                                        size="large"
                                        width="320"
                                        text="continue_with"
                                    />
                                </div>
                                <p className="text-xs text-center text-gray-400">
                                    {role === 'volunteer'
                                        ? 'Secure access for Volunteers'
                                        : 'Secure access for Admins'}
                                </p>
                            </div>

                            {/* Email Login Form - Available for BOTH roles */}
                            <div className="flex items-center w-full">
                                <div className="flex-grow border-t border-gray-200"></div>
                                <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">Or {isRegister ? 'register' : 'login'} with email</span>
                                <div className="flex-grow border-t border-gray-200"></div>
                            </div>

                            <form onSubmit={handleEmailLogin} className="w-full space-y-4">
                                <div className="space-y-4">
                                    {isRegister && (
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                            <input
                                                type="text"
                                                placeholder="Full Name"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                className={`w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 transition-all font-medium text-gray-700 ${role === 'volunteer' ? 'focus:ring-brand-500/20 focus:border-brand-500' : 'focus:ring-secondary-500/20 focus:border-secondary-500'}`}
                                                required
                                            />
                                        </div>
                                    )}
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="email"
                                            placeholder={role === 'volunteer' ? "Volunteer Email" : "Admin Email"}
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className={`w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 transition-all font-medium text-gray-700 ${role === 'volunteer' ? 'focus:ring-brand-500/20 focus:border-brand-500' : 'focus:ring-secondary-500/20 focus:border-secondary-500'}`}
                                            required
                                        />
                                    </div>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            type="password"
                                            placeholder="Password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className={`w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 transition-all font-medium text-gray-700 ${role === 'volunteer' ? 'focus:ring-brand-500/20 focus:border-brand-500' : 'focus:ring-secondary-500/20 focus:border-secondary-500'}`}
                                            required
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className={`w-full py-3 rounded-xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center group ${role === 'volunteer'
                                        ? 'bg-brand-600 text-white shadow-brand-200 hover:bg-brand-700'
                                        : 'bg-secondary-600 text-white shadow-secondary-200 hover:bg-secondary-700'
                                        }`}
                                >
                                    {isRegister ? 'Create Account' : `Login as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
                                    <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </form>

                            <p className="text-gray-500 text-sm">
                                {isRegister ? 'Already have an account?' : "Don't have an account?"}
                                <button
                                    onClick={() => setIsRegister(!isRegister)}
                                    className={`ml-1 font-bold hover:underline transition-colors ${role === 'volunteer' ? 'text-brand-600' : 'text-secondary-600'}`}
                                    type="button"
                                >
                                    {isRegister ? 'Login' : 'Register Now'}
                                </button>
                            </p>
                        </div>

                        {error && <p className="text-red-500 text-sm text-center font-medium bg-red-50 p-2 rounded-lg mt-4">{error}</p>}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Login;
