"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { getToken, logout } from '@/services/auth';

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    // Watch for token changes and current route to update login state
    useEffect(() => {
        setIsLoggedIn(!!getToken());
    }, [pathname]);

    const handleLogout = () => {
        logout();
        setIsLoggedIn(false);
        router.push('/login');
    };

    return (
        <nav className="sticky top-0 z-50 bg-gray-950/80 backdrop-blur-md border-b border-gray-800">
            <div className="container mx-auto px-6 h-14 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-500 rounded-md flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                        </svg>
                    </div>
                    <Link href="/" className="text-lg font-bold tracking-tight text-gray-100 flex items-center">
                        ASTra
                    </Link>
                </div>

                <div className="flex items-center gap-6">
                    {isLoggedIn && (
                        <>
                            <Link
                                href="/dashboard"
                                className={`text-sm font-medium transition-colors ${pathname === '/dashboard' ? 'text-gray-100' : 'text-gray-400 hover:text-gray-200'}`}
                            >
                                Dashboard
                            </Link>
                            <Link
                                href="/clusters"
                                className={`text-sm font-medium transition-colors ${pathname === '/clusters' ? 'text-gray-100' : 'text-gray-400 hover:text-gray-200'}`}
                            >
                                Clusters
                            </Link>
                        </>
                    )}

                    {isLoggedIn ? (
                        <button
                            onClick={handleLogout}
                            className="text-sm font-medium text-red-400 hover:text-red-300 transition-colors"
                        >
                            Logout
                        </button>
                    ) : (
                        <Link
                            href="/login"
                            className="text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
                        >
                            Log In
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
