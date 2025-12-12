import { useEffect, useState } from 'react';
import statisticsService, { type StudentAttendanceSummary } from '../services/statisticsService';
import { Loader2, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';

interface Props {
    studentId: string;
}

export default function StudentAttendanceSummaryComponent({ studentId }: Props) {
    const [summary, setSummary] = useState<StudentAttendanceSummary | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (studentId) {
            loadSummary();
        }
    }, [studentId]);

    const loadSummary = async () => {
        try {
            const data = await statisticsService.getStudentSummary(studentId);
            setSummary(data);
        } catch (error) {
            console.error("Failed to load student summary", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (!summary) {
        return <div className="text-center text-gray-500">Failed to load attendance summary.</div>;
    }

    return (
        <div className="space-y-6">
            {/* Overall Summary Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Overall Performance</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex items-center space-x-4 bg-indigo-50 p-4 rounded-lg">
                        <div className="p-3 bg-indigo-100 rounded-full">
                            <TrendingUp className="h-6 w-6 text-indigo-600" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-600">Overall Attendance</p>
                            <p className="text-2xl font-bold text-indigo-900">{summary.overallAttendance}%</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4 bg-purple-50 p-4 rounded-lg">
                        <div className="p-3 bg-purple-100 rounded-full">
                            <CheckCircle2 className="h-6 w-6 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-600">Courses Enrolled</p>
                            <p className="text-2xl font-bold text-purple-900">{summary.totalCourses}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Course Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {summary.courses.map((course) => (
                    <div key={course.courseID} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                        <div className="p-5">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-base font-semibold text-gray-900 line-clamp-1" title={course.courseName}>
                                        {course.courseName}
                                    </h3>
                                    <p className="text-xs text-gray-500 mt-1">{course.courseID}</p>
                                </div>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${course.percentage >= 75 ? 'bg-green-100 text-green-800' :
                                    course.percentage >= 50 ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                    {course.percentage}%
                                </span>
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Sessions Attended</span>
                                    <span className="font-medium text-gray-900">{course.attendedSessions} / {course.totalSessions}</span>
                                </div>

                                {/* Progress Bar */}
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div
                                        className={`h-2.5 rounded-full ${course.percentage >= 75 ? 'bg-green-600' :
                                            course.percentage >= 50 ? 'bg-yellow-500' :
                                                'bg-red-600'
                                            }`}
                                        style={{ width: `${course.percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                        {course.percentage < 75 && (
                            <div className="bg-red-50 px-5 py-3 border-t border-red-100 flex items-center text-xs text-red-700">
                                <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                                Low attendance warning
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {summary.courses.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    You are not enrolled in any courses yet.
                </div>
            )}
        </div>
    );
}
