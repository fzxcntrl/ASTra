"use client";

import { useState, useCallback } from 'react';

interface FileUploaderProps {
    onFilesAdded: (files: File[]) => void;
    acceptedExtensions?: string[];
    acceptString?: string;
    label?: string;
}

export default function FileUploader({
    onFilesAdded,
    acceptedExtensions = ['.js'],
    acceptString = ".js",
    label = "JavaScript files"
}: FileUploaderProps) {
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const droppedFiles = Array.from(e.dataTransfer.files).filter(
                file => acceptedExtensions.some(ext => file.name.toLowerCase().endsWith(ext))
            );
            if (droppedFiles.length > 0) {
                onFilesAdded(droppedFiles);
            }
        }
    }, [onFilesAdded, acceptedExtensions]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const selectedFiles = Array.from(e.target.files).filter(
                file => acceptedExtensions.some(ext => file.name.toLowerCase().endsWith(ext))
            );
            if (selectedFiles.length > 0) {
                onFilesAdded(selectedFiles);
            }
        }
    };

    return (
        <div className="w-full">
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer bg-gray-900 group
          ${isDragging
                        ? 'border-blue-500 bg-blue-500/10'
                        : 'border-gray-800 hover:border-blue-500/50 hover:bg-gray-800'}`}
            >
                <input
                    type="file"
                    multiple
                    accept={acceptString}
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="pointer-events-none flex flex-col items-center justify-center">
                    <div className={`p-4 rounded-full mb-4 transition-colors ${isDragging ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-800 text-gray-400 group-hover:text-blue-400 group-hover:bg-blue-500/10'}`}>
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                    </div>
                    <p className="text-lg font-medium text-gray-200 mb-2">
                        Drag & Drop {label} here
                    </p>
                    <p className="text-sm text-gray-500">
                        or click to upload
                    </p>
                </div>
            </div>
        </div>
    );
}
