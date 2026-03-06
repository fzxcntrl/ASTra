import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const JSON_FILE = path.join(__dirname, '../uploads/uploads.json');

export const getClusters = (teacherId, courseId) => {
    try {
        if (!fs.existsSync(JSON_FILE)) {
            return { clusters: [], nodes: [], links: [] };
        }

        let data = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));

        if (teacherId) {
            data = data.filter(d => d.teacherId === teacherId);
        }
        if (courseId) {
            data = data.filter(d => d.courseId === courseId);
        }

        if (data.length === 0) {
            return { clusters: [], nodes: [], links: [] };
        }

        const nodes = [];
        const links = [];
        const adjList = new Map();

        // Initialize adjacency list & nodes
        data.forEach(sub => {
            adjList.set(sub.originalName, []);
            let maxSim = 0;
            if (sub.similarityResults) {
                sub.similarityResults.forEach(res => {
                    const sim = parseFloat(res.similarity);
                    if (sim > maxSim) maxSim = sim;
                });
            }
            nodes.push({
                id: sub.originalName,
                name: sub.originalName,
                wordCount: sub.wordCount || 0,
                highestSimilarity: maxSim
            });
        });

        // Build edges
        data.forEach(sub => {
            if (sub.similarityResults && sub.similarityResults.length > 0) {
                sub.similarityResults.forEach(res => {
                    const sim = parseFloat(res.similarity);
                    if (sim >= 30) {
                        // Avoid duplicates if a->b and b->a both exist
                        const source = sub.originalName;
                        const target = res.comparedWith;

                        // Check if reverse link exists
                        const existingLink = links.find(l =>
                            (l.source === source && l.target === target) ||
                            (l.source === target && l.target === source)
                        );

                        if (!existingLink && adjList.has(target)) {
                            links.push({
                                source,
                                target,
                                value: sim
                            });
                            adjList.get(source).push(target);
                            adjList.get(target).push(source);
                        }
                    }
                });
            }
        });

        // DFS for clustering
        const visited = new Set();
        const clusters = [];
        let clusterId = 1;

        const dfs = (node, currentCluster) => {
            visited.add(node);
            currentCluster.push(node);
            const neighbors = adjList.get(node) || [];
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor)) {
                    dfs(neighbor, currentCluster);
                }
            }
        };

        for (const [node] of adjList) {
            if (!visited.has(node)) {
                const currentCluster = [];
                dfs(node, currentCluster);
                // Only groups of 1 or more technically, but typical clustering groups >= 2 are interesting
                clusters.push({
                    clusterId: clusterId++,
                    files: currentCluster
                });
            }
        }

        return { clusters, nodes, links };
    } catch (err) {
        console.error("Error generating clusters:", err);
        throw err;
    }
};
