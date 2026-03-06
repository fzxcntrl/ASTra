export default function Loader() {
    return (
        <div className="flex flex-col items-center justify-center py-16 space-y-6">
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-gray-800 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-gray-400 font-medium animate-pulse">
                Analyzing AST structure...
            </p>
        </div>
    );
}
