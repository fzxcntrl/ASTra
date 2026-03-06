"use client";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

export default function SubmissionCharts({ submissions }: { submissions: any[] }) {
    if (!submissions || submissions.length === 0) return null;

    const wordCountData = {
        labels: submissions.map(s => s.originalName),
        datasets: [
            {
                label: 'Word Count',
                data: submissions.map(s => s.wordCount),
                backgroundColor: 'rgba(59, 130, 246, 0.5)',
                borderColor: 'rgb(59, 130, 246)',
                borderWidth: 1,
            }
        ]
    };

    const similarityData = {
        labels: submissions.map(s => s.originalName),
        datasets: [
            {
                label: 'Max Similarity (%)',
                data: submissions.map(s => {
                    let maxSim = 0;
                    if (s.similarityResults && s.similarityResults.length > 0) {
                        s.similarityResults.forEach((res: any) => {
                            const sim = parseFloat(res.similarity);
                            if (sim > maxSim) maxSim = sim;
                        });
                    }
                    return maxSim;
                }),
                backgroundColor: submissions.map(s => {
                    let maxSim = 0;
                    if (s.similarityResults && s.similarityResults.length > 0) {
                        s.similarityResults.forEach((res: any) => {
                            const sim = parseFloat(res.similarity);
                            if (sim > maxSim) maxSim = sim;
                        });
                    }
                    return maxSim > 30 ? 'rgba(239, 68, 68, 0.5)' : 'rgba(16, 185, 129, 0.5)';
                }),
                borderColor: submissions.map(s => {
                    let maxSim = 0;
                    if (s.similarityResults && s.similarityResults.length > 0) {
                        s.similarityResults.forEach((res: any) => {
                            const sim = parseFloat(res.similarity);
                            if (sim > maxSim) maxSim = sim;
                        });
                    }
                    return maxSim > 30 ? 'rgb(239, 68, 68)' : 'rgb(16, 185, 129)';
                }),
                borderWidth: 1,
            }
        ]
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top' as const,
                labels: { color: '#9ca3af' }
            }
        },
        scales: {
            y: {
                grid: { color: '#374151' },
                ticks: { color: '#9ca3af' }
            },
            x: {
                grid: { color: '#374151' },
                ticks: { color: '#9ca3af', maxRotation: 45, minRotation: 45 }
            }
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl shadow-lg">
                <h3 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">Word Count Distribution</h3>
                <Bar options={options} data={wordCountData} />
            </div>
            <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl shadow-lg">
                <h3 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wider">Similarity per Submission</h3>
                <Bar options={options} data={similarityData} />
            </div>
        </div>
    );
}
