"use client";

import { Download, Trash2 } from 'lucide-react';

interface Submission {
    filename: string;
    originalName: string;
    size: string;
    uploadTime: string;
    wordCount: number;
    paragraphs: number;
    readingTime: string;
    similarityResults?: Array<{
        comparedWith: string;
        similarity: string;
        flag: string;
    }>;
    aiFeedback?: string;
}

interface SubmissionTableProps {
    submissions: Submission[];
    onDelete: (filename: string) => void;
}

export default function SubmissionTable({ submissions, onDelete }: SubmissionTableProps) {
    if (!submissions || submissions.length === 0) return null;

    return (
        <div className="w-full mt-6">
            <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900 shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-gray-950/50 border-b border-gray-800 text-gray-400">
                            <tr>
                                <th className="px-6 py-4 font-medium">File Name</th>
                                <th className="px-6 py-4 font-medium">Size</th>
                                <th className="px-6 py-4 font-medium">Upload Time</th>
                                <th className="px-6 py-4 font-medium">Word Count</th>
                                <th className="px-6 py-4 font-medium">Reading Time</th>
                                <th className="px-6 py-4 font-medium">Similarity Check</th>
                                <th className="px-6 py-4 font-medium">AI Feedback</th>
                                <th className="px-6 py-4 font-medium text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {submissions.map((sub, index) => (
                                <tr key={index} className="hover:bg-gray-800/40 transition-colors">
                                    <td className="px-6 py-4 text-gray-300 font-medium">
                                        {sub.originalName}
                                    </td>
                                    <td className="px-6 py-4 text-gray-400">{sub.size}</td>
                                    <td className="px-6 py-4 text-gray-400">
                                        {new Date(sub.uploadTime).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 text-gray-300">{sub.wordCount.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-gray-300 bg-gray-950/30">
                                        <span className="text-blue-400 font-medium">{sub.readingTime}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {sub.similarityResults && sub.similarityResults.length > 0 ? (
                                            <div className="flex flex-col gap-1 max-h-24 overflow-y-auto pr-2 custom-scrollbar">
                                                {sub.similarityResults.map((res, i) => {
                                                    const isHigh = parseFloat(res.similarity) > 30;
                                                    return (
                                                        <div key={i} className={`text-xs p-1.5 rounded-md ${isHigh ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-gray-800/30 text-gray-400'}`}>
                                                            <span className="font-semibold">{res.similarity}</span> similar with {/* */}
                                                            <span className="truncate inline-block max-w-[150px] align-bottom ml-1" title={res.comparedWith}>{res.comparedWith}</span>
                                                            {isHigh && <span className="ml-1" title="Possible Plagiarism">⚠️</span>}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <span className="text-gray-600 text-xs italic">No matches</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {sub.aiFeedback ? (
                                            <div className="max-w-[250px] whitespace-normal bg-blue-900/20 border border-blue-900/40 p-2.5 rounded-lg">
                                                <p className="text-[11px] leading-relaxed text-blue-200">
                                                    {sub.aiFeedback}
                                                </p>
                                            </div>
                                        ) : (
                                            <span className="text-gray-600 text-xs italic">Pending</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-3">
                                            <a
                                                href={`http://localhost:5001/uploads/${sub.filename}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-gray-400 hover:text-white transition-colors p-1"
                                                title="Download"
                                            >
                                                <Download size={18} />
                                            </a>
                                            <button
                                                onClick={() => onDelete(sub.filename)}
                                                className="text-gray-400 hover:text-red-400 transition-colors p-1"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
