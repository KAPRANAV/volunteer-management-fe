import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import SidebarLayout from '../components/SidebarLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Users, Calendar, CheckSquare, XSquare, FileCheck, CheckCircle, ChevronRight, LayoutDashboard, Database, TrendingUp, Award } from 'lucide-react';
import { Dialog } from '@headlessui/react';
import AnimatedBackground from '../components/AnimatedBackground';

const AdminDashboard = () => {
    const { user } = useAuth();
    const location = useLocation();
    const [events, setEvents] = useState([]);
    const [applications, setApplications] = useState([]);
    const [volunteers, setVolunteers] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');

    // Form States
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [locationInput, setLocationInput] = useState('');
    const [slots, setSlots] = useState('');
    const [requiredSkills, setRequiredSkills] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editEventId, setEditEventId] = useState(null);

    // Attendance State
    const [selectedEventId, setSelectedEventId] = useState('');

    // API Calls
    const fetchEvents = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/events');
            setEvents(data);
        } catch (error) {
            console.error('Error fetching events:', error);
        }
    };

    const fetchAllApplications = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('http://localhost:5000/api/applications', config);
            setApplications(data);
        } catch (error) {
            console.error('Error fetching applications:', error);
        }
    };

    const fetchVolunteers = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('http://localhost:5000/api/users/volunteers', config);
            setVolunteers(data);
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        fetchEvents();
        fetchVolunteers();
        if (location.pathname.includes('/admin/applications') || location.pathname.includes('/admin/attendance')) {
            fetchAllApplications();
        }
    }, [location.pathname]);

    useEffect(() => {
        const path = location.pathname;
        if (path === '/admin' || path === '/admin/') {
            setActiveTab('overview');
        } else if (path.includes('/admin/events')) {
            setActiveTab('events');
        } else if (path.includes('/admin/applications')) {
            setActiveTab('applications');
        } else if (path.includes('/admin/attendance')) {
            setActiveTab('attendance');
            fetchAllApplications();
        }
    }, [location.pathname]);

    const openCreateModal = () => {
        setEditEventId(null);
        setTitle(''); setDescription(''); setDate(''); setLocationInput(''); setSlots('');
        setStartTime(''); setEndTime(''); setRequiredSkills('');
        setShowModal(true);
    };

    const openEditModal = (event) => {
        setEditEventId(event._id);
        setTitle(event.title);
        setDescription(event.description);
        setDate(event.date.split('T')[0]);
        setLocationInput(event.location);
        setSlots(event.slots);
        setStartTime(event.startTime || '');
        setEndTime(event.endTime || '');
        setRequiredSkills(event.requiredSkills ? event.requiredSkills.join(', ') : '');
        setShowModal(true);
    };

    const handleSaveEvent = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const eventData = {
                title, description, date, location: locationInput,
                slots: Number(slots),
                startTime, endTime,
                requiredSkills: requiredSkills.split(',').map(s => s.trim())
            };

            if (editEventId) {
                await axios.put(`http://localhost:5000/api/events/${editEventId}`, eventData, config);
            } else {
                await axios.post('http://localhost:5000/api/events', eventData, config);
            }

            setShowModal(false);
            fetchEvents();
        } catch (error) {
            alert('Failed to save event');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`http://localhost:5000/api/events/${id}`, config);
            fetchEvents();
        } catch (error) {
            alert('Failed to delete');
        }
    };

    const handleEventStatusUpdate = async (eventId, status) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put(`http://localhost:5000/api/events/${eventId}`, { status }, config);
            fetchEvents();
        } catch (error) {
            alert('Failed to update event status');
        }
    };

    const handleStatusUpdate = async (appId, status) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put(`http://localhost:5000/api/applications/${appId}/status`, { status }, config);
            fetchAllApplications();
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const deleteVolunteer = async (id) => {
        if (!window.confirm('Delete this volunteer permanently?')) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`http://localhost:5000/api/users/${id}`, config);
            fetchVolunteers();
        } catch (error) {
            alert('Failed to delete volunteer');
        }
    }

    const toggleVolunteerStatus = async (id) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put(`http://localhost:5000/api/users/${id}/deactivate`, {}, config);
            fetchVolunteers();
        } catch (error) {
            alert('Failed to update status');
        }
    }

    const renderStats = () => (
        <div className="space-y-8 relative z-10">
            {/* Stat Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Active Events', value: events.length, icon: Calendar, color: 'text-brand-600', bg: 'bg-brand-50' },
                    { label: 'Total Volunteers', value: volunteers.length, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
                    { label: 'Applications', value: applications.length, icon: Database, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Success Rate', value: '94%', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card p-6 rounded-3xl flex items-center gap-5"
                    >
                        <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center shadow-sm`}>
                            <stat.icon size={28} />
                        </div>
                        <div>
                            <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">{stat.label}</p>
                            <p className="text-3xl font-black text-gray-900">{stat.value}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Management Overview Hero */}
            <div className="glass-card rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center gap-12 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-200/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

                <div className="flex-1 space-y-6 relative z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-brand-100 text-brand-700 rounded-full text-xs font-bold uppercase tracking-widest leading-none">
                        <LayoutDashboard size={14} /> System Core
                    </div>
                    <h2 className="text-4xl font-black text-gray-900 leading-tight">Orchestrate Your <br /><span className="text-gradient">Social Impact</span></h2>
                    <p className="text-lg text-gray-500 leading-relaxed max-w-xl font-medium">
                        Welcome to your central command. Seamlessly manage volunteer relationships, track event lifecycle, and analyze community participation in real-time.
                    </p>
                    <div className="flex gap-4">
                        <button onClick={() => setActiveTab('events')} className="bg-gray-900 text-white px-8 py-3.5 rounded-2xl font-bold hover:bg-black transition-all flex items-center gap-2">
                            Quick Create <Plus size={18} />
                        </button>
                    </div>
                </div>
                <div className="flex-1 relative">
                    <div className="absolute inset-0 bg-brand-500/10 rounded-3xl -rotate-3 scale-105" />
                    <img
                        src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                        alt="Join Hands"
                        className="rounded-3xl shadow-2xl w-full h-72 object-cover relative z-10 rotate-3 transition-transform hover:rotate-0 duration-500"
                    />
                </div>
            </div>

            {/* Quick Actions Card Grid */}
            <div className="grid md:grid-cols-3 gap-8">
                {[
                    { tab: 'events', title: 'Events Control', img: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18', color: 'brand', desc: 'Create, schedule, and oversee community events. Manage time slots and venue capacity.' },
                    { tab: 'applications', title: 'Volunteers', img: 'https://images.unsplash.com/photo-1521791136064-7986c2920216', color: 'purple', desc: 'Screen potential volunteers. Review applications, approve candidates, and build your team.' },
                    { tab: 'attendance', title: 'Impact Tracking', img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f', color: 'green', desc: 'Mark attendance, record volunteer hours, and measure real-world impact.' }
                ].map((item, i) => (
                    <motion.div
                        key={i}
                        whileHover={{ y: -8 }}
                        onClick={() => setActiveTab(item.tab)}
                        className="glass-card overflow-hidden rounded-[2rem] cursor-pointer group"
                    >
                        <div className="h-48 overflow-hidden relative">
                            <img
                                src={`${item.img}?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80`}
                                alt={item.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gray-900/20 group-hover:bg-transparent transition-colors duration-500" />
                        </div>
                        <div className="p-8">
                            <h3 className="text-2xl font-bold text-gray-900 mb-3 flex items-center justify-between">
                                {item.title}
                                <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                            </h3>
                            <p className="text-gray-500 leading-relaxed font-medium">
                                {item.desc}
                            </p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );

    const renderVolunteers = () => (
        <div className="glass-card rounded-[2.5rem] overflow-hidden relative z-10 border border-white/60">
            <div className="p-8 border-b border-gray-100 bg-white/40 backdrop-blur-sm">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                    <Users className="text-brand-600" size={24} /> Registered Volunteers
                </h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/50 border-b border-gray-100">
                        <tr>
                            <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Email</th>
                            <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right font-black">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {volunteers.map((vol) => (
                            <tr key={vol._id} className="hover:bg-white/40 transition-colors group">
                                <td className="p-6 font-bold text-gray-900 group-hover:text-brand-600 transition-colors">{vol.name}</td>
                                <td className="p-6 text-gray-500 font-medium">{vol.email}</td>
                                <td className="p-6">
                                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${vol.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {vol.isActive ? 'Active' : 'Deactivated'}
                                    </span>
                                </td>
                                <td className="p-6 flex justify-end gap-3">
                                    <button onClick={() => toggleVolunteerStatus(vol._id)} className={`p-2 rounded-xl transition-all ${vol.isActive ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'}`} title={vol.isActive ? 'Deactivate' : 'Activate'}><XSquare size={20} /></button>
                                    <button onClick={() => deleteVolunteer(vol._id)} className="p-2 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 transition-all font-black" title="Delete User"><Trash2 size={20} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderEvents = () => (
        <div className="glass-card rounded-[2.5rem] overflow-hidden relative z-10 border border-white/60">
            <table className="w-full text-left">
                <thead className="bg-gray-50/50 border-b border-gray-100">
                    <tr>
                        <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Title</th>
                        <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Participants</th>
                        <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {events.map((event) => (
                        <tr key={event._id} className="hover:bg-white/40 transition-colors group">
                            <td className="p-6 font-bold text-gray-900 group-hover:text-brand-600 transition-colors">{event.title}</td>
                            <td className="p-6 text-gray-500 font-medium">{new Date(event.date).toLocaleDateString()}</td>
                            <td className="p-6">
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-bold text-gray-700">{event.filledSlots} / {event.slots}</span>
                                    <div className="flex-1 w-20 bg-gray-100 rounded-full h-2 overflow-hidden">
                                        <div className="bg-brand-500 h-full rounded-full" style={{ width: `${(event.filledSlots / event.slots) * 100}%` }} />
                                    </div>
                                </div>
                            </td>
                            <td className="p-6">
                                <span className={`px-3 py-1.5 rounded-full text-xs font-bold
                                    ${event.status === 'completed' ? 'bg-green-100 text-green-700' :
                                        event.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-brand-100 text-brand-700'}
                                `}>
                                    {event.status || 'open'}
                                </span>
                            </td>
                            <td className="p-6 flex justify-end gap-2">
                                {event.status !== 'completed' && (
                                    <button
                                        onClick={() => handleEventStatusUpdate(event._id, 'completed')}
                                        className="p-2 rounded-xl text-orange-600 hover:bg-orange-50 transition-all"
                                        title="Mark as Completed"
                                    >
                                        <CheckCircle size={20} />
                                    </button>
                                )}
                                <button onClick={() => openEditModal(event)} className="p-2 rounded-xl text-brand-600 hover:bg-brand-50 transition-all"><FileCheck size={20} /></button>
                                <button onClick={() => handleDelete(event._id)} className="p-2 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 transition-all font-black"><Trash2 size={20} /></button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderApplications = () => {
        const pendingApps = applications.filter(app => app.status === 'pending');
        const historyApps = applications.filter(app => app.status !== 'pending');

        return (
            <div className="space-y-8 relative z-10">
                {/* Pending Applications */}
                <div className="glass-card rounded-[2.5rem] overflow-hidden border border-white/60">
                    <div className="p-8 border-b border-gray-100 bg-brand-50/40 backdrop-blur-sm">
                        <h3 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                            <Award className="text-brand-600" size={24} /> Pending Applications
                        </h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/50 border-b border-gray-100">
                                <tr>
                                    <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Volunteer</th>
                                    <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Target Event</th>
                                    <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Review</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {pendingApps.map(app => (
                                    <tr key={app._id} className="hover:bg-white/40 transition-colors group">
                                        <td className="p-6">
                                            <p className="font-bold text-gray-900 group-hover:text-brand-600 transition-colors">{app.volunteer?.name}</p>
                                            <p className="text-sm text-gray-500 font-medium">{app.volunteer?.email}</p>
                                        </td>
                                        <td className="p-6 font-bold text-gray-900">{app.event?.title}</td>
                                        <td className="p-6 flex justify-end gap-3">
                                            <button onClick={() => handleStatusUpdate(app._id, 'accepted')} className="p-3 rounded-2xl text-green-600 hover:bg-green-50 transition-all shadow-sm border border-transparent hover:border-green-100" title="Approve Candidate"><CheckSquare size={22} /></button>
                                            <button onClick={() => handleStatusUpdate(app._id, 'rejected')} className="p-3 rounded-2xl text-red-600 hover:bg-red-50 transition-all shadow-sm border border-transparent hover:border-red-100" title="Decline"><XSquare size={22} /></button>
                                        </td>
                                    </tr>
                                ))}
                                {pendingApps.length === 0 && <tr><td colSpan="3" className="p-20 text-center text-gray-400 font-medium italic">No pending applications to review.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* History */}
                <div className="glass-card rounded-[2.5rem] overflow-hidden border border-white/60">
                    <div className="p-8 border-b border-gray-100 bg-white/40 backdrop-blur-sm">
                        <h3 className="text-xl font-bold text-gray-900">Application Records</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/50 border-b border-gray-100">
                                <tr>
                                    <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Volunteer</th>
                                    <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Event</th>
                                    <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Final Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {historyApps.map(app => (
                                    <tr key={app._id} className="hover:bg-white/40 transition-colors">
                                        <td className="p-6 font-bold text-gray-900">{app.volunteer?.name}</td>
                                        <td className="p-6 text-gray-600 font-medium">{app.event?.title}</td>
                                        <td className="p-6">
                                            <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide
                                                ${app.status === 'accepted' ? 'bg-green-100 text-green-700' :
                                                    app.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                                                        app.status === 'absent' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                                                {app.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {historyApps.length === 0 && <tr><td colSpan="3" className="p-20 text-center text-gray-400 font-medium">No application history found.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    };

    const renderAttendance = () => {
        // Filter events that have accepted applicants
        // For simplicity, just listing all events to select from, then showing accepted applicants
        const acceptedApps = applications.filter(app => app.status === 'accepted' || app.status === 'completed' || app.status === 'absent');
        const relevantEvents = events.filter(event => acceptedApps.some(app => app.event?._id === event._id));

        return (
            <div className="space-y-8 relative z-10">
                <div className="glass-card p-10 rounded-[2.5rem] border border-white/60">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                        <LayoutDashboard className="text-brand-600" size={24} /> Mark Impact & Attendance
                    </h3>
                    <div className="relative">
                        <select
                            value={selectedEventId}
                            onChange={(e) => setSelectedEventId(e.target.value)}
                            className="w-full appearance-none bg-gray-50/50 border border-gray-200 rounded-2xl p-4 pr-12 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all font-bold text-gray-800"
                        >
                            <option value="">-- Select Event Workspace --</option>
                            {relevantEvents.map(event => (
                                <option key={event._id} value={event._id}>{event.title} • {new Date(event.date).toLocaleDateString()}</option>
                            ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                            <ChevronRight className="rotate-90" size={20} />
                        </div>
                    </div>
                </div>

                {selectedEventId && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card rounded-[2.5rem] overflow-hidden border border-white/60 shadow-2xl"
                    >
                        <div className="p-8 border-b border-gray-100 bg-brand-50/40 backdrop-blur-sm flex justify-between items-center">
                            <h3 className="text-xl font-bold text-gray-900">Registered Participants</h3>
                            <span className="bg-white/80 px-4 py-1.5 rounded-full text-xs font-black text-brand-700 border border-brand-100 uppercase tracking-widest">
                                {acceptedApps.filter(app => app.event?._id === selectedEventId).length} Enrolled
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50/50 border-b border-gray-100">
                                    <tr>
                                        <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Volunteer Identity</th>
                                        <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Current Status</th>
                                        <th className="p-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Attendance Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {acceptedApps.filter(app => app.event?._id === selectedEventId).map(app => (
                                        <tr key={app._id} className="hover:bg-brand-50/20 transition-colors group">
                                            <td className="p-6">
                                                <p className="font-bold text-gray-900 group-hover:text-brand-600 transition-colors">{app.volunteer?.name}</p>
                                                <p className="text-sm text-gray-500 font-medium">{app.volunteer?.email}</p>
                                            </td>
                                            <td className="p-6">
                                                <span className={`px-3 py-1.5 rounded-full text-xs font-bold
                                                    ${app.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                        app.status === 'absent' ? 'bg-red-100 text-red-700' : 'bg-brand-100 text-brand-700'}`}>
                                                    {app.status === 'accepted' ? 'Ready to Work' : app.status}
                                                </span>
                                            </td>
                                            <td className="p-6 flex justify-end gap-3">
                                                <button
                                                    onClick={() => handleStatusUpdate(app._id, 'completed')}
                                                    className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm flex items-center gap-2
                                                        ${app.status === 'completed' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-gray-50 text-gray-600 hover:bg-green-600 hover:text-white hover:shadow-green-100'}`}
                                                >
                                                    <CheckCircle size={18} /> Present & Active
                                                </button>
                                                <button
                                                    onClick={() => handleStatusUpdate(app._id, 'absent')}
                                                    className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm flex items-center gap-2
                                                        ${app.status === 'absent' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-gray-50 text-gray-600 hover:bg-red-600 hover:text-white hover:shadow-red-100'}`}
                                                >
                                                    <XSquare size={18} /> Absent
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {acceptedApps.filter(app => app.event?._id === selectedEventId).length === 0 && (
                                        <tr><td colSpan="3" className="p-20 text-center text-gray-400 font-medium font-italic">No approved volunteers for this workspace.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}
            </div>
        );
    };

    return (
        <div className="relative min-h-screen bg-gray-50/50">
            <AnimatedBackground variant="dashboard" />

            <SidebarLayout role="admin">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 relative z-10">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Admin Control Center</h1>
                        <p className="text-gray-500 font-medium">Manage events, applications and volunteer impact.</p>
                    </div>
                    {activeTab === 'events' && (
                        <button
                            onClick={openCreateModal}
                            className="bg-gray-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-black transition-all shadow-xl shadow-gray-200 flex items-center gap-2 group"
                        >
                            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                            Create New Event
                        </button>
                    )}
                </div>

                {/* Always show Stats on Overview */}
                {activeTab === 'overview' && renderStats()}
                {activeTab === 'events' && renderEvents()}
                {activeTab === 'volunteers' && renderVolunteers()}
                {activeTab === 'applications' && renderApplications()}
                {activeTab === 'attendance' && renderAttendance()}

                {/* Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
                        >
                            <div className="p-6 border-b border-gray-100">
                                <h3 className="text-lg font-bold">{editEventId ? 'Edit Event' : 'Create New Event'}</h3>
                            </div>

                            <form onSubmit={handleSaveEvent} className="p-6 space-y-4">
                                <input type="text" placeholder="Event Title" value={title} onChange={e => setTitle(e.target.value)} required className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:border-secondary-500 transition" />
                                <textarea placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} required className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:border-secondary-500 transition"></textarea>

                                <div className="grid grid-cols-2 gap-4">
                                    <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:border-secondary-500 transition" />
                                    <input type="number" placeholder="Slots" value={slots} onChange={e => setSlots(e.target.value)} required className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:border-secondary-500 transition" />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <input type="time" placeholder="Start Time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:border-secondary-500 transition" />
                                    <input type="time" placeholder="End Time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:border-secondary-500 transition" />
                                </div>

                                <input type="text" placeholder="Location" value={locationInput} onChange={e => setLocationInput(e.target.value)} required className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:border-secondary-500 transition" />

                                <input type="text" placeholder="Required Skills (comma separated)" value={requiredSkills} onChange={e => setRequiredSkills(e.target.value)} className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-secondary-500/20 focus:border-secondary-500 transition" />

                                <div className="flex justify-end gap-3 mt-8">
                                    <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2 text-gray-600 hover:bg-gray-50 rounded-xl font-medium transition">Cancel</button>
                                    <button type="submit" className="px-5 py-2 bg-secondary-600 text-white rounded-xl hover:bg-secondary-700 font-medium shadow-lg shadow-secondary-200 transition">
                                        {editEventId ? 'Update Event' : 'Create Event'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </SidebarLayout>
        </div>
    );
};

export default AdminDashboard;
