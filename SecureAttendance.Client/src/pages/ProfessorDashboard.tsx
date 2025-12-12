import { useEffect, useState } from 'react';
import api from '../lib/axios';
import { jwtDecode } from 'jwt-decode';
import { Play, StopCircle, BarChart, Clock, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import ProfessorStatisticsComponent from '../components/ProfessorStatistics';
import ProfessorSessionHistory from '../components/ProfessorSessionHistory';
import DashboardLayout from '../components/DashboardLayout';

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

interface AttendanceRecord {
    studentID: string;
    studentName: string;
    checkInTime: string;
    validationMethod: string;
}

export default function ProfessorDashboard() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [activeSession, setActiveSession] = useState<Session | null>(null);
    const [activeTab, setActiveTab] = useState<'statistics' | 'session' | 'history'>('statistics');
    const [qrToken, setQrToken] = useState<string>('');
    const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCourses();
        fetchActiveSession();
    }, []);

    // Poll for QR Token updates if session is active
    useEffect(() => {
        let interval: any;
        if (activeSession && activeSession.isActive) {
            fetchQrToken(activeSession.sessionID);
            fetchAttendance(activeSession.sessionID); // Initial fetch
            interval = setInterval(() => {
                fetchQrToken(activeSession.sessionID);
                fetchAttendance(activeSession.sessionID); // Poll attendance
            }, 3000); // 3 seconds refresh
        }
        return () => clearInterval(interval);
    }, [activeSession]);

    const fetchCourses = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const decoded: any = jwtDecode(token);
            const userId = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] || decoded.nameid || decoded.sub;

            const response = await api.get(`/courses/instructor/${userId}`);
            setCourses(response.data);
        } catch (error) {
            console.error("Failed to fetch courses", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchActiveSession = async () => {
        try {
            const response = await api.get('/sessions/active');
            if (response.status === 200 && response.data) {
                setActiveSession({ ...response.data, isActive: true });
                // If there is an active session, user might want to go there, but per requirement, we keep default as stats unless explicitly navigated?
                // For now, let's Stick to the requirement: "defaults to an 'Overview'... not automatically open a session".
                // So even if a session is active, we stay on 'statistics' unless user clicks 'Session Management'.
            }
        } catch (error) {
            console.log("No active session found");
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
            setAttendanceList([]);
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

    const fetchAttendance = async (sessionId: string) => {
        try {
            const response = await api.get(`/sessions/${sessionId}/attendance`);
            setAttendanceList(response.data);
        } catch (error) {
            console.error("Failed to fetch attendance", error);
        }
    };

    const sidebarItems = [
        { id: 'statistics', label: 'Overview', icon: BarChart },
        { id: 'session', label: 'Session Management', icon: QrCode },
        { id: 'history', label: 'Session History', icon: Clock },
    ];

    const getUserId = () => {
        const token = localStorage.getItem('token');
        if (!token) return null;
        const decoded: any = jwtDecode(token);
        return decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] || decoded.nameid || decoded.sub;
    };

    return (
        <DashboardLayout
            title="Professor Portal"
            sidebarItems={sidebarItems}
            activeTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
            userRole="Professor"
        >
            {activeTab === 'statistics' ? (
                <ProfessorStatisticsComponent professorId={getUserId()} />
            ) : activeTab === 'history' ? (
                <ProfessorSessionHistory />
            ) : (
                <>
                    {/* Session Management Tab */}
                    {loading ? (
                        <div>Loading courses...</div>
                    ) : (
                        <div className="space-y-6">
                            <h2 className="text-xl font-bold text-gray-800">Session Management</h2>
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
                                                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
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

                                            <div className="mb-6 p-4 bg-white border inline-block rounded-lg shadow-sm">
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
                                                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                            >
                                                <StopCircle className="h-5 w-5 mr-2" />
                                                End Session
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="text-center text-gray-500">
                                            <QrCode className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                                            <p>Select a course to start a new attendance session.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Attendance List Section */}
                            {activeSession && (
                                <div className="bg-white shadow rounded-lg p-6">
                                    <div className="flex justify-between items-center mb-4">
                                        <h2 className="text-lg font-medium text-gray-900">Live Attendance</h2>
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            {attendanceList.length} Present
                                        </span>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-In Time</th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {attendanceList.map((record, idx) => (
                                                    <tr key={idx}>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.studentName}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.studentID}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {new Date(record.checkInTime).toLocaleTimeString()}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.validationMethod}</td>
                                                    </tr>
                                                ))}
                                                {attendanceList.length === 0 && (
                                                    <tr>
                                                        <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">
                                                            No students have scanned yet.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </DashboardLayout>
    );
}
