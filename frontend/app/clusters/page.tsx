"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchClusters } from '@/services/api';
import Navbar from '@/components/Navbar';
import ClusterGraph from '@/components/ClusterGraph';
import { getToken } from '@/services/auth';
import Loader from '@/components/Loader';

export default function ClustersPage() {
    const router = useRouter();
    const [graphData, setGraphData] = useState<any>({ nodes: [], links: [] });
    const [clustersList, setClustersList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!getToken()) {
            router.push('/login');
            return;
        }
        loadClusterData();
    }, [router]);

    const loadClusterData = async () => {
        try {
            const data = await fetchClusters();
            if (data.success) {
                setGraphData({ nodes: data.nodes, links: data.links });
                setClustersList(data.clusters || []);
            }
        } catch (err) {
            console.error('Error loading clusters:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 flex flex-col">
            <Navbar />
            <main className="flex-1 py-8 max-w-[1400px] mx-auto w-full px-4 flex flex-col">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-100 mb-1">Similarity Clusters</h1>
                    <p className="text-sm text-gray-400">Network visualization of interconnected plagiarism groups.</p>
                </div>

                {loading ? (
                    <div className="flex-1 flex items-center justify-center">
                        <Loader />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1">
                        <div className="lg:col-span-3 bg-gray-900 rounded-2xl border border-gray-800 shadow-xl overflow-hidden flex flex-col relative">
                            <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 bg-gray-900/80 p-3 rounded-lg border border-gray-800 backdrop-blur-sm pointer-events-none">
                                <span className="text-xs font-medium text-gray-300">Edge Legend</span>
                                <div className="flex items-center gap-2 text-xs text-gray-400">
                                    <div className="w-4 h-1 bg-red-500 rounded-full"></div> &gt; 50% Similarity
                                </div>
                                <div className="flex items-center gap-2 text-xs text-gray-400">
                                    <div className="w-4 h-1 bg-orange-500 rounded-full"></div> 30% - 50% Similarity
                                </div>
                            </div>
                            <ClusterGraph data={graphData} />
                        </div>

                        <div className="lg:col-span-1 flex flex-col gap-6">
                            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5 shadow-lg flex-1 overflow-hidden flex flex-col">
                                <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4 border-b border-gray-800 pb-3">Detected Clusters</h2>
                                <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4">
                                    {clustersList.length === 0 ? (
                                        <p className="text-sm text-gray-500">No clusters detected.</p>
                                    ) : (
                                        clustersList.map((cluster) => (
                                            <div key={cluster.clusterId} className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
                                                <h3 className="text-sm font-bold text-gray-200 mb-2">Cluster {cluster.clusterId}</h3>
                                                <ul className="text-xs text-gray-400 space-y-1 pl-2 border-l-2 border-gray-700">
                                                    {cluster.files.map((file: string, i: number) => (
                                                        <li key={i}>{file}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
