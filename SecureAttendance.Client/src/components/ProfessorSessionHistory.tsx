import { useState, useEffect } from 'react';
import sessionService, { type Session, type SessionAttendanceRecord } from '../services/sessionService';
import api from '../lib/axios';
import { format } from 'date-fns';
import { Calendar, Users, ChevronRight, ChevronDown, Clock } from 'lucide-react';
import { jwtDecode } from 'jwt-decode';

interface Course {
    courseID: string;
    courseName: string;
}

export default function ProfessorSessionHistory() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [selectedCourse, setSelectedCourse] = useState<string>('');
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(false);

    // Expanded session details
    const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
    const [sessionAttendance, setSessionAttendance] = useState<SessionAttendanceRecord[]>([]);
    const [loadingDetails, setLoadingDetails] = useState(false);

    useEffect(() => {
        fetchCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse) {
            fetchSessions(selectedCourse);
            setExpandedSessionId(null);
        }
    }, [selectedCourse]);

    const fetchCourses = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const decoded: any = jwtDecode(token);
            const userId = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] || decoded.nameid || decoded.sub;

            const response = await api.get(`/courses/instructor/${userId}`);
            setCourses(response.data);
            if (response.data.length > 0) {
                setSelectedCourse(response.data[0].courseID);
            }
        } catch (error) {
            console.error("Failed to fetch courses", error);
        }
    };

    const fetchSessions = async (courseId: string) => {
        setLoading(true);
        try {
            const data = await sessionService.getSessionsByCourse(courseId);
            setSessions(data);
        } catch (error) {
            console.error("Failed to fetch sessions", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleSessionDetails = async (sessionId: string) => {
        if (expandedSessionId === sessionId) {
            setExpandedSessionId(null);
            return;
        }

        setExpandedSessionId(sessionId);
        setLoadingDetails(true);
        try {
            const data = await sessionService.getSessionAttendance(sessionId);
            setSessionAttendance(data);
        } catch (error) {
            console.error("Failed to fetch session attendance", error);
        } finally {
            setLoadingDetails(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 flex items-center">
                            <Calendar className="mr-2 text-indigo-600" />
                            Session History
                        </h2>
                        <p className="text-sm text-gray-500">View past sessions and attendance records</p>
                    </div>

                    <div className="w-full md:w-64 mt-4 md:mt-0">
                        <select
                            value={selectedCourse}
                            onChange={(e) => setSelectedCourse(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                        >
                            {courses.map(course => (
                                <option key={course.courseID} value={course.courseID}>
                                    {course.courseName}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                    </div>
                ) : sessions.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                        <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No sessions found</h3>
                        <p className="mt-1 text-sm text-gray-500">There are no recorded sessions for this course.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {sessions.map((session) => (
                            <div key={session.sessionID} className="border border-gray-200 rounded-lg overflow-hidden transition-all duration-200 hover:shadow-md">
                                <div
                                    className="bg-gray-50 p-4 flex items-center justify-between cursor-pointer hover:bg-gray-100"
                                    onClick={() => toggleSessionDetails(session.sessionID)}
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className={`p-2 rounded-full ${session.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-600'}`}>
                                            <Calendar className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {format(new Date(session.sessionDate), 'MMMM dd, yyyy')}
                                            </p>
                                            <div className="flex items-center text-xs text-gray-500 space-x-2">
                                                <span className="flex items-center">
                                                    <Clock className="w-3 h-3 mr-1" />
                                                    {format(new Date('1970-01-01T' + session.startTime), 'hh:mm a')}
                                                </span>
                                                <span>•</span>
                                                <span className={session.isActive ? 'text-green-600 font-medium' : 'text-gray-500'}>
                                                    {session.isActive ? 'Active Now' : 'Completed'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center text-gray-400">
                                        {expandedSessionId === session.sessionID ? (
                                            <ChevronDown className="h-5 w-5" />
                                        ) : (
                                            <ChevronRight className="h-5 w-5" />
                                        )}
                                    </div>
                                </div>

                                {expandedSessionId === session.sessionID && (
                                    <div className="border-t border-gray-200 bg-white p-4 animate-fadeIn">
                                        {loadingDetails ? (
                                            <div className="text-center py-4">
                                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600 mx-auto"></div>
                                            </div>
                                        ) : (
                                            <div>
                                                <div className="flex items-center justify-between mb-3 px-2">
                                                    <h4 className="text-sm font-semibold text-gray-700 flex items-center">
                                                        <Users className="w-4 h-4 mr-2" />
                                                        Attendance List ({sessionAttendance.length})
                                                    </h4>
                                                </div>

                                                {sessionAttendance.length === 0 ? (
                                                    <p className="text-sm text-gray-500 italic px-2">No attendance records for this session.</p>
                                                ) : (
                                                    <div className="overflow-x-auto">
                                                        <table className="min-w-full divide-y divide-gray-100">
                                                            <thead className="bg-gray-50">
                                                                <tr>
                                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                                                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-gray-100">
                                                                {sessionAttendance.map((record, idx) => (
                                                                    <tr key={idx} className="hover:bg-gray-50">
                                                                        <td className="px-4 py-2 whitespace-nowrap">
                                                                            <div className="text-sm font-medium text-gray-900">{record.studentName}</div>
                                                                            <div className="text-xs text-gray-500">{record.studentID}</div>
                                                                        </td>
                                                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                                                            {format(new Date(record.checkInTime), 'hh:mm:ss a')}
                                                                        </td>
                                                                        <td className="px-4 py-2 whitespace-nowrap">
                                                                            <span className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-700 font-medium border border-blue-100">
                                                                                {record.validationMethod}
                                                                            </span>
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
