import React from 'react';
import SellerLayout from '@/layouts/SellerLayout';
import BookForm from '@/Components/BookForm';
import { Save } from 'lucide-react';

export default function Edit({ book, categories }) {
    return (
        <BookForm
            book={book}
            categories={categories}
            pageTitle={`Edit: ${book.title}`}
            pageSubtitle="Update book details or inventory."
            pageIcon={Save}
            cancelLabel="Cancel Editing"
            publishLabel="Save Changes"
        />
    );
}

Edit.layout = (page) => <SellerLayout children={page} noCard={true} />;
