import axios from 'axios';
import { AnalysisResponse } from '@/types/analysis';
import { getToken } from './auth';

const getAuthHeaders = () => {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
};

const API_BASE = process.env.NODE_ENV === 'development' ? 'http://localhost:5001' : '';

export const runAnalysis = async (files: File[]): Promise<AnalysisResponse> => {
    if (files.length < 2) {
        return {
            status: 'error',
            message: 'At least 2 files are required for comparison.',
            results: []
        };
    }

    try {
        const formData = new FormData();
        files.forEach(file => {
            formData.append('files', file);
        });

        const response = await axios.post(`${API_BASE}/api/analyses/analyze`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                ...getAuthHeaders()
            },
        });

        return {
            status: 'success',
            results: response.data.results,
            analysisId: response.data.analysisId
        };
    } catch (error: any) {
        const message = error.response?.data?.message || 'An error occurred during analysis.';
        return {
            status: 'error',
            message,
            results: []
        };
    }
};

export const fetchHistory = async (courseId?: string) => {
    try {
        const url = courseId ? `${API_BASE}/api/analyses?courseId=${courseId}` : `${API_BASE}/api/analyses`;
        const response = await axios.get(url, {
            headers: getAuthHeaders()
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to fetch history');
    }
};

export const uploadSubmissions = async (files: File[], courseId: string) => {
    try {
        const formData = new FormData();
        files.forEach(file => formData.append('files', file));
        formData.append('courseId', courseId);

        const response = await axios.post(`${API_BASE}/api/upload`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                ...getAuthHeaders()
            }
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to upload submissions');
    }
};

export const uploadCodeSubmissions = async (files: File[], courseId: string) => {
    try {
        const formData = new FormData();
        files.forEach(file => formData.append('files', file));
        formData.append('courseId', courseId);

        const response = await axios.post(`${API_BASE}/api/code-analyze`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                ...getAuthHeaders()
            }
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to analyze code submissions');
    }
};

export const fetchSubmissions = async (courseId?: string) => {
    try {
        const url = courseId ? `${API_BASE}/api/upload?courseId=${courseId}` : `${API_BASE}/api/upload`;
        const response = await axios.get(url, {
            headers: getAuthHeaders()
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to fetch submissions');
    }
};

export const deleteSubmission = async (filename: string) => {
    try {
        const response = await axios.delete(`${API_BASE}/api/upload/${filename}`, {
            headers: getAuthHeaders()
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to delete submission');
    }
};

export const deleteCodeSubmission = async (filename: string) => {
    try {
        const response = await axios.delete(`${API_BASE}/api/code-analyze/${filename}`, {
            headers: getAuthHeaders()
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to delete code submission');
    }
};

export const fetchCourses = async () => {
    try {
        const response = await axios.get(`${API_BASE}/api/courses`, {
            headers: getAuthHeaders()
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to fetch courses');
    }
};

export const createCourse = async (courseId: string, courseName: string) => {
    try {
        const response = await axios.post(`${API_BASE}/api/courses`, { courseId, courseName }, {
            headers: getAuthHeaders()
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to create course');
    }
};

export const fetchAnalytics = async (courseId?: string) => {
    try {
        const url = courseId ? `${API_BASE}/api/analytics?courseId=${courseId}` : `${API_BASE}/api/analytics`;
        const response = await axios.get(url, {
            headers: getAuthHeaders()
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to fetch analytics');
    }
};

export const fetchClusters = async (courseId?: string) => {
    try {
        const url = courseId ? `${API_BASE}/api/clusters?courseId=${courseId}` : `${API_BASE}/api/clusters`;
        const response = await axios.get(url, {
            headers: getAuthHeaders()
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to fetch clusters');
    }
};
