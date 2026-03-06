/**
 * @param {string[]} seq1
 * @param {string[]} seq2
 * @returns {number} The similarity score from 0 to 100
 */
export const calculateASTSimilarity = (seq1, seq2) => {
    if (!seq1 || !seq2 || seq1.length === 0 || seq2.length === 0) return 0;

    const m = seq1.length;
    const n = seq2.length;
    const dp = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (seq1[i - 1] === seq2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }

    const lcsLength = dp[m][n];
    const maxLength = Math.max(m, n);

    if (maxLength === 0) return 0;

    return Math.round((lcsLength / maxLength) * 100);
};
