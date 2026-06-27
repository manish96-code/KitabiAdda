import React from 'react';
import AppLayout from '../../layouts/AppLayout';
import BookDetailView from '@/components/BookDetailView';

export default function BookDetail({ book, relatedBooks = [], categoryPath = [] }) {
    return (
        <div className="max-w-7xl mx-auto px-4 py-8 bg-transparent">
            <BookDetailView
                book={book}
                relatedBooks={relatedBooks}
                categoryPath={categoryPath}
            />
        </div>
    );
}

BookDetail.layout = AppLayout;

