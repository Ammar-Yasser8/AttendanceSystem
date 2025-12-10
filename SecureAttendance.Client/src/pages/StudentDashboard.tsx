import { useState } from 'react';
import QrScanner from 'react-qr-scanner';
import api from '../lib/axios';
import { Camera, CheckCircle, XCircle, LogOut, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function StudentDashboard() {
    const [scanning, setScanning] = useState(false);
    const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
    const navigate = useNavigate();

    const handleScan = async (data: any) => {
        if (data && data.text) {
            setScanning(false);
            submitAttendance(data.text);
        }
    };

    const handleError = (err: any) => {
        console.error(err);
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

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <span className="text-xl font-bold text-gray-800">Student Dashboard</span>
                        </div>
                        <div className="flex items-center">
                            <button onClick={handleLogout} className="flex items-center text-gray-600 hover:text-gray-900">
                                <LogOut className="h-5 w-5 mr-1" />
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-md mx-auto py-12 px-4">
                <div className="bg-white shadow rounded-lg p-6 text-center">
                    <h2 className="text-xl font-medium text-gray-900 mb-6">Mark Attendance</h2>

                    {message && (
                        <div className={`mb-6 p-4 rounded-lg flex items-center justify-center ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {message.type === 'success' ? <CheckCircle className="mr-2" /> : <XCircle className="mr-2" />}
                            {message.text}
                        </div>
                    )}

                    {!scanning && !message?.type && (
                        <div className="space-y-4">
                            <p className="text-gray-600">Scan the QR code displayed by your professor to mark your attendance.</p>
                            <button
                                onClick={() => { setMessage(null); setScanning(true); }}
                                className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                            >
                                <Camera className="mr-2 h-5 w-5" />
                                Scan QR Code
                            </button>
                        </div>
                    )}

                    {scanning && (
                        <div className="relative overflow-hidden rounded-lg bg-black">
                            <QrScanner
                                delay={300}
                                onError={handleError}
                                onScan={handleScan}
                                style={{ width: '100%', height: '300px' }} // Removed objectFit to avoid conflicts
                                constraints={{
                                    audio: false,
                                    video: { facingMode: facingMode }
                                }}
                            />
                            {/* Close Button */}
                            <button
                                onClick={() => setScanning(false)}
                                className="absolute top-2 right-2 bg-white/80 p-2 rounded-full text-black hover:bg-white"
                                title="Close Camera"
                            >
                                <XCircle className="h-6 w-6" />
                            </button>

                            {/* Switch Camera Button */}
                            <button
                                onClick={() => setFacingMode(prev => prev === 'environment' ? 'user' : 'environment')}
                                className="absolute bottom-2 right-2 bg-blue-600/80 p-2 rounded-full text-white hover:bg-blue-600"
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
                            className="mt-6 text-blue-600 hover:text-blue-800 underline"
                        >
                            Scan Again
                        </button>
                    )}

                </div>
            </main>
        </div>
    );
}
