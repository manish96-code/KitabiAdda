import React from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import BookDetailASCard from '@/Components/BookDetailASCard';

export default function BookShow({ book, reviews = [] }) {
    return (
        <BookDetailASCard 
            book={book} 
            backUrl={route('admin.books')} 
            backLabel="Back to Book List"
            showSellerInfo={true}
            theme="admin"
            reviews={reviews}
        />
    );
}

BookShow.layout = AdminLayout;

