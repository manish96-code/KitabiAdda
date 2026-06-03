import React from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import BookDetailView from '@/Components/BookDetailView';

export default function BookShow({ book }) {
    return (
        <BookDetailView 
            book={book} 
            backUrl={route('admin.books')} 
            backLabel="Back to Book List"
            showSellerInfo={true}
            theme="admin"
        />
    );
}

BookShow.layout = AdminLayout;

