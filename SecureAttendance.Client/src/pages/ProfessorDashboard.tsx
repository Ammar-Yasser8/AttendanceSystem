import { useEffect, useState } from 'react';
import api from '../lib/axios';
import { jwtDecode } from 'jwt-decode';
import { QrCode, Play, StopCircle, LogOut } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useNavigate } from 'react-router-dom';

interface Course {
    courseID: string;
    courseName: string;
    description: string;
}

interface Session {
    sessionID: string;
    courseID: string;
    qrToken?: string;
    isActive: boolean;
}

export default function ProfessorDashboard() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [activeSession, setActiveSession] = useState<Session | null>(null);
    const [qrToken, setQrToken] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchCourses();
    }, []);

    // Poll for QR Token updates if session is active
    useEffect(() => {
        let interval: any;
        if (activeSession && activeSession.isActive) {
            fetchQrToken(activeSession.sessionID);
            interval = setInterval(() => {
                fetchQrToken(activeSession.sessionID);
            }, 5000); // 5 seconds refresh for dynamic QR
        }
        return () => clearInterval(interval);
    }, [activeSession]);

    const fetchCourses = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const decoded: any = jwtDecode(token);
            // ClaimTypes.NameIdentifier is usually "nameid" or "sub" or "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
            const userId = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] || decoded.nameid || decoded.sub;

            const response = await api.get(`/courses/instructor/${userId}`);
            setCourses(response.data);
        } catch (error) {
            console.error("Failed to fetch courses", error);
        } finally {
            setLoading(false);
        }
    };

    const startSession = async (courseId: string) => {
        try {
            const response = await api.post(`/sessions/start/${courseId}`);
            setActiveSession({ ...response.data, isActive: true });
        } catch (error) {
            console.error("Failed to start session", error);
            alert("Failed to start session");
        }
    };

    const endSession = async () => {
        if (!activeSession) return;
        try {
            await api.post(`/sessions/${activeSession.sessionID}/end`);
            setActiveSession(null);
            setQrToken('');
        } catch (error) {
            console.error("Failed to end session", error);
        }
    };

    const fetchQrToken = async (sessionId: string) => {
        try {
            const response = await api.get(`/sessions/${sessionId}/qr`);
            setQrToken(response.data.qrToken);
        } catch (error) {
            console.error("Failed to fetch QR", error);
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
                            <span className="text-xl font-bold text-gray-800">Professor Dashboard</span>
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

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {loading ? (
                    <div>Loading courses...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Course List */}
                        <div className="bg-white shadow rounded-lg p-6">
                            <h2 className="text-lg font-medium text-gray-900 mb-4">Your Courses</h2>
                            {courses.length === 0 ? (
                                <p className="text-gray-500">No courses found.</p>
                            ) : (
                                <ul className="divide-y divide-gray-200">
                                    {courses.map((course) => (
                                        <li key={course.courseID} className="py-4 flex justify-between items-center">
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">{course.courseName}</p>
                                                <p className="text-sm text-gray-500">{course.courseID}</p>
                                            </div>
                                            <button
                                                onClick={() => startSession(course.courseID)}
                                                disabled={!!activeSession}
                                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50"
                                            >
                                                <Play className="h-4 w-4 mr-1" />
                                                Start Session
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {/* Active Session / QR Display */}
                        <div className="bg-white shadow rounded-lg p-6 flex flex-col items-center justify-center min-h-[300px]">
                            {activeSession ? (
                                <div className="text-center w-full">
                                    <h2 className="text-xl font-bold text-green-600 mb-2">Active Session</h2>
                                    <p className="text-sm text-gray-500 mb-6">Session ID: {activeSession.sessionID}</p>

                                    <div className="mb-6 p-4 bg-white border inline-block rounded-lg">
                                        {qrToken ? (
                                            <QRCodeSVG value={qrToken} size={256} />
                                        ) : (
                                            <div className="h-64 w-64 bg-gray-100 animate-pulse flex items-center justify-center text-gray-400">
                                                Generating QR...
                                            </div>
                                        )}
                                    </div>

                                    <p className="text-sm text-gray-600 mb-6">
                                        Scan this QR code to mark attendance. It refreshes every 5 seconds.
                                    </p>

                                    <button
                                        onClick={endSession}
                                        className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                                    >
                                        <StopCircle className="h-5 w-5 mr-2" />
                                        End Session
                                    </button>
                                </div>
                            ) : (
                                <div className="text-center text-gray-500">
                                    <QrCode className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                    <p>Select a course to start an attendance session.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
