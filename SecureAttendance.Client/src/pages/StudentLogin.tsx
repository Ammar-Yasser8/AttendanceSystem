import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fidoService } from '../services/fidoService';
import { Fingerprint, Smartphone, User as UserIcon, ShieldCheck, Lock, ChevronRight } from 'lucide-react';

export default function StudentLogin() {
    const [activeTab, setActiveTab] = useState<'register' | 'login'>('register');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();

    // Registration State
    const [userId, setUserId] = useState('');
    const [deviceName, setDeviceName] = useState('My Device');

    // Login State
    const [loginUserId, setLoginUserId] = useState('');

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMessage('');
        try {
            await fidoService.register(userId, deviceName);
            setSuccessMessage('Device registered successfully! You can now login.');
            setLoginUserId(userId); // Auto-fill login
            setActiveTab('login');
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.error || err.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await fidoService.login(loginUserId);
            localStorage.setItem('token', response.token);
            navigate('/student/dashboard');
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.error || err.message || 'Login failed. Ensure you use the registered device.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-gray-50">
            {/* Left Side - Hero / Branding (Identical to LoginPage for consistency) */}
            <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-indigo-900 to-blue-900 text-white flex-col justify-center px-16 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10">
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
                        <path d="M100 0 C 80 100 50 100 0 0 Z" fill="white" />
                    </svg>
                </div>
                <div className="relative z-10">
                    <div className="mb-8 p-4 bg-white/20 backdrop-blur-sm rounded-2xl w-16 h-16 flex items-center justify-center">
                        <Fingerprint className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-5xl font-extrabold mb-6 leading-tight">Biometric<br />Access</h1>
                    <p className="text-xl text-blue-100 max-w-md leading-relaxed">
                        Secure, passwordless authentication using your device's biometric security capabilities using FIDO2 / WebAuthn.
                    </p>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
                <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Student Portal</h2>
                        <p className="text-gray-500">Manage your attendance securely</p>
                    </div>

                    {/* Custom Tabs */}
                    <div className="flex p-1 bg-gray-100 rounded-xl mb-8">
                        <button
                            onClick={() => setActiveTab('register')}
                            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${activeTab === 'register' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Smartphone className="w-4 h-4 inline mr-2 mb-0.5" />
                            Register Device
                        </button>
                        <button
                            onClick={() => setActiveTab('login')}
                            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${activeTab === 'login' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <ShieldCheck className="w-4 h-4 inline mr-2 mb-0.5" />
                            Login
                        </button>
                    </div>

                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 text-sm flex items-start">
                            <Lock className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {successMessage && (
                        <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6 text-sm flex items-start">
                            <ShieldCheck className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
                            <span>{successMessage}</span>
                        </div>
                    )}

                    {activeTab === 'register' ? (
                        <form onSubmit={handleRegister} className="space-y-6 animate-fadeIn">
                            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
                                This will register your current device (Success Key/TouchID/FaceID) for future passwordless logins.
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700 block">Student ID</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-indigo-500">
                                        <UserIcon className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        value={userId}
                                        onChange={(e) => setUserId(e.target.value)}
                                        className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none bg-gray-50 focus:bg-white"
                                        placeholder="e.g. STU123"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700 block">Device Name</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-indigo-500">
                                        <Smartphone className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        value={deviceName}
                                        onChange={(e) => setDeviceName(e.target.value)}
                                        className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none bg-gray-50 focus:bg-white"
                                        placeholder="My MacBook Pro"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 disabled:cursor-not-allowed transform transition-all active:scale-[0.98]"
                            >
                                {loading ? 'Registering...' : 'Register Device'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleLogin} className="space-y-6 animate-fadeIn">
                            <div className="bg-green-50 border border-green-100 rounded-xl p-4 text-sm text-green-700">
                                Enter your Student ID. Your browser will prompt you for your biometric credential.
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700 block">Student ID</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-indigo-500">
                                        <UserIcon className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        value={loginUserId}
                                        onChange={(e) => setLoginUserId(e.target.value)}
                                        className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none bg-gray-50 focus:bg-white"
                                        placeholder="e.g. STU123"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-70 disabled:cursor-not-allowed transform transition-all active:scale-[0.98]"
                            >
                                {loading ? 'Verifying...' : 'Login with Biometrics'}
                            </button>
                        </form>
                    )}

                    <div className="mt-8 text-center">
                        <button
                            onClick={() => navigate('/login')}
                            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
                        >
                            Return to Standard Login <ChevronRight className="w-4 h-4 ml-1" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
