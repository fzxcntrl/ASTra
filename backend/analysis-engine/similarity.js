export const calculateSimilarity = (ast1, ast2) => {
    const nodesA = extractNodeTypes(ast1);
    const nodesB = extractNodeTypes(ast2);

    if (nodesA.size === 0 && nodesB.size === 0) return 0;

    // Use Jaccard Similarity on multiset (count based, or simpler set based. The spec didn't specify, doing simple type counting for structural)
    // Actually, Jaccard similarity is typically intersection over union. Let's use multisets.
    const countsA = getNodeCounts(nodesA);
    const countsB = getNodeCounts(nodesB);

    let intersection = 0;
    let union = 0;

    const allTypes = new Set([...Object.keys(countsA), ...Object.keys(countsB)]);

    allTypes.forEach(type => {
        const countA = countsA[type] || 0;
        const countB = countsB[type] || 0;
        intersection += Math.min(countA, countB);
        union += Math.max(countA, countB);
    });

    if (union === 0) return 0;

    const similarity = (intersection / union) * 100;

    // Return rounded percentage
    return Math.round(similarity);
};

// Extractor function to just get flat array of node types
const extractNodeTypes = (ast) => {
    const types = [];

    const traverse = (node) => {
        if (!node || typeof node !== 'object') return;

        if (node.type) {
            types.push(node.type);
        }

        for (const key in node) {
            if (node.hasOwnProperty(key)) {
                const child = node[key];
                if (Array.isArray(child)) {
                    child.forEach(c => traverse(c));
                } else if (typeof child === 'object') {
                    traverse(child);
                }
            }
        }
    };

    traverse(ast);
    return types;
};

const getNodeCounts = (typesArray) => {
    const counts = {};
    for (const type of typesArray) {
        counts[type] = (counts[type] || 0) + 1;
    }
    return counts;
};
