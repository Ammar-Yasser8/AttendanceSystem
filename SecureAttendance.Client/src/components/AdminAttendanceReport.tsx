import { useState, useEffect } from 'react';
import { adminService } from '../services/admin';
import { Search, FileText, Filter, Download } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminAttendanceReport() {
    const [attendance, setAttendance] = useState<any[]>([]);
    const [filteredAttendance, setFilteredAttendance] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCourse, setFilterCourse] = useState('');
    const [courses, setCourses] = useState<string[]>([]);

    useEffect(() => {
        fetchAttendance();
    }, []);

    useEffect(() => {
        filterData();
    }, [searchQuery, filterCourse, attendance]);

    const fetchAttendance = async () => {
        try {
            setLoading(true);
            const data = await adminService.getAllAttendance();
            setAttendance(data);

            // Extract unique courses for filter
            const uniqueCourses = Array.from(new Set(data.map((item: any) => item.courseName))) as string[];
            setCourses(uniqueCourses.sort());
        } catch (error) {
            console.error('Failed to fetch attendance report:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterData = () => {
        let result = attendance;

        if (filterCourse) {
            result = result.filter(item => item.courseName === filterCourse);
        }

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(item =>
                item.studentName.toLowerCase().includes(query) ||
                item.studentId.toLowerCase().includes(query) ||
                item.courseName.toLowerCase().includes(query)
            );
        }

        setFilteredAttendance(result);
    };

    const exportToCSV = () => {
        const headers = ['Student Name', 'Student ID', 'Course', 'Session Date', 'Check-In Time', 'Validation Method'];
        const csvContent = [
            headers.join(','),
            ...filteredAttendance.map(row => [
                `"${row.studentName}"`,
                `"${row.studentId}"`,
                `"${row.courseName}"`,
                format(new Date(row.sessionDate), 'yyyy-MM-dd'),
                format(new Date(row.checkInTime), 'HH:mm:ss'),
                row.validationMethod
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `attendance_report_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 flex items-center">
                            <FileText className="mr-2 text-indigo-600" />
                            Attendance Report
                        </h2>
                        <p className="text-sm text-gray-500">View and export system-wide attendance records</p>
                    </div>
                    <button
                        onClick={exportToCSV}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                    </button>
                </div>

                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                            type="text"
                            placeholder="Search by student, ID, or course..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                    </div>
                    <div className="w-full md:w-64 relative">
                        <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <select
                            value={filterCourse}
                            onChange={(e) => setFilterCourse(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white"
                        >
                            <option value="">All Courses</option>
                            {courses.map(course => (
                                <option key={course} value={course}>{course}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Session Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-in Time</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredAttendance.map((record) => (
                                <tr key={record.attendanceId} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{record.studentName}</div>
                                        <div className="text-xs text-gray-500">{record.studentId}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{record.courseName}</div>
                                        <div className="text-xs text-gray-500">{record.courseId}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {format(new Date(record.sessionDate), 'MMM dd, yyyy')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {format(new Date(record.checkInTime), 'hh:mm:ss a')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                            {record.validationMethod}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {filteredAttendance.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                                        No attendance records found matching your criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-4 text-sm text-gray-500 flex justify-between">
                    <span>Showing {filteredAttendance.length} records</span>
                    <span>Total Records: {attendance.length}</span>
                </div>
            </div>
        </div>
    );
}
