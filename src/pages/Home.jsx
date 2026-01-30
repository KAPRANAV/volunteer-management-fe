import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { Globe, Users, Award, ChevronRight, ArrowRight } from 'lucide-react';
import AnimatedBackground from '../components/AnimatedBackground';

const Home = () => {
    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    // Parallax & 3D Transforms
    const heroY = useTransform(scrollYProgress, [0, 0.2], [0, 100]);
    const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
    const cardRotate = useTransform(scrollYProgress, [0.1, 0.3], [0, 5]);
    const cardScale = useTransform(scrollYProgress, [0.1, 0.3], [0.95, 1]);

    const springConfig = { stiffness: 100, damping: 30, restDelta: 0.001 };
    const scaleX = useSpring(scrollYProgress, springConfig);

    return (
        <div ref={containerRef} className="bg-transparent overflow-x-hidden selection:bg-brand-100 selection:text-brand-900 font-sans">
            <AnimatedBackground />

            {/* Progress Bar */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-500 to-secondary-600 origin-left z-50"
                style={{ scaleX }}
            />

            {/* Navigation */}
            <nav className="fixed top-0 w-full p-6 flex justify-between items-center z-40 bg-white/10 backdrop-blur-md border-b border-white/20">
                <div className="flex items-center gap-2">
                    <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                        <Award className="text-brand-600" size={24} />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                        Volunteer Management
                    </h1>
                </div>
                <div>
                    <Link to="/login" className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-gray-800 hover:shadow-lg transition-all transform hover:-translate-y-0.5 border border-transparent">
                        Sign In
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-screen flex flex-col justify-center items-center px-4 pt-20 overflow-hidden">
                <motion.div
                    style={{ y: heroY, opacity: heroOpacity }}
                    className="text-center max-w-5xl mx-auto z-10"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                    >
                        <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-white/40 backdrop-blur-md border border-white/50 text-brand-700 text-sm font-semibold mb-8 shadow-sm">
                            <Globe size={14} /> Change the World, One Act at a Time
                        </span>

                        <h1 className="text-6xl md:text-8xl font-black leading-tight text-gray-900 tracking-tight mb-8 drop-shadow-sm">
                            Make a <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-secondary-500">Real Impact</span>
                        </h1>

                        <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed font-light">
                            Join our global community of volunteers. Connect with meaningful causes, track your hours, and earn recognition.
                        </p>

                        <div className="flex flex-col md:flex-row gap-5 justify-center items-center">
                            <Link to="/login" className="group bg-gray-900 text-white px-8 py-4 rounded-2xl text-lg font-bold hover:bg-brand-600 transition-all shadow-xl shadow-brand-200/50 flex items-center gap-3">
                                Get Started Now
                                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <button className="text-gray-600 font-semibold px-8 py-4 hover:text-gray-900 transition flex items-center gap-2 group">
                                Learn More <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-gray-400" />
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            </section>

            {/* 3D Cards Section */}
            <section className="py-32 px-6 relative">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        className="text-center mb-24"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">Why Volunteer?</h2>
                        <p className="text-xl text-gray-500 max-w-2xl mx-auto">Discover the benefits of giving back to your community and the world.</p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { icon: Globe, title: "Global Reach", color: "text-brand-500", bg: "bg-brand-50", desc: "Connect with communities worldwide and make a difference across borders." },
                            { icon: Users, title: "Community", color: "text-purple-500", bg: "bg-purple-50", desc: "Join a passionate network of likeminded individuals committed to change." },
                            { icon: Award, title: "Recognition", color: "text-amber-500", bg: "bg-amber-50", desc: "Track your impact, earn certificates, and showcase your achievements." }
                        ].map((feature, index) => (
                            <motion.div
                                key={index}
                                style={{
                                    rotateX: cardRotate,
                                    scale: cardScale,
                                }}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1, duration: 0.5 }}
                                className="glass-card p-10 rounded-[2rem] group"
                            >
                                <div className={`w-16 h-16 ${feature.bg} rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 ${feature.color}`}>
                                    <feature.icon size={32} />
                                </div>
                                <h3 className="text-2xl font-bold mb-4 text-gray-900">{feature.title}</h3>
                                <p className="text-gray-500 leading-relaxed font-medium">
                                    {feature.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Parallax Content Section */}
            <section className="py-32 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="glass p-12 md:p-20 rounded-[3rem] relative overflow-hidden">
                        {/* Decorative Background for the card */}
                        <div className="absolute inset-0 bg-gradient-to-br from-brand-600 to-secondary-700 opacity-90" />
                        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-16 text-white">
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                className="md:w-1/2"
                            >
                                <h2 className="text-4xl md:text-5xl font-bold mb-8 leading-tight">Ready to start your journey?</h2>
                                <p className="text-xl text-brand-100 mb-10 leading-relaxed font-light">
                                    Every minute you volunteer counts towards a better future. Sign up today and find opportunities near you.
                                </p>
                                <Link to="/login" className="bg-white text-brand-900 px-8 py-4 rounded-xl font-bold text-lg hover:bg-brand-50 transition shadow-lg inline-flex items-center gap-2">
                                    Create Account <ChevronRight size={20} />
                                </Link>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, rotate: 6 }}
                                whileInView={{ opacity: 1, scale: 1, rotate: 3 }}
                                viewport={{ once: true }}
                                transition={{ type: "spring", bounce: 0.4 }}
                                className="md:w-1/3 bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-white/20 shadow-2xl skew-y-1"
                            >
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 rounded-full bg-green-400 flex items-center justify-center shadow-lg">
                                        <Award className="text-green-900" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-xl">Impact Tracker</h3>
                                        <p className="text-brand-100 text-sm">Live Statistics</p>
                                    </div>
                                </div>
                                <div className="space-y-4 mb-8">
                                    <div className="h-3 bg-white/20 rounded-full w-3/4 animate-pulse" />
                                    <div className="h-3 bg-white/20 rounded-full w-full animate-pulse animation-delay-2000" />
                                    <div className="h-3 bg-white/20 rounded-full w-5/6 animate-pulse animation-delay-4000" />
                                </div>
                                <div className="pt-6 border-t border-white/10 flex justify-between items-end">
                                    <div>
                                        <p className="text-5xl font-bold tracking-tight">1,204</p>
                                        <p className="text-brand-100 text-sm mt-1">Hours Contributed</p>
                                    </div>
                                    <div className="bg-green-400/20 text-green-300 px-3 py-1 rounded-full text-xs font-bold border border-green-400/30">+12%</div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-100 py-12 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-2">
                        <div className="bg-brand-50 p-2 rounded-lg">
                            <Award className="text-brand-600" size={20} />
                        </div>
                        <span className="font-bold text-xl text-gray-900">Volunteer Management</span>
                    </div>
                    <div className="flex gap-8 text-gray-500 font-medium">
                        <a href="#" className="hover:text-brand-600 transition">Privacy</a>
                        <a href="#" className="hover:text-brand-600 transition">Terms</a>
                        <a href="#" className="hover:text-brand-600 transition">Contact</a>
                    </div>
                    <p className="text-gray-400 text-sm">© 2024 VolunteerHub. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default Home;
