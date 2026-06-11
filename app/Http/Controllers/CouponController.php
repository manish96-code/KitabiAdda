<?php

namespace App\Http\Controllers;

use App\Models\Coupon;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CouponController extends Controller
{
    // coupon index
    public function index(Request $request)
    {
        $search = $request->input('search');

        // Query Coupons
        $couponsQuery = Coupon::query();
        if ($search) {
            $couponsQuery->where('coupon_code', 'like', "%{$search}%");
        }
        $coupons = $couponsQuery->latest()->paginate(15, ['*'], 'page')->withQueryString();

        // Query Order Coupon History
        $historyQuery = Order::with('user')
            ->whereNotNull('coupon_code');

        if ($search) {
            $historyQuery->where(function($q) use ($search) {
                $q->where('coupon_code', 'like', "%{$search}%")
                  ->orWhere('order_number', 'like', "%{$search}%")
                  ->orWhereHas('user', function($userQ) use ($search) {
                      $userQ->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                  });
            });
        }
        $history = $historyQuery->latest()->paginate(15, ['*'], 'history_page')->withQueryString();

        return inertia('Admin/Coupons/Index', [
            'coupons' => $coupons,
            'history' => $history,
            'filters' => $request->only(['search']),
        ]);
    }

    // create coupon form
    public function create()
    {
        return inertia('Admin/Coupons/Create');
    }

    // store coupon
    public function store(Request $request)
    {
        $data = $request->validate([
            'coupon_code' => 'required|string|max:50|unique:coupons,coupon_code',
            'type' => 'required|in:fixed,percent',
            'value' => 'required|numeric|min:0',
            'min_order_amount' => 'required|numeric|min:0',
            'max_discount_amount' => 'required_if:type,percent|nullable|numeric|min:0',
            'is_active' => 'required|boolean',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'usage_limit' => 'nullable|integer|min:1',
        ]);

        // Auto uppercase the coupon code
        $data['coupon_code'] = strtoupper($data['coupon_code']);

        Coupon::create($data);

        return redirect()->route('admin.coupons.index')->with('success', 'Coupon created successfully!');
    }

    // edit coupon form
    public function edit($id)
    {
        $coupon = Coupon::findOrFail($id);

        return inertia('Admin/Coupons/Edit', [
            'coupon' => $coupon,
        ]);
    }

    // update coupon
    public function update(Request $request, $id)
    {
        $coupon = Coupon::findOrFail($id);

        $data = $request->validate([
            'coupon_code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('coupons', 'coupon_code')->ignore($coupon->id),
            ],
            'type' => 'required|in:fixed,percent',
            'value' => 'required|numeric|min:0',
            'min_order_amount' => 'required|numeric|min:0',
            'max_discount_amount' => 'required_if:type,percent|nullable|numeric|min:0',
            'is_active' => 'required|boolean',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'usage_limit' => 'nullable|integer|min:1',
        ]);

        // Auto uppercase the coupon code
        $data['coupon_code'] = strtoupper($data['coupon_code']);

        $coupon->update($data);

        return redirect()->route('admin.coupons.index')->with('success', 'Coupon updated successfully!');
    }

    // delete coupon
    public function destroy($id)
    {
        $coupon = Coupon::findOrFail($id);
        $coupon->delete();

        return back()->with('success', 'Coupon deleted successfully!');
    }
}
