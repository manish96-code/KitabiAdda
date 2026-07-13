import React from 'react';
import SellerLayout from '@/layouts/SellerLayout';
import BookForm from '@/components/BookForm';
import { BookOpen } from 'lucide-react';

export default function Create({ categories }) {
    return (
        <BookForm
            categories={categories}
            pageTitle="List a New Book"
            pageSubtitle="Add a new physical book to your digital storefront."
            pageIcon={BookOpen}
            cancelLabel="Back to Books"
            publishLabel="Publish Book"
        />
    );
}

Create.layout = (page) => <SellerLayout children={page} noCard={true} />;
