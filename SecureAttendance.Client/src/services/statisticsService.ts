import api from '../lib/axios';

export interface AdminStatistics {
    totalUsers: number;
    totalStudents: number;
    totalProfessors: number;
    totalCourses: number;
    totalSessions: number;
    totalAttendanceRecords: number;
    registeredFingerprints: number;
    averageAttendancePerSession: number;
}

export interface ProfessorStatistics {
    totalCourses: number;
    totalSessions: number;
    totalStudentsAcrossCourses: number;
    averageAttendanceRate: number;
    mostActiveCourse: string;
}

export interface StudentStatistics {
    totalCoursesEnrolled: number;
    totalSessionsAttended: number;
    totalSessionsAvailable: number;
    overallAttendancePercentage: number;
    currentStreak: number;
    bestCourse: string;
}

const getAdminStatistics = async (): Promise<AdminStatistics> => {
    const response = await api.get('/statistics/admin');
    return response.data;
};

const getProfessorStatistics = async (professorId: string): Promise<ProfessorStatistics> => {
    const response = await api.get(`/statistics/professor/${professorId}`);
    return response.data;
};

const getStudentStatistics = async (studentId: string): Promise<StudentStatistics> => {
    const response = await api.get(`/statistics/student/${studentId}`);
    return response.data;
};

// Add new response types
export interface StudentCourseStat {
    studentid: string;
    studentName: string;
    attendedSessions: number;
    absentSessions: number;
    attendancePercentage: number;
}

export interface CourseAttendanceStatistics {
    courseName: string;
    totalSessions: number;
    totalStudents: number;
    studentStats: StudentCourseStat[];
}

export interface CourseProgress {
    courseID: string;
    courseName: string;
    attendedSessions: number;
    totalSessions: number;
    percentage: number;
}

export interface StudentAttendanceSummary {
    totalCourses: number;
    overallAttendance: number;
    courses: CourseProgress[];
}

const getCourseStatistics = async (courseId: string) => {
    const response = await api.get<CourseAttendanceStatistics>(`/statistics/course/${courseId}`);
    return response.data;
};

const getStudentSummary = async (studentId: string) => {
    const response = await api.get<StudentAttendanceSummary>(`/statistics/student/${studentId}/summary`);
    return response.data;
};

export default {
    getAdminStatistics,
    getProfessorStatistics,
    getStudentStatistics,
    getCourseStatistics,
    getStudentSummary
};
