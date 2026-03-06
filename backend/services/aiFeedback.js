/**
 * Generates automated AI feedback based on submission metrics.
 * 
 * @param {number} wordCount 
 * @param {string} readingTime 
 * @param {number} maxSimilarity - The highest similarity percentage found for this document
 * @returns {string} The generated feedback paragraph
 */
export const generateFeedback = (wordCount, readingTime, maxSimilarity) => {
    let feedbackParts = [];

    // Length analysis
    if (wordCount < 500) {
        feedbackParts.push("The assignment is very short and may lack sufficient detail.");
    } else if (wordCount <= 1500) {
        feedbackParts.push("The assignment length is appropriate for evaluation.");
    } else {
        feedbackParts.push("The assignment is detailed and extensive.");
    }

    // Similarity analysis
    if (maxSimilarity > 30) {
        feedbackParts.push("However, it shows significant similarity with another submission and may require manual plagiarism review.");
    } else {
        feedbackParts.push("The document appears mostly original based on similarity analysis.");
    }

    return feedbackParts.join(' ');
};
