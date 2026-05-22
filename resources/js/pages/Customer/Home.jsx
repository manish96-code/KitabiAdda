import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { BookOpenCheck } from 'lucide-react';
import Header from '@/components/Header';
import AppLayout from '../../layouts/AppLayout';

const Home = () => {
    const { appName } = usePage().props;
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <div className="min-h-screen bg-background font-sans text-foreground">

            {/* Hero Showcase / Body Content */}
            <main className="mx-auto flex max-w-4xl flex-col items-center justify-center px-4 py-20 text-center">
                <div className="mb-6 inline-flex items-center gap-1.5 rounded border border-border bg-slate-100 px-2.5 py-1 text-xs font-semibold text-secondary">
                    <BookOpenCheck className="h-3.5 w-3.5 text-primary" />
                    Welcome to the Bookstore Hub
                </div>
                <h1 className="text-3xl leading-tight font-bold tracking-tight text-foreground sm:text-5xl">
                    Find your next favorite story at{' '}
                    <span className="text-primary">
                        {appName === 'KitabiAdda' ? (
                            <>
                                Kitabi<span className="font-semibold text-secondary">Adda</span>
                            </>
                        ) : appName}
                    </span>
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-relaxed font-normal text-secondary sm:text-base">
                    Explore thousands of handpicked titles, bestsellers, and
                    timeless classics. Connect with fellow bibliophiles in our
                    growing community.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <button className="rounded-md bg-primary px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors duration-150 hover:opacity-90">
                        Browse Books
                    </button>
                    <button className="rounded-md border border-border bg-white px-5 py-2.5 text-xs font-semibold text-secondary transition-colors duration-150 hover:bg-slate-100">
                        Our Story
                    </button>
                </div>
            </main>
        </div>
    );
};

Home.layout = AppLayout;

export default Home;
