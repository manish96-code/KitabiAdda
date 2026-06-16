import React from 'react';
import AppLayout from '../../layouts/AppLayout';
import BookDetailView from '@/components/BookDetailView';

export default function BookDetail({ book, relatedBooks = [], combos = [] }) {
    return (
        <div className="max-w-7xl mx-auto px-4 py-8 bg-slate-50/30">
            <BookDetailView
                id={book.id}
                title={book.title}
                author={book.author}
                selling_price={book.selling_price}
                mrp={book.mrp}
                condition={book.condition}
                category_name={book.category?.name}
                stock={book.stock}
                publisher={book.publisher}
                edition={book.edition}
                publication_year={book.publication_year}
                language={book.language}
                pages={book.pages}
                isbn_10={book.isbn_10}
                isbn_13={book.isbn_13}
                weight={book.weight}
                length={book.length}
                breadth={book.breadth}
                height={book.height}
                description={book.description}
                images={book.images}
                seller={book.seller}
                relatedBooks={relatedBooks}
                combos={combos}
            />
        </div>
    );
}

BookDetail.layout = AppLayout;

