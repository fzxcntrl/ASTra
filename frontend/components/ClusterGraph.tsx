"use client";

import dynamic from 'next/dynamic';

const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), { ssr: false });

export default function ClusterGraph({ data }: { data: any }) {
    if (!data || !data.nodes || data.nodes.length === 0) {
        return (
            <div className="flex items-center justify-center text-gray-500 text-center p-8 h-full min-h-[400px]">
                No clusters available to graph. Run analysis on files to populate network.
            </div>
        );
    }

    return (
        <div className="w-full h-[600px] bg-gray-950 rounded-xl overflow-hidden border border-gray-800">
            <ForceGraph2D
                graphData={data}
                nodeLabel={(node: any) => `
                    <div style="background: #1f2937; padding: 10px; border-radius: 6px; border: 1px solid #374151; font-family: ui-sans-serif, system-ui, sans-serif; font-size: 12px; color: #e5e7eb; min-width: 150px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
                        <strong style="display: block; margin-bottom: 6px; font-size: 13px; color: #fff;">${node.name}</strong>
                        <div style="color: #9ca3af;">Word Count: <span style="color: #e5e7eb;">${node.wordCount}</span></div>
                        <div style="color: #9ca3af;">Highest Sim: <span style="color: ${node.highestSimilarity > 30 ? '#ef4444' : '#10b981'};">${node.highestSimilarity}%</span></div>
                    </div>
                `}
                nodeColor={(node: any) => node.highestSimilarity > 30 ? '#ef4444' : '#3b82f6'}
                nodeRelSize={6}
                linkColor={(link: any) => link.value > 50 ? '#ef4444' : '#f97316'}
                linkWidth={(link: any) => link.value > 50 ? 3 : 1.5}
                linkDirectionalArrowLength={3.5}
                linkDirectionalArrowRelPos={1}
                backgroundColor="#030712"
            />
        </div>
    );
}
