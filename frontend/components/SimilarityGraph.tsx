"use client";

import { useMemo } from 'react';
import ReactFlow, {
    Background,
    Controls,
    Edge,
    Node,
    MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { SimilarityResult } from '@/types/analysis';

interface SimilarityGraphProps {
    results: SimilarityResult[];
}

export default function SimilarityGraph({ results }: SimilarityGraphProps) {
    const { nodes, edges } = useMemo(() => {
        // 1. Find all unique files
        const fileSet = new Set<string>();
        results.forEach(r => {
            fileSet.add(r.fileA);
            fileSet.add(r.fileB);
        });

        const fileArray = Array.from(fileSet);

        // 2. Create nodes (positioned in a circle for simple auto-layout)
        const newNodes: Node[] = fileArray.map((filename, index) => {
            const angle = (index / fileArray.length) * 2 * Math.PI;
            const radius = 150;
            return {
                id: filename,
                data: { label: filename },
                position: {
                    x: 250 + radius * Math.cos(angle),
                    y: 250 + radius * Math.sin(angle)
                },
                style: {
                    background: '#1f2937',
                    color: '#e5e7eb',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    padding: '10px',
                    fontSize: '12px',
                    fontWeight: '500',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }
            };
        });

        // 3. Create edges for similarity >= 60
        const newEdges: Edge[] = [];
        results.forEach((r, i) => {
            if (r.similarity >= 60) {
                const isFlagged = r.similarity >= 70;
                newEdges.push({
                    id: `e-${i}`,
                    source: r.fileA,
                    target: r.fileB,
                    label: `${r.similarity}%`,
                    labelStyle: { fill: isFlagged ? '#ef4444' : '#eab308', fontWeight: 700 },
                    labelBgStyle: { fill: '#111827' },
                    style: {
                        stroke: isFlagged ? '#ef4444' : '#eab308',
                        strokeWidth: isFlagged ? 3 : 2,
                    },
                    markerEnd: {
                        type: MarkerType.ArrowClosed,
                        color: isFlagged ? '#ef4444' : '#eab308',
                    },
                    animated: isFlagged
                });
            }
        });

        return { nodes: newNodes, edges: newEdges };
    }, [results]);

    if (nodes.length === 0) {
        return (
            <div className="h-full w-full flex items-center justify-center text-gray-500 text-sm">
                No significant similarities detected.
            </div>
        );
    }

    return (
        <div className="h-full w-full rounded-xl overflow-hidden bg-gray-950 border border-gray-800">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                fitView
                attributionPosition="bottom-right"
            >
                <Background gap={16} size={1} color="#374151" />
                <Controls showInteractive={false} className="bg-gray-900 border-gray-800 fill-gray-400" />
            </ReactFlow>
        </div>
    );
}
