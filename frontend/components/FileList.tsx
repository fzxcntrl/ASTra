interface FileListProps {
    files: File[];
    onRemove: (index: number) => void;
}

export default function FileList({ files, onRemove }: FileListProps) {
    if (files.length === 0) return null;

    return (
        <div className="mt-8">
            <h3 className="text-sm font-medium text-gray-400 mb-4 px-1">
                Uploaded Files ({files.length})
            </h3>
            <ul className="space-y-3">
                {files.map((file, index) => (
                    <li
                        key={`${file.name}-${index}`}
                        className="flex items-center p-4 bg-gray-900 rounded-xl border border-gray-800 text-sm shadow-sm group hover:border-gray-700 transition-colors"
                    >
                        <svg className="w-5 h-5 mr-3 text-blue-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="truncate flex-1 text-gray-300 pr-4">{file.name}</span>
                        <span className="text-xs text-gray-500 w-20 text-right">
                            {(file.size / 1024).toFixed(1)} KB
                        </span>
                        <button
                            onClick={() => onRemove(index)}
                            className="ml-4 p-1.5 text-gray-600 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-colors focus:outline-none"
                            title="Remove file"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
