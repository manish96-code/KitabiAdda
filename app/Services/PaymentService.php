<?php

namespace App\Services;

use Razorpay\Api\Api;
use Exception;

class PaymentService
{
    /**
     * Verify online payment with Razorpay.
     * 
     * @param string $paymentId
     * @param float $expectedAmount
     * @throws Exception
     */
    public function verifyRazorpayPayment(string $paymentId, float $expectedAmount): void
    {
        $api = new Api(config('services.razorpay.key'), config('services.razorpay.secret'));
        $payment = $api->payment->fetch($paymentId);
        
        // Razorpay amount is in paisa (divided by 100 for rupees)
        $paidAmount = $payment->amount / 100;
        
        if ($paidAmount < $expectedAmount) {
            throw new Exception('Paid amount does not match the order total.');
        }
        
        if ($payment->status !== 'captured' && $payment->status !== 'authorized') {
            throw new Exception('Payment status is not successful.');
        }
    }
}
