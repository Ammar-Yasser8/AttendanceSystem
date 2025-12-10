import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fidoService } from '../services/fidoService';
import { Fingerprint, Smartphone, ArrowRight, User as UserIcon } from 'lucide-react';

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
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="max-w-md w-full bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="bg-blue-600 px-6 py-4">
                    <h2 className="text-xl font-bold text-white flex items-center">
                        <Fingerprint className="w-6 h-6 mr-2" />
                        Student Biometric Login
                    </h2>
                    <p className="text-blue-100 text-sm mt-1">Secure FIDO2 / WebAuthn</p>
                </div>

                <div className="p-6">
                    {/* Tabs */}
                    <div className="flex border-b border-gray-200 mb-6">
                        <button
                            onClick={() => setActiveTab('register')}
                            className={`flex-1 py-2 text-center text-sm font-medium ${activeTab === 'register' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Smartphone className="w-4 h-4 inline mr-1" /> Register Device
                        </button>
                        <button
                            onClick={() => setActiveTab('login')}
                            className={`flex-1 py-2 text-center text-sm font-medium ${activeTab === 'login' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <ArrowRight className="w-4 h-4 inline mr-1" /> Login
                        </button>
                    </div>

                    {error && <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>}
                    {successMessage && <div className="mb-4 bg-green-50 text-green-600 p-3 rounded-md text-sm">{successMessage}</div>}

                    {activeTab === 'register' ? (
                        <form onSubmit={handleRegister} className="space-y-4">
                            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-4">
                                <div className="flex">
                                    <div className="ml-3">
                                        <p className="text-sm text-blue-700">
                                            Enter your Student ID to register this device. You will be prompted to use your fingerprint, face, or security key.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Student ID</label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <UserIcon className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        value={userId}
                                        onChange={(e) => setUserId(e.target.value)}
                                        className="pl-10 block w-full border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 sm:text-sm py-2 border"
                                        placeholder="e.g. STU123"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Device Name</label>
                                <input
                                    type="text"
                                    required
                                    value={deviceName}
                                    onChange={(e) => setDeviceName(e.target.value)}
                                    className="mt-1 block w-full border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 sm:text-sm py-2 border px-3"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                                {loading ? 'Waiting for Biometrics...' : 'Register Device'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
                                <div className="flex">
                                    <div className="ml-3">
                                        <p className="text-sm text-green-700">
                                            Enter your Student ID to login. You will be prompted to verify your identity.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Student ID</label>
                                <input
                                    type="text"
                                    required
                                    value={loginUserId}
                                    onChange={(e) => setLoginUserId(e.target.value)}
                                    className="mt-1 block w-full border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 sm:text-sm py-2 border px-3"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                            >
                                {loading ? 'Verifying...' : 'Login with Biometrics'}
                            </button>
                        </form>
                    )}
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 text-center">
                    <button onClick={() => navigate('/login')} className="text-sm text-gray-500 hover:text-gray-900">
                        &larr; Back to Role Selection
                    </button>
                </div>
            </div>
        </div>
    );
}
