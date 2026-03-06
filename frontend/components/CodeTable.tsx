"use client";

import { Download, Trash2 } from 'lucide-react';

interface CodeSubmission {
    filename: string;
    originalName: string;
    size: string;
    uploadTime: string;
    astSimilarity?: Array<{
        comparedWith: string;
        similarity: number;
        flag: string;
    }>;
}

interface CodeTableProps {
    submissions: CodeSubmission[];
    onDelete: (filename: string) => void;
}

export default function CodeTable({ submissions, onDelete }: CodeTableProps) {
    if (!submissions || submissions.length === 0) return null;

    // Filter only code types if mixed, though we do it in parent usually
    const codeSubs = submissions.filter((s: any) => s.type === 'code');

    if (codeSubs.length === 0) return null;

    return (
        <div className="w-full mt-6">
            <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900 shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-gray-950/50 border-b border-gray-800 text-gray-400">
                            <tr>
                                <th className="px-6 py-4 font-medium">File</th>
                                <th className="px-6 py-4 font-medium">Size</th>
                                <th className="px-6 py-4 font-medium">Upload Time</th>
                                <th className="px-6 py-4 font-medium">Structural Similarity</th>
                                <th className="px-6 py-4 font-medium text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {codeSubs.map((sub, index) => (
                                <tr key={index} className="hover:bg-gray-800/40 transition-colors">
                                    <td className="px-6 py-4 text-gray-300 font-medium font-mono text-xs">
                                        {sub.originalName}
                                    </td>
                                    <td className="px-6 py-4 text-gray-400">{sub.size}</td>
                                    <td className="px-6 py-4 text-gray-400">
                                        {new Date(sub.uploadTime).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        {sub.astSimilarity && sub.astSimilarity.length > 0 ? (
                                            <div className="flex flex-col gap-1 max-h-24 overflow-y-auto pr-2 custom-scrollbar">
                                                {sub.astSimilarity.map((res, i) => {
                                                    const isHigh = res.similarity > 60;
                                                    return (
                                                        <div key={i} className={`text-xs p-1.5 rounded-md ${isHigh ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-gray-800/30 text-gray-400'}`}>
                                                            <span className="font-semibold">{res.similarity}%</span> similar to {/* */}
                                                            <span className="truncate inline-block max-w-[150px] align-bottom ml-1 font-mono" title={res.comparedWith}>{res.comparedWith}</span>
                                                            {isHigh && <span className="ml-1" title="High Similarity">⚠️</span>}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <span className="text-gray-600 text-xs italic">No structural matches</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-3">
                                            <a
                                                href={`http://localhost:5001/uploads/code/${sub.filename}`}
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
