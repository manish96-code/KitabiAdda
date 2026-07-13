import React from 'react';
import SellerLayout from '@/layouts/SellerLayout';
import BookDetailASCard from '@/components/BookDetailASCard';

export default function Show({ book }) {
    return (
        <BookDetailASCard 
            book={book} 
            backUrl={route('seller.books.index')} 
            backLabel="Back to Book List"
            editUrl={route('seller.books.edit', book.id)}
            showSellerInfo={false}
            theme="seller"
        />
    );
}

Show.layout = (page) => <SellerLayout children={page} noCard={true} />;
