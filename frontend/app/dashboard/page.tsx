"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import FileUploader from '@/components/FileUploader';
import FileList from '@/components/FileList';
import SimilarityTable from '@/components/SimilarityTable';
import SimilarityGraph from '@/components/SimilarityGraph';
import ASTViewer from '@/components/ASTViewer';
import Loader from '@/components/Loader';
import SubmissionTable from '@/components/SubmissionTable';
import SubmissionCharts from '@/components/SubmissionCharts';
import CodeTable from '@/components/CodeTable';
import { runAnalysis as runMockAnalysis, fetchHistory, fetchSubmissions, uploadSubmissions, deleteSubmission, fetchAnalytics, uploadCodeSubmissions, deleteCodeSubmission, fetchCourses } from '@/services/api';
import { SimilarityResult } from '@/types/analysis';
import { getToken } from '@/services/auth';

export default function Dashboard() {
    const router = useRouter();
    const [courses, setCourses] = useState<any[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState<string>('');
    const [files, setFiles] = useState<File[]>([]);
    const [results, setResults] = useState<SimilarityResult[]>([]);
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeAnalysisId, setActiveAnalysisId] = useState<string | null>(null);

    // Submission states
    const [activeTab, setActiveTab] = useState<'plagiarism' | 'submissions' | 'code-analysis'>('plagiarism');
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [uploadingSubs, setUploadingSubs] = useState(false);
    const [analytics, setAnalytics] = useState<any>(null);

    // Modal state
    const [selectedResult, setSelectedResult] = useState<SimilarityResult | null>(null);

    useEffect(() => {
        if (!getToken()) {
            router.push('/login');
            return;
        }
        loadCourses();
    }, [router]);

    useEffect(() => {
        if (!getToken()) return;
        loadHistory();
        loadSubmissions();
        loadAnalytics();
    }, [selectedCourseId]);

    const loadCourses = async () => {
        try {
            const data = await fetchCourses();
            if (data.success) {
                setCourses(data.courses || []);
                if (data.courses.length > 0 && !selectedCourseId) {
                    setSelectedCourseId(data.courses[0].courseId);
                }
            }
        } catch (err) {
            console.error('Error loading courses:', err);
        }
    };

    const loadHistory = async () => {
        try {
            const data = await fetchHistory(selectedCourseId);
            if (data.success) {
                setHistory(data.analyses || []);
            }
        } catch (err) {
            console.error('Error loading history:', err);
        }
    };

    const loadSubmissions = async () => {
        try {
            const data = await fetchSubmissions(selectedCourseId);
            if (data.success) {
                setSubmissions(data.files || []);
            }
        } catch (err) {
            console.error('Error loading submissions:', err);
        }
    };

    const loadAnalytics = async () => {
        try {
            const data = await fetchAnalytics(selectedCourseId);
            if (data.success) {
                setAnalytics(data);
            }
        } catch (err) {
            console.error('Error loading analytics:', err);
        }
    };

    const handleFilesUpload = (newFiles: File[]) => {
        setFiles(prev => {
            const existingNames = new Set(prev.map(f => f.name));
            const uniqueNewFiles = newFiles.filter(f => !existingNames.has(f.name));
            return [...prev, ...uniqueNewFiles];
        });
        setResults([]);
        setError(null);
        setActiveAnalysisId(null);
    };

    const removeFile = (index: number) => {
        setFiles(prev => {
            const newFiles = [...prev];
            newFiles.splice(index, 1);
            return newFiles;
        });
        setResults([]);
        setError(null);
        setActiveAnalysisId(null);
    };

    const handleRunAnalysis = async () => {
        if (files.length < 2) return;

        setLoading(true);
        setResults([]);
        setError(null);
        setActiveAnalysisId(null);

        try {
            const response = await runMockAnalysis(files);
            if (response.status === 'success') {
                setResults(response.results);
                setActiveAnalysisId(response.analysisId || 'latest');
                loadHistory(); // Refresh history
            } else {
                setError(response.message || 'Analysis failed. Please try again.');
            }
        } catch (err) {
            console.error("Failed to run analysis", err);
            setError('Analysis failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const loadPastAnalysis = (pastAnalysis: any) => {
        setResults(pastAnalysis.results);
        setActiveAnalysisId(pastAnalysis.id);
        setFiles([]); // Clear pending files since we are viewing past
    };

    const handleSubmissionUpload = async (newFiles: File[]) => {
        if (!selectedCourseId) {
            alert('Please select a course first.');
            return;
        }
        setUploadingSubs(true);
        try {
            await uploadSubmissions(newFiles, selectedCourseId);
            await loadSubmissions();
            await loadAnalytics();
        } catch (err) {
            console.error('Error uploading submissions', err);
        } finally {
            setUploadingSubs(false);
        }
    };

    const handleDeleteSubmission = async (filename: string) => {
        try {
            await deleteSubmission(filename);
            await loadSubmissions();
            await loadAnalytics();
        } catch (err) {
            console.error('Error deleting submission', err);
        }
    };

    const handleCodeUpload = async (newFiles: File[]) => {
        if (!selectedCourseId) {
            alert('Please select a course first.');
            return;
        }
        setUploadingSubs(true);
        try {
            await uploadCodeSubmissions(newFiles, selectedCourseId);
            await loadSubmissions();
        } catch (err) {
            console.error('Error uploading code submissions', err);
        } finally {
            setUploadingSubs(false);
        }
    };

    const handleDeleteCodeSubmission = async (filename: string) => {
        try {
            await deleteCodeSubmission(filename);
            await loadSubmissions();
        } catch (err) {
            console.error('Error deleting code submission', err);
        }
    };



    return (
        <div className="py-8 max-w-[1400px] mx-auto w-full flex-1 flex flex-col px-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-8 bg-gray-900 border border-gray-800 p-6 rounded-2xl shadow-xl">
                <div className="flex flex-col gap-4 md:flex-row md:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-100 mb-1">
                            ASTra Platform
                        </h1>
                        <p className="text-sm text-gray-400">
                            Plagiarism & Submission Management Engine
                        </p>
                    </div>

                    <div className="flex bg-gray-950 p-1 rounded-lg border border-gray-800 ml-4">
                        <button
                            onClick={() => setActiveTab('plagiarism')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'plagiarism' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/50'}`}
                        >
                            Plagiarism Analyzer
                        </button>
                        <button
                            onClick={() => setActiveTab('submissions')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'submissions' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/50'}`}
                        >
                            Submission Manager
                        </button>
                        <button
                            onClick={() => setActiveTab('code-analysis')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${activeTab === 'code-analysis' ? 'bg-blue-600/20 text-blue-400 shadow-sm border border-blue-500/30' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/50'}`}
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                            </svg>
                            Code Analysis
                        </button>
                    </div>

                    <select
                        value={selectedCourseId}
                        onChange={(e) => setSelectedCourseId(e.target.value)}
                        className="ml-4 bg-gray-950 border border-gray-800 text-gray-200 text-sm font-medium rounded-lg focus:ring-blue-500 focus:border-blue-500 block py-2 px-3 shadow-sm outline-none"
                    >
                        <option value="">All Courses</option>
                        {courses.map(course => (
                            <option key={course.courseId} value={course.courseId}>{course.courseName} ({course.courseId})</option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-4">
                    {activeTab === 'plagiarism' && (
                        <button
                            onClick={handleRunAnalysis}
                            disabled={files.length < 2 || loading}
                            className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center shadow-sm
                ${files.length >= 2 && !loading
                                    ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20 hover:shadow-blue-500/40 transform hover:-translate-y-0.5'
                                    : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
                                }`}
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Analyzing...
                                </>
                            ) : (
                                'Run Analysis'
                            )}
                        </button>
                    )}
                </div>
            </div>

            {activeTab === 'plagiarism' ? (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start h-[calc(100vh-250px)] min-h-[600px]">
                    {/* Left Column: Upload & History */}
                    <div className="lg:col-span-1 space-y-6 h-full flex flex-col">
                        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shrink-0 shadow-lg">
                            <h2 className="text-sm font-semibold text-gray-300 mb-4 px-2 uppercase tracking-wider">New Submission</h2>
                            <FileUploader onFilesAdded={handleFilesUpload} acceptedExtensions={['.js']} acceptString=".js" label="JavaScript files" />
                            {files.length > 0 && (
                                <FileList files={files} onRemove={removeFile} />
                            )}
                            {files.length === 1 && !loading && (
                                <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                                    <p className="text-xs text-blue-400">Upload 1 more file to analyze.</p>
                                </div>
                            )}
                        </div>

                        <div className="bg-gray-900 rounded-2xl border border-gray-800 flex-1 flex flex-col overflow-hidden shadow-lg">
                            <h2 className="text-sm font-semibold text-gray-300 p-4 border-b border-gray-800 bg-gray-900/50 uppercase tracking-wider">Analysis History</h2>
                            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                                {history.length === 0 ? (
                                    <p className="text-xs text-gray-500 text-center mt-4">No past analyses found.</p>
                                ) : (
                                    history.map((h) => (
                                        <div
                                            key={h.id}
                                            onClick={() => loadPastAnalysis(h)}
                                            className={`p-3 rounded-xl border cursor-pointer transition-all hover:bg-gray-800 ${activeAnalysisId === h.id ? 'bg-gray-800 border-blue-500' : 'bg-gray-950 border-gray-800'}`}
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-xs font-semibold text-gray-300">
                                                    {new Date(h.created_at).toLocaleDateString()}
                                                </span>
                                                <span className="text-[10px] bg-gray-800 px-2 py-0.5 rounded text-gray-400">
                                                    {h.files.length} files
                                                </span>
                                            </div>
                                            <div className="text-xs text-gray-500 truncate">
                                                {h.files.slice(0, 2).join(', ')}{h.files.length > 2 ? '...' : ''}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Center Column: Results Table */}
                    <div className="lg:col-span-1.5 xl:col-span-2 bg-gray-900 rounded-2xl border border-gray-800 shadow-lg h-full p-6 flex flex-col overflow-hidden">
                        <h2 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">Similarity Results</h2>

                        <div className="flex-1 overflow-y-auto custom-scrollbar">
                            {error && (
                                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                                    <p className="text-sm text-red-400 flex items-center">{error}</p>
                                </div>
                            )}

                            {loading ? (
                                <div className="h-full flex items-center justify-center">
                                    <Loader />
                                </div>
                            ) : results.length > 0 ? (
                                <>
                                    <div className="text-gray-400 text-xs mb-4 p-3 bg-gray-800/30 rounded-lg flex items-center border border-gray-800">
                                        <svg className="w-4 h-4 mr-2 text-blue-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Click on any result row to view side-by-side AST comparison
                                    </div>
                                    <SimilarityTable
                                        results={results}
                                        onRowClick={(res) => setSelectedResult(res)}
                                    />
                                </>
                            ) : !error && (
                                <div className="h-full flex flex-col items-center justify-center text-center">
                                    <div className="p-4 bg-gray-800/50 rounded-full mb-4">
                                        <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-400 text-sm font-medium">Ready for analysis</p>
                                    <p className="text-gray-500 text-xs mt-1">Select files and hit run</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Visualization */}
                    <div className="lg:col-span-1.5 xl:col-span-1 bg-gray-900 rounded-2xl border border-gray-800 shadow-lg h-full flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-gray-800 bg-gray-900/50">
                            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Network Graph</h2>
                            <p className="text-[10px] text-gray-500 mt-1">Visualizing ≥ 60% similarity clusters</p>
                        </div>

                        <div className="flex-1 bg-gray-950 relative">
                            {loading ? (
                                <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-sm">
                                    Rendering...
                                </div>
                            ) : results.length > 0 ? (
                                <SimilarityGraph results={results} />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-sm p-6 text-center">
                                    Graph visualization will appear here after analysis
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            ) : activeTab === 'submissions' ? (
                <div className="flex flex-col gap-6">
                    {/* Total Dashboard Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl shadow-lg flex flex-col">
                            <span className="text-sm text-gray-400 font-medium mb-1">Total Submissions</span>
                            <span className="text-3xl font-bold text-gray-100">{analytics?.totalSubmissions || 0}</span>
                        </div>
                        <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl shadow-lg flex flex-col">
                            <span className="text-sm text-gray-400 font-medium mb-1">Avg Word Count</span>
                            <span className="text-3xl font-bold text-gray-100">{analytics?.averageWordCount || 0}</span>
                        </div>
                        <div className="bg-gray-900 border border-red-900/50 p-6 rounded-2xl shadow-lg flex flex-col relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <svg className="w-16 h-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <span className="text-sm text-red-400 font-medium mb-1 relative z-10">Flagged For Review</span>
                            <span className="text-3xl font-bold text-red-100 relative z-10">{analytics?.flaggedSubmissions || 0}</span>
                        </div>
                    </div>

                    <SubmissionCharts submissions={submissions} />

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        {/* Submissions Uploader */}
                        <div className="lg:col-span-1 bg-gray-900 rounded-2xl border border-gray-800 p-5 shadow-lg">
                            <h2 className="text-sm font-semibold text-gray-300 mb-4 px-2 uppercase tracking-wider">AI Analyzer Upload</h2>
                            <FileUploader onFilesAdded={handleSubmissionUpload} acceptedExtensions={['.txt', '.pdf', '.docx']} acceptString=".txt,.pdf,.docx" label="TXT, PDF, or DOCX" />
                            {uploadingSubs && (
                                <div className="mt-4 flex items-center justify-center text-sm text-gray-400 p-3 bg-gray-800/30 rounded-xl">
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Analyzing File...
                                </div>
                            )}
                        </div>

                        {/* Submissions Table */}
                        <div className="lg:col-span-3 bg-gray-900 rounded-2xl border border-gray-800 shadow-lg p-5">
                            <h2 className="text-sm font-semibold text-gray-300 mb-4 px-2 uppercase tracking-wider">Processed Submissions</h2>
                            {submissions.length === 0 && !uploadingSubs ? (
                                <div className="flex items-center justify-center text-gray-500 h-32 border border-dashed border-gray-800 rounded-xl">
                                    No submissions analyzed yet.
                                </div>
                            ) : (
                                <SubmissionTable submissions={submissions} onDelete={handleDeleteSubmission} />
                            )}
                        </div>
                    </div>
                </div>
            ) : activeTab === 'code-analysis' ? (
                <div className="flex flex-col gap-6">
                    <div className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-2xl shadow-lg flex flex-col items-start gap-2">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/20 rounded-lg">
                                <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                                </svg>
                            </div>
                            <h2 className="text-xl font-bold text-gray-100">AST Structural Plagiarism detection</h2>
                        </div>
                        <p className="text-sm text-blue-200 mt-2 max-w-3xl">
                            The Code Analysis engine parses structural patterns directly from Javascript/Typescript files (AST). Unlike standard Plagiarism Analyzers that measure textual duplicates, this structural engine detects logically swapped variables and stolen source code architectures mapped identically underneath the execution layer.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        {/* Code Uploader */}
                        <div className="lg:col-span-1 bg-gray-900 rounded-2xl border border-gray-800 p-5 shadow-lg">
                            <h2 className="text-sm font-semibold text-gray-300 mb-4 px-2 uppercase tracking-wider">AST Uploader</h2>
                            <FileUploader onFilesAdded={handleCodeUpload} acceptedExtensions={['.js', '.ts']} acceptString=".js,.ts" label="JS or TS files" />
                            {uploadingSubs && (
                                <div className="mt-4 flex items-center justify-center text-sm text-gray-400 p-3 bg-gray-800/30 rounded-xl">
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Parsing AST logic...
                                </div>
                            )}
                        </div>

                        {/* Code Table */}
                        <div className="lg:col-span-3 bg-gray-900 rounded-2xl border border-gray-800 shadow-lg p-5">
                            <h2 className="text-sm font-semibold text-gray-300 mb-4 px-2 uppercase tracking-wider">Code Logic Pool</h2>
                            {submissions.filter(s => s.type === 'code').length === 0 && !uploadingSubs ? (
                                <div className="flex items-center justify-center text-gray-500 h-32 border border-dashed border-gray-800 rounded-xl">
                                    No code files analyzed via AST yet.
                                </div>
                            ) : (
                                <CodeTable submissions={submissions} onDelete={handleDeleteCodeSubmission} />
                            )}
                        </div>
                    </div>
                </div>
            ) : null}

            {/* AST Viewer Modal */}
            {selectedResult && (
                <ASTViewer
                    result={selectedResult}
                    onClose={() => setSelectedResult(null)}
                />
            )}
        </div>
    );
}
