<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Seller;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    /**
     * Display the Admin Dashboard.
     */
    public function dashboard()
    {
        $totalSellers = Seller::count();
        $pendingSellers = Seller::where('status', 'pending')->count();
        $verifiedSellers = Seller::where('status', 'approved')->count();
        $totalCustomers = User::where('role', 'customer')->count();

        return inertia('Admin/Dashboard', [
            'dbStats' => [
                'totalSellers' => $totalSellers,
                'pendingSellers' => $pendingSellers,
                'verifiedSellers' => $verifiedSellers,
                'totalCustomers' => $totalCustomers,
            ]
        ]);
    }

    /**
     * Display the list of Sellers.
     */
    public function sellers()
    {
        $sellers = Seller::with('user')->latest()->get();

        return inertia('Admin/Sellers', [
            'sellers' => $sellers
        ]);
    }

    /**
     * Display the list of Customers.
     */
    public function customers()
    {
        $customers = User::where('role', 'customer')->latest()->get();

        return inertia('Admin/Customers', [
            'customers' => $customers
        ]);
    }

    /**
     * Update verification status of a Seller.
     */
    public function updateSellerStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:approved,rejected,pending'
        ]);

        $seller = Seller::findOrFail($id);
        $seller->update([
            'status' => $request->status
        ]);

        return back()->with('success', 'Seller status updated to ' . ucfirst($request->status) . ' successfully.');
    }
}
