import { useState, useEffect } from 'react';
import QrScanner from 'react-qr-scanner';
import api from '../lib/axios';
import { Camera, CheckCircle, XCircle, LogOut, RefreshCw, BarChart3, Calendar, ScanLine } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import AttendanceHistory from '../components/AttendanceHistory';
import StudentStatisticsComponent from '../components/StudentStatistics';

type TabType = 'scan' | 'history' | 'statistics';

export default function StudentDashboard() {
    const [activeTab, setActiveTab] = useState<TabType>('scan');
    const [scanning, setScanning] = useState(false);
    const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
    const [studentId, setStudentId] = useState<string>('');
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded: any = jwtDecode(token);
                const userId = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] || decoded.nameid || decoded.sub;
                setStudentId(userId);
            } catch (error) {
                console.error('Failed to decode token:', error);
            }
        }
    }, []);

    const handleScan = async (data: any) => {
        if (data && data.text) {
            setScanning(false);
            submitAttendance(data.text);
        }
    };

    const handleError = (err: any) => {
        console.error(err);
        const errorMessage = err?.message || "Could not access camera";
        setMessage({ text: errorMessage, type: 'error' });
        setScanning(false);
    };

    const submitAttendance = async (tokenString: string) => {
        try {
            // Token format: base64Payload.base64Signature
            const parts = tokenString.split('.');
            if (parts.length !== 2) {
                setMessage({ text: "Invalid QR Code format", type: 'error' });
                return;
            }

            await api.post('/attendance/submit', {
                qrTokenPayload: parts[0],
                qrTokenSignature: parts[1]
            });

            setMessage({ text: "Attendance Recorded Successfully!", type: 'success' });
        } catch (error: any) {
            console.error(error);
            const msg = error.response?.data || "Failed to record attendance";
            setMessage({ text: typeof msg === 'string' ? msg : JSON.stringify(msg), type: 'error' });
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const tabs = [
        { id: 'scan' as TabType, name: 'Scan QR', icon: ScanLine },
        { id: 'history' as TabType, name: 'My Attendance', icon: Calendar },
        { id: 'statistics' as TabType, name: 'Statistics', icon: BarChart3 }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <nav className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 flex items-center">
                                <div className="h-10 w-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                                    <span className="text-white font-bold text-xl">S</span>
                                </div>
                                <span className="ml-3 text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                    Student Portal
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <button
                                onClick={handleLogout}
                                className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <LogOut className="h-5 w-5 mr-2" />
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {/* Tab Navigation */}
                <div className="mb-8">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`
                                        flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors
                                        ${activeTab === tab.id
                                            ? 'border-indigo-500 text-indigo-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }
                                    `}
                                >
                                    <tab.icon className="h-5 w-5 mr-2" />
                                    {tab.name}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Tab Content */}
                {activeTab === 'scan' && (
                    <div className="max-w-md mx-auto">
                        <div className="bg-white shadow-xl rounded-2xl p-6 text-center">
                            <div className="mb-6">
                                <div className="mx-auto h-16 w-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                                    <ScanLine className="h-8 w-8 text-indigo-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900">Mark Attendance</h2>
                                <p className="mt-2 text-gray-600">Scan the QR code displayed by your professor</p>
                            </div>

                            {message && (
                                <div className={`mb-6 p-4 rounded-lg flex items-center justify-center ${message.type === 'success'
                                        ? 'bg-green-50 text-green-700 border border-green-200'
                                        : 'bg-red-50 text-red-700 border border-red-200'
                                    }`}>
                                    {message.type === 'success' ? <CheckCircle className="mr-2 h-5 w-5" /> : <XCircle className="mr-2 h-5 w-5" />}
                                    <span className="font-medium">{message.text}</span>
                                </div>
                            )}

                            {!scanning && !message && (
                                <div className="space-y-4">
                                    <button
                                        onClick={() => { setMessage(null); setScanning(true); }}
                                        className="w-full flex items-center justify-center px-6 py-4 border border-transparent text-base font-medium rounded-xl text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
                                    >
                                        <Camera className="mr-3 h-6 w-6" />
                                        Scan QR Code
                                    </button>
                                </div>
                            )}

                            {scanning && (
                                <div className="relative overflow-hidden rounded-xl bg-black">
                                    <QrScanner
                                        delay={300}
                                        onError={handleError}
                                        onScan={handleScan}
                                        style={{ width: '100%', height: '300px' }}
                                        constraints={{
                                            audio: false,
                                            video: { facingMode: facingMode }
                                        }}
                                    />
                                    <button
                                        onClick={() => setScanning(false)}
                                        className="absolute top-2 right-2 bg-white/90 backdrop-blur p-2 rounded-full text-black hover:bg-white shadow-lg"
                                        title="Close Camera"
                                    >
                                        <XCircle className="h-6 w-6" />
                                    </button>

                                    <button
                                        onClick={() => setFacingMode(prev => prev === 'environment' ? 'user' : 'environment')}
                                        className="absolute bottom-2 right-2 bg-indigo-600/90 backdrop-blur p-2 rounded-full text-white hover:bg-indigo-600 shadow-lg"
                                        title="Switch Camera"
                                    >
                                        <RefreshCw className="h-5 w-5" />
                                    </button>

                                    <p className="absolute bottom-2 left-0 right-0 text-center text-white text-xs pb-2 pointer-events-none">
                                        {facingMode === 'environment' ? 'Rear Camera' : 'Front Camera'}
                                    </p>
                                </div>
                            )}

                            {message && (
                                <button
                                    onClick={() => { setMessage(null); setScanning(false); }}
                                    className="mt-6 text-indigo-600 hover:text-indigo-800 font-medium underline"
                                >
                                    Scan Again
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'history' && studentId && (
                    <AttendanceHistory studentId={studentId} />
                )}

                {activeTab === 'statistics' && studentId && (
                    <StudentStatisticsComponent studentId={studentId} />
                )}
            </main>
        </div>
    );
}
