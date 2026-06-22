import React from 'react';
import { Head } from '@inertiajs/react';
import OrderInvoice from '../../components/OrderInvoice';

export default function OrderInvoicePage({ order }) {
    return (
        <>
            <Head title={`Invoice - Order #${order.order_number}`} />
            <OrderInvoice order={order} />
        </>
    );
}
