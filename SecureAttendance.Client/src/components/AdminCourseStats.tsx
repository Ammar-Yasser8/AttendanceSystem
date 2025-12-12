import { useState, useEffect } from 'react';
import { adminService } from '../services/admin';
import statisticsService, { type CourseAttendanceStatistics } from '../services/statisticsService';
import type { Course } from '../types';
import { Search, Filter, Loader2, Download } from 'lucide-react';

export default function AdminCourseStats() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState<string>('');
    const [stats, setStats] = useState<CourseAttendanceStatistics | null>(null);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadCourses();
    }, []);

    useEffect(() => {
        if (selectedCourseId) {
            loadCourseStats(selectedCourseId);
        } else {
            setStats(null);
        }
    }, [selectedCourseId]);

    const loadCourses = async () => {
        try {
            const data = await adminService.getCourses();
            setCourses(data);
        } catch (error) {
            console.error("Failed to load courses", error);
        }
    };

    const loadCourseStats = async (courseId: string) => {
        setLoading(true);
        try {
            const data = await statisticsService.getCourseStatistics(courseId);
            setStats(data);
        } catch (error) {
            console.error("Failed to load course stats", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredStudents = stats?.studentStats.filter(s =>
        s.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.studentid.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

    const handleExport = () => {
        if (!stats) return;
        const headers = ["Student Name", "Student ID", "Attended", "Absent", "Percentage"];
        const rows = filteredStudents.map(s => [
            s.studentName,
            s.studentid,
            s.attendedSessions.toString(),
            s.absentSessions.toString(),
            `${s.attendancePercentage}%`
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${stats.courseName}_Attendance_Report.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                    <div className="w-full sm:w-1/3">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Course</label>
                        <select
                            value={selectedCourseId}
                            onChange={(e) => setSelectedCourseId(e.target.value)}
                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        >
                            <option value="">-- Choose a Course --</option>
                            {courses.map(c => (
                                <option key={c.courseID} value={c.courseID}>{c.courseName} ({c.courseID})</option>
                            ))}
                        </select>
                    </div>

                    {stats && (
                        <div className="flex gap-4 text-sm text-gray-600">
                            <div className="bg-blue-50 px-3 py-2 rounded-md">
                                <span className="font-semibold text-blue-700">Total Sessions:</span> {stats.totalSessions}
                            </div>
                            <div className="bg-green-50 px-3 py-2 rounded-md">
                                <span className="font-semibold text-green-700">Total Students:</span> {stats.totalStudents}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {loading && (
                <div className="flex justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                </div>
            )}

            {!loading && stats && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                        <h3 className="text-lg font-medium text-gray-900">Student Attendance Breakdown</h3>
                        <div className="flex gap-2">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Search className="h-4 w-4 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search student..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-1.5 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>
                            <button
                                onClick={handleExport}
                                className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                <Download className="h-4 w-4 mr-2" />
                                Export CSV
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Present</th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Absent</th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Attendance %</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredStudents.map((student) => (
                                    <tr key={student.studentid} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.studentName}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.studentid}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-green-600 font-medium">{student.attendedSessions}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-red-600 font-medium">{student.absentSessions}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${student.attendancePercentage >= 75 ? 'bg-green-100 text-green-800' :
                                                student.attendancePercentage >= 50 ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-red-100 text-red-800'
                                                }`}>
                                                {student.attendancePercentage}%
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {filteredStudents.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                                            No students found matching your search.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            {!selectedCourseId && (
                <div className="text-center py-12 text-gray-500 bg-white rounded-lg border border-dashed border-gray-300">
                    <Filter className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No Course Selected</h3>
                    <p className="mt-1 text-sm text-gray-500">Select a course from the dropdown above to view detailed statistics.</p>
                </div>
            )}
        </div>
    );
}
