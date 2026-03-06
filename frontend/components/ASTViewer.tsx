"use client";

import { SimilarityResult } from '@/types/analysis';
import { X } from 'lucide-react';

interface ASTViewerProps {
    result: SimilarityResult | null;
    onClose: () => void;
}

export default function ASTViewer({ result, onClose }: ASTViewerProps) {
    if (!result) return null;

    // Mocked AST structure rendering to demonstrate the tool capabilities
    const renderMockAST = (filename: string, emphasizeNode = false) => {
        return (
            <div className="font-mono text-xs text-gray-400 space-y-2">
                <div className="text-gray-300">File</div>
                <div className="pl-4">
                    <div className="text-blue-400">Program</div>
                    <div className="pl-4 border-l border-gray-800 ml-1 py-1">
                        <div className="pl-3">
                            <span className="text-purple-400">VariableDeclaration</span>
                            <span className="text-gray-500 ml-2">kind: "const"</span>
                        </div>
                        <div className="pl-6 mt-1">
                            <span className="text-yellow-300">VariableDeclarator</span>
                        </div>
                        <div className="pl-9 mt-1">
                            <span className="text-blue-300">Identifier</span>
                            <span className="text-gray-200 ml-2">name: "calculateTotal"</span>
                        </div>

                        <div className={`pl-3 mt-4 ${emphasizeNode ? 'bg-red-500/10 border-l-2 border-red-500 -ml-[1px]' : ''}`}>
                            <span className="text-purple-400">FunctionDeclaration</span>
                        </div>
                        <div className={`pl-6 mt-1 ${emphasizeNode ? 'bg-red-500/10 border-l-2 border-red-500 -ml-[1px]' : ''}`}>
                            <span className="text-blue-300">Identifier</span>
                            <span className="text-gray-200 ml-2">name: "process"</span>
                        </div>
                        <div className={`pl-6 mt-1 ${emphasizeNode ? 'bg-red-500/10 border-l-2 border-red-500 -ml-[1px]' : ''}`}>
                            <span className="text-yellow-300">BlockStatement</span>
                        </div>
                        <div className="pl-9 mt-1">
                            <span className="text-purple-400">ReturnStatement</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-5xl bg-gray-950 border border-gray-800 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-900/50 rounded-t-2xl">
                    <div>
                        <h2 className="text-lg font-bold text-gray-100 flex items-center gap-3">
                            AST Structure Comparison
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${result.similarity >= 70 ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
                                {result.similarity}% Match
                            </span>
                        </h2>
                        <p className="text-xs text-gray-500 mt-1">
                            Analyzing structural node patterns between {result.fileA} and {result.fileB}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content Panels */}
                <div className="flex flex-1 overflow-hidden min-h-[500px]">
                    {/* File A */}
                    <div className="w-1/2 border-r border-gray-800 flex flex-col bg-gray-950">
                        <div className="px-4 py-2 border-b border-gray-800 bg-gray-900/80 font-mono text-sm text-gray-300 flex justify-between items-center">
                            <span>{result.fileA}</span>
                            <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">Source</span>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                            {renderMockAST(result.fileA, result.similarity >= 70)}
                        </div>
                    </div>

                    {/* File B */}
                    <div className="w-1/2 flex flex-col bg-gray-950">
                        <div className="px-4 py-2 border-b border-gray-800 bg-gray-900/80 font-mono text-sm text-gray-300 flex justify-between items-center">
                            <span>{result.fileB}</span>
                            <span className="text-xs text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">Target</span>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                            {renderMockAST(result.fileB, result.similarity >= 70)}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
