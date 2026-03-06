import { SimilarityResult } from '@/types/analysis';

interface SimilarityTableProps {
    results: SimilarityResult[];
    onRowClick?: (result: SimilarityResult) => void;
}

export default function SimilarityTable({ results, onRowClick }: SimilarityTableProps) {
    if (!results || results.length === 0) return null;

    return (
        <div className="w-full">
            <h3 className="text-lg font-semibold text-gray-200 mb-4 px-1">
                Analysis Results
            </h3>
            <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900 shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-gray-950/50 border-b border-gray-800 text-gray-400">
                            <tr>
                                <th className="px-6 py-4 font-medium">File A</th>
                                <th className="px-6 py-4 font-medium">File B</th>
                                <th className="px-6 py-4 font-medium">Similarity %</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {results.map((result, index) => {
                                const isFlagged = result.similarity >= 70;

                                return (
                                    <tr
                                        key={index}
                                        onClick={() => onRowClick && onRowClick(result)}
                                        className="hover:bg-gray-800/40 transition-colors cursor-pointer"
                                    >
                                        <td className="px-6 py-4 text-gray-300 font-mono text-xs">{result.fileA}</td>
                                        <td className="px-6 py-4 text-gray-300 font-mono text-xs">{result.fileB}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <span className={`font-semibold ${isFlagged ? 'text-red-400' : 'text-gray-300'}`}>
                                                    {result.similarity}%
                                                </span>
                                                <div className="w-24 h-1.5 ml-3 bg-gray-800 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${isFlagged ? 'bg-red-500' : 'bg-green-500'}`}
                                                        style={{ width: `${result.similarity}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {isFlagged ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-500 border border-red-500/20">
                                                    FLAGGED
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-500 border border-green-500/20">
                                                    OK
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
