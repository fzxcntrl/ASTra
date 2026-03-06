// services/astService.js
import parser from '@babel/parser';
import _traverse from '@babel/traverse';

// Deal with babel traverse default export weirdness in ESM
const traverse = _traverse.default || _traverse;

/**
 * Parses JS code and extracts simplified structural sequence
 * @param {string} code JS code input
 * @returns {string[]} Array of node type names sequence
 */
export const extractASTSequence = (code) => {
    try {
        const ast = parser.parse(code, {
            sourceType: "module",
            plugins: ["typescript", "jsx"]
        });

        const sequence = [];

        traverse(ast, {
            FunctionDeclaration(path) { sequence.push("FunctionDeclaration"); },
            ArrowFunctionExpression(path) { sequence.push("FunctionDeclaration"); },
            FunctionExpression(path) { sequence.push("FunctionDeclaration"); },
            ForStatement(path) { sequence.push("LoopStatement"); },
            WhileStatement(path) { sequence.push("LoopStatement"); },
            DoWhileStatement(path) { sequence.push("LoopStatement"); },
            ForInStatement(path) { sequence.push("LoopStatement"); },
            ForOfStatement(path) { sequence.push("LoopStatement"); },
            IfStatement(path) { sequence.push("ConditionalStatement"); },
            SwitchStatement(path) { sequence.push("ConditionalStatement"); },
            ReturnStatement(path) { sequence.push("ReturnStatement"); },
            TryStatement(path) { sequence.push("TryStatement"); },
            ThrowStatement(path) { sequence.push("ThrowStatement"); },
        });

        return sequence;
    } catch (err) {
        console.error("AST Parsing Error:", err.message);
        return [];
    }
};
