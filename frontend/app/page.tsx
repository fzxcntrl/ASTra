import Link from 'next/link';

export default function Home() {
    return (
        <div className="flex flex-col items-center justify-center py-20 text-center flex-1">
            <div className="inline-flex items-center justify-center px-3 py-1 mb-8 text-xs font-medium tracking-wide text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-full">
                v1.0.0 Now Available
            </div>
            <h1 className="text-6xl md:text-7xl font-extrabold tracking-tight text-white mb-6">
                ASTra
            </h1>
            <h2 className="text-xl md:text-2xl font-medium text-gray-300 mb-6">
                AST-Based JavaScript Plagiarism Detection Platform
            </h2>
            <p className="max-w-2xl text-lg text-gray-400 mb-10 leading-relaxed">
                Upload programming submissions and detect structural code similarity using Abstract Syntax Tree analysis.
            </p>
            <Link
                href="/dashboard"
                className="px-8 py-4 bg-gray-100 hover:bg-white text-gray-950 font-semibold rounded-xl transition-all shadow-xl shadow-white/5 flex items-center group"
            >
                <span>Open Dashboard</span>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                </svg>
            </Link>
        </div>
    );
}
