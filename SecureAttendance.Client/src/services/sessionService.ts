import api from '../lib/axios';

export interface Session {
    sessionID: string;
    courseID: string;
    sessionDate: string;
    startTime: string;
    endTime: string;
    isActive: boolean;
    qrToken?: string;
    // Add other properties as needed
}

export interface SessionAttendanceRecord {
    studentID: string;
    studentName: string;
    checkInTime: string;
    validationMethod: string;
}

const startSession = async (courseId: string) => {
    const response = await api.post(`/sessions/start/${courseId}`);
    return response.data;
};

const getActiveSession = async () => {
    try {
        const response = await api.get('/sessions/active');
        return response.data;
    } catch (error) {
        return null;
    }
};

const getQrToken = async (sessionId: string) => {
    const response = await api.get(`/sessions/${sessionId}/qr`);
    return response.data;
};

const endSession = async (sessionId: string) => {
    const response = await api.post(`/sessions/${sessionId}/end`);
    return response.data;
};

const getSessionAttendance = async (sessionId: string) => {
    const response = await api.get(`/sessions/${sessionId}/attendance`);
    return response.data;
};

const getSessionsByCourse = async (courseId: string) => {
    const response = await api.get<Session[]>(`/sessions/course/${courseId}`);
    return response.data;
};

export default {
    startSession,
    getActiveSession,
    getQrToken,
    endSession,
    getSessionAttendance,
    getSessionsByCourse
};
