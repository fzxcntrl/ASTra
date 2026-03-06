import parser from '@babel/parser';

export const parseCodeToAST = (code) => {
    try {
        const ast = parser.parse(code, {
            sourceType: "module",
            plugins: [
                "jsx",
                "typescript",
                "classProperties"
            ]
        });
        return ast;
    } catch (error) {
        console.error("Error parsing code to AST:", error);
        // Return an empty structure if parsing fails, or could throw to handle elsewhere
        return { type: "File", program: { type: "Program", body: [] } };
    }
};
