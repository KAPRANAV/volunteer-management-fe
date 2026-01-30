import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import SidebarLayout from '../components/SidebarLayout';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Clock, Users, LogOut, User, CheckCircle, XCircle, ChevronRight, Award, Filter, RefreshCw } from 'lucide-react';
import AnimatedBackground from '../components/AnimatedBackground';

const Dashboard = () => {
    const { user } = useAuth();
    const location = useLocation();
    const [events, setEvents] = useState([]);
    const [myApplications, setMyApplications] = useState([]);
    const [activeTab, setActiveTab] = useState('events');

    // Filter State
    const [filterDate, setFilterDate] = useState('');
    const [filterLocation, setFilterLocation] = useState('');
    const [filterSkills, setFilterSkills] = useState('');

    // Profile State
    const [profileName, setProfileName] = useState(user?.name || '');
    const [profilePhone, setProfilePhone] = useState(user?.profile?.phone || '');
    const [profileBio, setProfileBio] = useState(user?.profile?.bio || '');
    const [profileSkills, setProfileSkills] = useState(user?.profile?.skills?.join(', ') || '');
    const [profileAvailability, setProfileAvailability] = useState(user?.profile?.availability?.join(', ') || '');

    useEffect(() => {
        if (location.pathname === '/my-events') {
            setActiveTab('my-events');
        } else if (location.pathname === '/certifications') {
            setActiveTab('certifications');
        } else if (location.pathname === '/profile') {
            setActiveTab('profile');
        } else {
            setActiveTab('events');
        }

        fetchEvents();
        fetchMyApplications();
    }, [location.pathname]);

    const fetchEvents = async () => {
        try {
            const params = {};
            if (filterDate) params.date = filterDate;
            if (filterLocation) params.location = filterLocation;
            if (filterSkills) params.skills = filterSkills;

            const { data } = await axios.get('http://localhost:5000/api/events', { params });
            setEvents(data);
        } catch (error) {
            console.error('Error fetching events:', error);
        }
    };

    const fetchMyApplications = async () => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` },
            };
            const { data } = await axios.get('http://localhost:5000/api/applications/my', config);
            setMyApplications(data);
        } catch (error) {
            console.error('Error fetching applications:', error);
        }
    };

    const handleApply = async (eventId) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` },
            };
            await axios.post(`http://localhost:5000/api/applications/${eventId}`, {}, config);
            alert('Application successful!');
            fetchMyApplications();
            fetchEvents();
        } catch (error) {
            alert(error.response?.data?.message || 'Application failed');
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.put('http://localhost:5000/api/users/profile', {
                name: profileName,
                phone: profilePhone,
                bio: profileBio,
                skills: profileSkills,
                availability: profileAvailability
            }, config);

            // Update local storage if needed or context
            localStorage.setItem('userInfo', JSON.stringify({ ...user, ...data }));
            alert('Profile updated successfully!');
        } catch (error) {
            alert('Failed to update profile');
        }
    };

    const handleCancelApplication = async (appId) => {
        if (!window.confirm('Are you sure you want to cancel this application?')) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`http://localhost:5000/api/applications/${appId}`, config);
            fetchMyApplications();
            fetchEvents(); // Update slots
            alert('Application cancelled');
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to cancel');
        }
    }

    const handleDownloadCertificate = async (applicationId) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` },
                responseType: 'blob',
            };
            const response = await axios.get(`http://localhost:5000/api/certificates/${applicationId}`, config);

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'Certificate.pdf');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error(error);
            alert('Failed to download certificate. Ensure the event is marked as completed by an admin.');
        }
    };

    return (
        <div className="relative min-h-screen bg-gray-50/50">
            <AnimatedBackground variant="dashboard" />

            <SidebarLayout role="volunteer">
                <div className="mb-8 relative z-10">
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">Hello, {user.name} 👋</h1>
                    <p className="text-gray-500 font-medium">Here's what's happening in your community today.</p>
                </div>

                {activeTab === 'events' ? (
                    <>
                        {/* Search / Filters */}
                        <div className="glass-card p-6 rounded-3xl mb-8 flex flex-wrap gap-4 items-end relative z-10">
                            <div className="flex-1 min-w-[200px]">
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Date</label>
                                <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition outline-none font-medium" />
                            </div>
                            <div className="flex-1 min-w-[200px]">
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Location</label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input type="text" placeholder="City or Venue" value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)} className="w-full pl-10 bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition outline-none font-medium" />
                                </div>
                            </div>
                            <div className="flex-1 min-w-[200px]">
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Skills</label>
                                <div className="relative">
                                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input type="text" placeholder="e.g. Teaching" value={filterSkills} onChange={(e) => setFilterSkills(e.target.value)} className="w-full pl-10 bg-gray-50 border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition outline-none font-medium" />
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={fetchEvents} className="bg-brand-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-700 hover:shadow-lg transition shadow-brand-200">
                                    Find Events
                                </button>
                                <button onClick={() => { setFilterDate(''); setFilterLocation(''); setFilterSkills(''); fetchEvents(); }} className="text-gray-500 bg-gray-100 px-4 py-3 rounded-xl hover:bg-gray-200 font-medium transition flex items-center justify-center">
                                    <RefreshCw size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                            {events.map((event, index) => {
                                const application = myApplications.find(app => app.event && (app.event._id || app.event) === event._id);
                                const hasApplied = !!application;

                                // Fix: Compare dates at midnight to avoid expiring today's events
                                const today = new Date();
                                today.setHours(0, 0, 0, 0);
                                const eventDate = new Date(event.date);
                                eventDate.setHours(0, 0, 0, 0);

                                const isExpired = eventDate < today;

                                return (
                                    <motion.div
                                        key={event._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="glass-card rounded-[2rem] p-6 group h-full flex flex-col justify-between"
                                    >
                                        <div>
                                            <div className="flex justify-between items-start mb-6">
                                                <div className="p-3.5 bg-brand-50 rounded-2xl text-brand-600 group-hover:scale-110 transition-transform duration-300 shadow-sm">
                                                    <Calendar size={24} />
                                                </div>
                                                <div className="flex gap-2">
                                                    {event.filledSlots >= event.slots && event.status === 'open' && !isExpired && (
                                                        <span className="bg-red-100 text-red-700 text-xs px-2.5 py-1 rounded-full font-bold">Full</span>
                                                    )}
                                                    {(isExpired || event.status === 'completed') && event.status !== 'cancelled' && (
                                                        <span className="bg-orange-100 text-orange-700 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                                                            <Clock size={12} /> Expired
                                                        </span>
                                                    )}
                                                    {event.status === 'cancelled' && (
                                                        <span className="bg-red-100 text-red-700 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                                                            <XCircle size={12} /> Cancelled
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <h3 className="text-xl font-bold text-gray-900 mb-3 leading-tight">{event.title}</h3>
                                            <p className="text-gray-500 text-sm mb-6 line-clamp-2 h-10 font-medium">{event.description}</p>

                                            <div className="space-y-4 mb-8">
                                                <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                                                    <div className="w-8 flex justify-center"><Clock size={18} className="text-brand-400" /></div>
                                                    <span>{new Date(event.date).toLocaleDateString()}</span>
                                                </div>
                                                <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                                                    <div className="w-8 flex justify-center"><MapPin size={18} className="text-brand-400" /></div>
                                                    <span>{event.location}</span>
                                                </div>
                                                <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                                                    <div className="w-8 flex justify-center"><Users size={18} className="text-brand-400" /></div>
                                                    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden flex-1">
                                                        <div
                                                            className="bg-brand-500 h-full rounded-full transition-all duration-500"
                                                            style={{ width: `${Math.min((event.filledSlots / event.slots) * 100, 100)}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => handleApply(event._id)}
                                            disabled={event.filledSlots >= event.slots || hasApplied || event.status === 'completed' || event.status === 'cancelled' || isExpired}
                                            className={`w-full py-3.5 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2
                                            ${hasApplied
                                                    ? 'bg-green-100 text-green-700 cursor-default'
                                                    : (event.status === 'completed' || event.status === 'cancelled' || isExpired)
                                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                        : event.filledSlots >= event.slots
                                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                            : 'bg-brand-600 text-white hover:bg-brand-700 hover:shadow-lg hover:shadow-brand-200 hover:-translate-y-0.5'
                                                }`}
                                        >
                                            {hasApplied
                                                ? (application.status === 'pending' ? <><Clock size={18} /> Pending</> :
                                                    application.status === 'accepted' ? <><CheckCircle size={18} /> Accepted</> :
                                                        application.status === 'rejected' ? <><XCircle size={18} /> Rejected</> : 'Completed')
                                                : (event.status === 'completed' || isExpired) ? 'Event Expired'
                                                    : event.status === 'cancelled' ? 'Event Cancelled'
                                                        : event.filledSlots >= event.slots ? 'Event Full' : <>Apply Now <ChevronRight size={18} /></>}
                                        </button>
                                    </motion.div>
                                )
                            })}
                        </div>
                    </>
                ) : activeTab === 'profile' ? (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-3xl glass-card rounded-[2.5rem] p-10 relative z-10">
                        <h2 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                            <div className="p-2 bg-brand-100 rounded-xl text-brand-600"><User size={24} /></div>
                            Edit Your Profile
                        </h2>
                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                                    <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition font-medium" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
                                    <input type="tel" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition font-medium" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Bio</label>
                                <textarea rows="3" value={profileBio} onChange={(e) => setProfileBio(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition font-medium" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Skills (comma separated)</label>
                                <input type="text" value={profileSkills} onChange={(e) => setProfileSkills(e.target.value)} placeholder="e.g. Teaching, First Aid, Coding" className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition font-medium" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Availability (comma separated)</label>
                                <input type="text" value={profileAvailability} onChange={(e) => setProfileAvailability(e.target.value)} placeholder="e.g. Weekends, Evenings, Mondays" className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition font-medium" />
                            </div>
                            <div className="pt-6 border-t border-gray-100 flex justify-end">
                                <button type="submit" className="bg-brand-600 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-brand-700 transition shadow-lg shadow-brand-200 hover:-translate-y-0.5 transform">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </motion.div>
                ) : activeTab === 'certifications' ? (
                    <div className="glass-card rounded-[2.5rem] overflow-hidden relative z-10">
                        <div className="p-6 border-b border-gray-100 bg-secondary-50/30 backdrop-blur-sm">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <Award className="text-secondary-600" size={20} /> My Certifications
                            </h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50/50 border-b border-gray-100">
                                    <tr>
                                        <th className="p-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Event</th>
                                        <th className="p-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Date</th>
                                        <th className="p-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {myApplications.filter(app => app.status === 'completed').map((app) => (
                                        <tr key={app._id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="p-6 font-bold text-gray-900 group-hover:text-brand-600 transition-colors">{app.event?.title || 'Unknown Event (Deleted)'}</td>
                                            <td className="p-6 text-gray-500 font-medium">{app.event?.date ? new Date(app.event.date).toLocaleDateString() : 'N/A'}</td>
                                            <td className="p-6">
                                                <button
                                                    onClick={() => handleDownloadCertificate(app._id)}
                                                    className="bg-secondary-50 text-secondary-600 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-secondary-100 transition flex items-center gap-2 shadow-sm"
                                                >
                                                    <Award size={16} />
                                                    Download Certificate
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {myApplications.filter(app => app.status === 'completed').length === 0 && (
                                        <tr>
                                            <td colSpan="3" className="p-16 text-center text-gray-400 font-medium">
                                                You have no completed events yet. <br /> Complete an event to earn a certificate!
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="glass-card rounded-[2.5rem] overflow-hidden relative z-10">
                        <div className="p-6 border-b border-gray-100 bg-brand-50/30 backdrop-blur-sm">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <Calendar className="text-brand-600" size={20} /> My Events History
                            </h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50/50 border-b border-gray-100">
                                    <tr>
                                        <th className="p-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Event</th>
                                        <th className="p-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Date</th>
                                        <th className="p-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Status</th>
                                        <th className="p-6 font-bold text-gray-500 text-xs uppercase tracking-wider">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {myApplications.map((app) => (
                                        <tr key={app._id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="p-6 font-bold text-gray-900 group-hover:text-brand-600 transition-colors">{app.event?.title || 'Unknown Event (Deleted)'}</td>
                                            <td className="p-6 text-gray-500 font-medium">{app.event?.date ? new Date(app.event.date).toLocaleDateString() : 'N/A'}</td>
                                            <td className="p-6">
                                                <span className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5
                            ${app.status === 'accepted' ? 'bg-green-100 text-green-700' :
                                                        app.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                                                            app.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}
                        `}>
                                                    {app.status === 'accepted' && <CheckCircle size={14} />}
                                                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                                                </span>
                                            </td>
                                            <td className="p-6 flex items-center gap-3">
                                                {app.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleCancelApplication(app._id)}
                                                        className="text-red-500 hover:text-red-700 text-sm font-bold hover:underline transition"
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                                {app.status === 'completed' && (
                                                    <span className="text-gray-400 text-sm font-medium italic">Completed</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {myApplications.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="p-16 text-center text-gray-400 font-medium">
                                                You haven't applied to any events yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </SidebarLayout>
        </div>
    );
};

export default Dashboard;
