<?php

namespace App\Http\Controllers;

use App\Models\BookReview;
use App\Models\ContactUs;
use App\Models\User;
use App\Models\Author;
use App\Models\Seller;
use App\Models\Category;
use App\Models\Book;
use App\Models\Order;
use App\Models\Rider;
use App\Models\OrderItem;
use App\Models\RiderAssignment;
use App\Models\Setting;
use App\Models\Coupon;
use App\Notifications\ContactReplyNotification;
use App\Notifications\RiderStatusUpdatedNotification;
use App\Notifications\SellerStatusUpdatedNotification;
use App\Services\RewardCoinService;
use App\Services\SellerProfileService;
use App\Services\RiderProfileService;
use App\Services\CustomerProfileService;
use App\Services\ImageKitService;
use App\Events\OrderAssignedToRider;
use App\Events\OrderRemovedFromRider;
use App\Notifications\RiderOrderReassignedNotification;
use App\Jobs\AutoRejectRiderJob;
use App\Services\ShiprocketService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AdminController extends Controller
{
    // handle admin logout
    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('login')->with('success', 'Logged out successfully.');
    }
    // dashboard
    public function dashboard()
    {
        $totalSellers = Seller::count();
        $pendingSellers = Seller::where('status', 'pending')->count();
        $verifiedSellers = Seller::where('status', 'approved')->count();
        $totalCustomers = User::where('role', 'customer')->count();
        $totalBooks = Book::count();
        $totalRevenue = Order::where('status', '!=', 'cancelled')->sum('total');

        return inertia('Admin/Dashboard', [
            'dbStats' => [
                'totalSellers' => $totalSellers,
                'pendingSellers' => $pendingSellers,
                'verifiedSellers' => $verifiedSellers,
                'totalCustomers' => $totalCustomers,
                'totalBooks' => $totalBooks,
                'totalRevenue' => (float) $totalRevenue,
            ],
            'recentOrders' => Order::with(['user', 'payment'])->latest()->take(10)->get(),
        ]);
    }

    // seller index
    public function sellers(Request $request)
    {
        $query = Seller::with('user');

        // Apply search query
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('shop_name', 'like', "%{$search}%")
                    ->orWhere('gst_number', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('state', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%")
                            ->orWhere('mobile', 'like', "%{$search}%");
                    });
            });
        }

        // Apply status tabs
        $tab = $request->input('tab', 'All');
        if ($tab === 'Pending') {
            $query->where('status', 'pending');
        } elseif ($tab === 'Approved') {
            $query->where('status', 'approved')->whereHas('user', function ($q) {
                $q->where('account_status', '!=', 'suspended');
            });
        } elseif ($tab === 'Rejected') {
            $query->where('status', 'rejected');
        } elseif ($tab === 'Suspended') {
            $query->whereHas('user', function ($q) {
                $q->where('account_status', 'suspended');
            });
        }

        // Precompute statistics counts for status indicators
        $totalCount = Seller::count();
        $pendingCount = Seller::where('status', 'pending')->count();
        $approvedCount = Seller::where('status', 'approved')->whereHas('user', function ($q) {
            $q->where('account_status', '!=', 'suspended');
        })->count();
        $rejectedCount = Seller::where('status', 'rejected')->count();
        $suspendedCount = Seller::whereHas('user', function ($q) {
            $q->where('account_status', 'suspended');
        })->count();

        $sellers = $query->latest()->paginate(15)->withQueryString();

        return inertia('Admin/Sellers/Index', [
            'sellers' => $sellers,
            'filters' => (object) $request->only(['search', 'tab']),
            'stats' => [
                'totalCount' => $totalCount,
                'pendingCount' => $pendingCount,
                'approvedCount' => $approvedCount,
                'rejectedCount' => $rejectedCount,
                'suspendedCount' => $suspendedCount,
            ]
        ]);
    }

    // view seller profile
    public function showSeller($id)
    {
        $seller = Seller::with('user')->findOrFail($id);
        $bookCount = Book::where('seller_id', $seller->user_id)->count();

        $books = Book::where('seller_id', $seller->user_id)
            ->with(['category', 'images', 'author'])
            ->latest()
            ->paginate(5);

        return inertia('Admin/Sellers/Show', [
            'seller' => $seller,
            'user' => $seller->user,
            'bookCount' => $bookCount,
            'books' => $books,
        ]);
    }

    // update seller profile (admin)
    public function updateSeller(Request $request, $id)
    {
        $seller = Seller::with('user')->findOrFail($id);

        app(SellerProfileService::class)->update($request, $seller->user, $seller);

        return redirect()->route('admin.sellers.show', $seller->id)
            ->with('success', 'Seller profile updated successfully!');
    }

    // customer index
    public function customers(Request $request)
    {
        $query = User::where('role', 'customer');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('mobile', 'like', "%{$search}%");
            });
        }

        $totalCount = User::where('role', 'customer')->count();

        $customers = $query->latest()->paginate(15)->withQueryString();

        return inertia('Admin/Customers/Index', [
            'customers' => $customers,
            'filters' => (object) $request->only(['search']),
            'stats' => [
                'totalCount' => $totalCount,
                'activeCount' => $totalCount,
            ]
        ]);
    }

    // view single customer profile
    public function showCustomer($id)
    {
        $customer = User::where('role', 'customer')
            ->with(['addresses', 'orders.items', 'coinTransactions'])
            ->findOrFail($id);

        $totalSpent = $customer->orders->sum('total');

        return inertia('Admin/Customers/Show', [
            'customer' => $customer,
            'orders' => $customer->orders->sortByDesc('created_at')->values(),
            'totalSpent' => $totalSpent,
        ]);
    }

    // update customer
    public function updateCustomer(Request $request, $id)
    {
        $customer = User::where('role', 'customer')->findOrFail($id);

        app(CustomerProfileService::class)->update($request, $customer);

        return redirect()->route('admin.customers.show', $customer->id)
            ->with('success', 'Customer profile updated successfully!');
    }


    // books catalog
    public function books(Request $request)
    {
        $query = Book::with(['seller', 'category', 'author']);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhereHas('author', function ($aq) use ($search) {
                        $aq->where('name', 'like', "%{$search}%");
                    })
                    ->orWhereHas('variants', function ($vq) use ($search) {
                        $vq->where('isbn_10', 'like', "%{$search}%")
                            ->orWhere('isbn_13', 'like', "%{$search}%");
                    })
                    ->orWhereHas('seller', function ($sq) use ($search) {
                        $sq->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        $books = $query->latest()->paginate(15)->withQueryString();

        return inertia('Admin/Books', [
            'books' => $books,
            'filters' => $request->only(['search']),
        ]);
    }

    // view book details
    public function showBook($id)
    {
        $book = Book::with(['seller', 'category', 'images', 'author'])->findOrFail($id);

        $reviews = BookReview::where('book_id', $book->id)
            ->with('user:id,name,profile_image')
            ->latest()
            ->get();

        return inertia('Admin/BookShow', [
            'book' => $book,
            'reviews' => $reviews,
        ]);
    }

    // update seller status
    public function updateSellerStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:approved,rejected,pending,suspended'
        ]);

        $seller = Seller::with('user')->findOrFail($id);

        if ($request->status === 'suspended') {
            if ($seller->user) {
                $seller->user->update([
                    'account_status' => 'suspended'
                ]);
            }
            return back()->with('success', 'Seller account has been suspended successfully.');
        }

        // Otherwise update seller registration status (approved, rejected, pending)
        $seller->update([
            'status' => $request->status
        ]);

        // If approved and the user account was suspended, unsuspend/reactivate it
        if ($request->status === 'approved' && $seller->user) {
            $seller->user->update([
                'account_status' => 'active'
            ]);
        }

        // Notify seller user in real-time
        if ($seller->user) {
            $seller->user->notify(new SellerStatusUpdatedNotification($seller, $request->status));
        }

        return back()->with('success', 'Seller status updated to ' . ucfirst($request->status) . ' successfully.');
    }

    // rider index
    public function riders(Request $request)
    {
        $query = Rider::with('user');

        // Apply search query
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('vehicle_type', 'like', "%{$search}%")
                    ->orWhere('vehicle_number', 'like', "%{$search}%")
                    ->orWhere('driving_license_no', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%")
                            ->orWhere('mobile', 'like', "%{$search}%");
                    });
            });
        }

        // Apply status tabs
        $tab = $request->input('tab', 'All');
        if ($tab === 'Pending') {
            $query->where('status', 'pending');
        } elseif ($tab === 'Approved') {
            $query->where('status', 'approved')->whereHas('user', function ($q) {
                $q->where('account_status', '!=', 'suspended');
            });
        } elseif ($tab === 'Rejected') {
            $query->where('status', 'rejected');
        } elseif ($tab === 'Suspended') {
            $query->whereHas('user', function ($q) {
                $q->where('account_status', 'suspended');
            });
        }

        // Precompute statistics counts for status indicators
        $totalCount = Rider::count();
        $pendingCount = Rider::where('status', 'pending')->count();
        $approvedCount = Rider::where('status', 'approved')->whereHas('user', function ($q) {
            $q->where('account_status', '!=', 'suspended');
        })->count();
        $rejectedCount = Rider::where('status', 'rejected')->count();
        $suspendedCount = Rider::whereHas('user', function ($q) {
            $q->where('account_status', 'suspended');
        })->count();

        $riders = $query->latest()->paginate(15)->withQueryString();

        return inertia('Admin/Riders/Index', [
            'riders' => $riders,
            'filters' => (object) $request->only(['search', 'tab']),
            'stats' => [
                'totalCount' => $totalCount,
                'pendingCount' => $pendingCount,
                'approvedCount' => $approvedCount,
                'rejectedCount' => $rejectedCount,
                'suspendedCount' => $suspendedCount,
            ]
        ]);
    }

    // view single rider profile and documents
    public function showRider($id)
    {
        $rider = Rider::with('user')->findOrFail($id);

        $assignedOrderIds = RiderAssignment::where('rider_id', $rider->id)
            ->distinct()
            ->pluck('order_id')
            ->toArray();

        $orders = Order::with(['user', 'payment', 'items.book.seller.seller', 'assignments'])
            ->where(function ($query) use ($rider, $assignedOrderIds) {
                $query->where('rider_id', $rider->id)
                    ->orWhereIn('id', $assignedOrderIds);
            })
            ->latest()
            ->paginate(5);

        $orders->getCollection()->transform(function ($order) use ($rider) {
            if ($order->rider_id !== $rider->id) {
                $lastAction = $order->assignments
                    ->where('rider_id', $rider->id)
                    ->sortByDesc('created_at')
                    ->first();
                $order->rider_status = $lastAction?->action ?? 'rejected';
            }
            return $order;
        });

        return inertia('Admin/Riders/Show', [
            'rider' => $rider,
            'user' => $rider->user,
            'orders' => $orders
        ]);
    }

    // update rider verification status
    public function updateRiderStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:approved,rejected,pending,suspended'
        ]);

        $rider = Rider::with('user')->findOrFail($id);

        if ($request->status === 'suspended') {
            if ($rider->user) {
                $rider->user->update([
                    'account_status' => 'suspended'
                ]);
            }
            return back()->with('success', 'Rider account has been suspended successfully.');
        }

        $rider->update([
            'status' => $request->status
        ]);

        if ($request->status === 'approved' && $rider->user) {
            $rider->user->update([
                'account_status' => 'active'
            ]);
        }

        // Notify rider user in real-time
        if ($rider->user) {
            $rider->user->notify(new RiderStatusUpdatedNotification($rider, $request->status));
        }

        return back()->with('success', 'Rider status updated to ' . ucfirst($request->status) . ' successfully.');
    }

    // edit rider profile details
    public function updateRider(Request $request, $id)
    {
        $rider = Rider::with('user')->findOrFail($id);

        app(RiderProfileService::class)->update($request, $rider->user, $rider);

        return back()->with('success', 'Rider profile updated successfully.');
    }

    // category index
    public function categoriesIndex(Request $request)
    {
        $query = Category::with([
            'parent',
            'subcategories' => function ($q) {
                $q->withCount('books');
            }
        ])->withCount('books');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('name', 'like', "%{$search}%");
        }

        $categories = $query->latest()->paginate(15)->withQueryString();
        $parentCategories = Category::whereNull('parent_id')->orderBy('name')->get();

        return inertia('Admin/Categories/Index', [
            'categories' => $categories,
            'parentCategories' => $parentCategories,
            'filters' => $request->only(['search']),
        ]);
    }

    // create category form.
    public function createCategory()
    {
        return redirect()->route('admin.categories.index');
    }

    // store category
    public function storeCategory(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|min:2|max:100|unique:categories,name',
            'parent_id' => 'nullable|exists:categories,id',
        ]);

        $slug = Str::slug($data['name']);
        $originalSlug = $slug;
        $counter = 1;
        while (Category::where('slug', $slug)->exists()) {
            $slug = $originalSlug . '-' . $counter++;
        }

        Category::create([
            'name' => $data['name'],
            'parent_id' => $data['parent_id'] ?? null,
            'slug' => $slug,
        ]);

        return redirect()->route('admin.categories.index')->with('success', 'Category created successfully!');
    }


    // edit category form.
    public function editCategory($id)
    {
        return redirect()->route('admin.categories.index');
    }

    // update category
    public function updateCategory(Request $request, $id)
    {
        $category = Category::findOrFail($id);

        $data = $request->validate([
            'name' => 'required|string|min:2|max:100|unique:categories,name,' . $category->id,
            'parent_id' => 'nullable|exists:categories,id',
        ]);

        $slug = Str::slug($data['name']);
        $originalSlug = $slug;
        $counter = 1;
        while (Category::where('slug', $slug)->where('id', '!=', $category->id)->exists()) {
            $slug = $originalSlug . '-' . $counter++;
        }

        $category->update([
            'name' => $data['name'],
            'parent_id' => $data['parent_id'] ?? null,
            'slug' => $slug,
        ]);

        return redirect()->route('admin.categories.index')->with('success', 'Category updated successfully!');
    }


    // delete category
    public function deleteCategory($id)
    {
        $category = Category::findOrFail($id);
        $category->delete();

        return back()->with('success', 'Category deleted successfully!');
    }

    // Admin orders history list
    public function ordersIndex(Request $request)
    {
        $query = Order::with(['user', 'payment', 'items', 'rider.user']);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search) {
                        $userQuery->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $orders = $query->latest()->paginate(15)->withQueryString();

        return inertia('Admin/Orders/Index', [
            'orders' => $orders,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    // Admin order details
    public function ordersShow($id)
    {
        $order = Order::with([
            'user',
            'payment',
            'items.book.seller.seller',
            'rider.user',
            'assignments.performer',
            'assignments.rider.user',
            'statusLogs.performer',
        ])->findOrFail($id);

        $customerPincode = $order->shipping_address['pincode'] ?? null;

        // Collect unique seller pincodes from every order item
        $sellerPincodes = $order->items
            ->map(fn($item) => optional(optional($item->book)->seller?->seller)->pincode)
            ->filter()
            ->unique()
            ->values()
            ->toArray();

        // Quick/local delivery is only possible when ALL seller pincodes match customer pincode
        $isEligibleForRiderDelivery = $customerPincode !== null
            && !empty($sellerPincodes)
            && collect($sellerPincodes)->every(fn($pin) => $pin === $customerPincode);

        // Rider Matching (available for all orders)
        $allRiders = Rider::with('user')
            ->where('status', 'approved')
            ->where('is_online', true)
            ->get();

        $riders = $allRiders->map(function ($rider) use ($customerPincode, $sellerPincodes) {
            $riderPincode = $rider->pincode;
            $warnings = [];

            // Check customer pincode match
            if ($customerPincode !== null) {
                $matchesCustomer = $riderPincode === $customerPincode;
                if (!$matchesCustomer) {
                    $warnings[] = "Customer delivery pincode ({$customerPincode}) does not match rider pincode ({$riderPincode})";
                }
            } else {
                $matchesCustomer = false;
                $warnings[] = "Customer delivery pincode is not set";
            }

            // Check each seller pincode
            foreach ($sellerPincodes as $sellerPin) {
                if ($riderPincode !== $sellerPin) {
                    $warnings[] = "Seller pincode ({$sellerPin}) does not match rider pincode ({$riderPincode})";
                }
            }

            $rider->pincode_match = $matchesCustomer && empty($warnings);
            $rider->pincode_warnings = array_unique($warnings);

            return $rider;
        })
            ->sortByDesc('pincode_match')   // matched riders first
            ->values();

        return inertia('Admin/Orders/Show', [
            'order' => $order,
            'riders' => $riders,
            'customerPincode' => $customerPincode,
            'sellerPincodes' => $sellerPincodes,
            'isEligibleForRiderDelivery' => $isEligibleForRiderDelivery,
        ]);
    }

    // Admin order invoice
    public function orderInvoice($id)
    {
        $order = Order::with([
            'user',
            'payment',
            'items.book.images',
        ])->findOrFail($id);

        return inertia('Admin/OrderInvoicePage', [
            'order' => $order,
        ]);
    }

    // assign rider to order
    public function assignRider(Request $request, $id)
    {
        $request->validate([
            'rider_id' => 'nullable|exists:riders,id'
        ]);

        $order = Order::findOrFail($id);

        if ($order->status === 'cancelled') {
            return back()->with('error', 'Cannot assign or change rider for a cancelled order.');
        }

        if ($order->status === 'delivered') {
            return back()->with('error', 'Cannot assign or change rider for a delivered order.');
        }

        // Check if items have already been picked up
        $hasPickedUp = in_array($order->rider_status, ['picking_up', 'on_the_way', 'delivered']) ||
            $order->items()->whereNotNull('picked_up_at')->exists();

        if ($hasPickedUp) {
            return back()->with('error', 'Cannot change or unassign rider once items have been picked up.');
        }

        $oldRiderId = $order->rider_id;

        if ($request->rider_id) {
            $rider = Rider::findOrFail($request->rider_id);
            if (!$rider->is_online) {
                return back()->with('error', 'Cannot assign — this rider is currently offline.');
            }

            // Cancel and reset any previous assignment first
            $this->cancelAssignRider($order);

            // Assign rider
            $updateData = [
                'rider_id' => $request->rider_id,
                'rider_status' => 'pending',
            ];

            if ($order->status !== 'shipped') {
                $updateData['status'] = 'shipped';
            }

            $order->update($updateData);

            // Log the assignment event
            RiderAssignment::create([
                'rider_id' => $request->rider_id,
                'order_id' => $order->id,
                'action' => 'assigned',
                'performed_by' => Auth::id(),
            ]);

            // Dispatch auto-reject job
            AutoRejectRiderJob::dispatch($order->id, $order->rider_id)
                ->delay(now()->addMinutes(5));

            // Broadcast to rider dashboard
            broadcast(new OrderAssignedToRider($order))->toOthers();

            // Broadcast/Notify the old rider if different
            if ($oldRiderId && $oldRiderId != $request->rider_id) {
                $oldRider = Rider::with('user')->find($oldRiderId);
                if ($oldRider) {
                    $msgText = "Order #{$order->order_number} has been reassigned to another rider.";
                    // Send DB/Broadcast Notification
                    if ($oldRider->user) {
                        $oldRider->user->notify(new RiderOrderReassignedNotification($order, $msgText));
                    }
                    // Real-time broadcast update
                    broadcast(new OrderRemovedFromRider($order, $oldRiderId, $msgText))->toOthers();
                }
            }

            return back()->with('success', 'Rider assigned to order successfully.');
        } else {
            // Unassign rider
            $this->cancelAssignRider($order);

            // Broadcast/Notify the old rider
            if ($oldRiderId) {
                $oldRider = Rider::with('user')->find($oldRiderId);
                if ($oldRider) {
                    $msgText = "Order #{$order->order_number} has been unassigned from you.";
                    // Send DB/Broadcast Notification
                    if ($oldRider->user) {
                        $oldRider->user->notify(new RiderOrderReassignedNotification($order, $msgText));
                    }
                    // Real-time broadcast update
                    broadcast(new OrderRemovedFromRider($order, $oldRiderId, $msgText))->toOthers();
                }
            }

            return back()->with('success', 'Rider unassigned from order successfully.');
        }
    }

    /**
     * Log a cancelled/unassigned event and reset rider fields on the order.
     */
    private function cancelAssignRider(Order $order): void
    {
        if ($order->rider_id) {
            // Log the cancellation event
            RiderAssignment::create([
                'rider_id' => $order->rider_id,
                'order_id' => $order->id,
                'action' => 'cancelled',
                'performed_by' => Auth::id(),
            ]);
        }

        $order->update([
            'rider_id' => null,
            'rider_status' => null,
            'delivery_otp' => null,
            'delivery_otp_expires_at' => null,
        ]);

        // Reset item-level pickup timestamps
        $order->items()->update(['picked_up_at' => null]);
    }

    // refund cancelled order payment
    public function refundOrder($id)
    {
        $order = Order::with('payment')->findOrFail($id);

        if ($order->status !== 'cancelled') {
            return back()->with('error', 'Cannot process refund for non-cancelled orders.');
        }

        if (!$order->payment || $order->payment->payment_method !== 'online') {
            return back()->with('error', 'Refund is only applicable for online payments.');
        }

        if ($order->payment->payment_status === 'refunded') {
            return back()->with('error', 'Refund has already been processed for this order.');
        }

        $order->payment->update([
            'payment_status' => 'refunded'
        ]);

        // Cancel order coins and refund redeemed coins if cancellation didn't do it
        $rewardService = app(RewardCoinService::class);
        $rewardService->cancelOrderCoins($order);
        $rewardService->refundRedeemedCoins($order);

        return back()->with('success', 'Refund has been processed and marked as refunded successfully.');
    }

    // Create Shiprocket order and shipment
    public function createShiprocketOrder(ShiprocketService $shiprocket, $id)
    {
        $order = Order::with('items.book')->findOrFail($id);

        if (!empty($order->shiprocket_order_id)) {
            return back()->with('error', 'Shiprocket order already created.');
        }

        try {
            $result = $shiprocket->createOrder($order);

            $order->update([
                'shiprocket_order_id' => $result['order_id'],
                'shiprocket_shipment_id' => $result['shipment_id'],
                'status' => 'processing',
            ]);
            return back()->with('success', 'Shiprocket order and shipment created successfully!');
        } catch (\Exception $e) {
            return back()->with('error', 'Shiprocket Error: ' . $e->getMessage());
        }
    }

    // Assign Shiprocket AWB / Courier
    public function assignShiprocketAWB(ShiprocketService $shiprocket, $id)
    {
        $order = Order::findOrFail($id);

        if (!$order->shiprocket_shipment_id) {
            return back()->with('error', 'Shiprocket shipment must be created first.');
        }

        try {
            $result = $shiprocket->assignAWB($order->shiprocket_shipment_id);
            $order->update([
                'awb_code' => $result['awb_code'],
                'courier_name' => $result['courier_name'],
                'status' => 'shipped',
            ]);
            return back()->with('success', "AWB {$result['awb_code']} assigned successfully via {$result['courier_name']}!");
        } catch (\Exception $e) {
            return back()->with('error', 'Shiprocket Error: ' . $e->getMessage());
        }
    }

    // Generate Shiprocket shipping label PDF
    public function generateShiprocketLabel(ShiprocketService $shiprocket, $id)
    {
        $order = Order::findOrFail($id);

        if (!$order->shiprocket_shipment_id || !$order->awb_code) {
            return back()->with('error', 'AWB must be assigned before generating label.');
        }

        try {
            $labelUrl = $shiprocket->generateLabel($order->shiprocket_shipment_id);
            return redirect($labelUrl);
        } catch (\Exception $e) {
            return back()->with('error', 'Shiprocket Error: ' . $e->getMessage());
        }
    }

    // Get live tracking updates
    public function trackShiprocketOrder(ShiprocketService $shiprocket, $id)
    {
        $order = Order::findOrFail($id);

        if (!$order->shiprocket_shipment_id) {
            return response()->json(['error' => 'No shipment registered for this order.'], 400);
        }

        try {
            $tracking = $shiprocket->getTrackingData($order->shiprocket_shipment_id);
            return response()->json($tracking);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    // Admin income and financial analytics dashboard
    public function incomeIndex(Request $request)
    {
        // 1. Stats and Totals
        $totalOrdersCount = Order::count();
        $deliveredOrdersCount = Order::where('status', 'delivered')->count();
        $inProcessOrdersCount = Order::whereIn('status', ['pending', 'confirmed', 'processing', 'shipped'])->count();
        $cancelledOrdersCount = Order::where('status', 'cancelled')->count();

        // Financial Totals (Order sums)
        $grossSalesAmount = (float) Order::sum('total');
        $successfulSalesAmount = (float) Order::where('status', 'delivered')->sum('total');
        $inProcessAmount = (float) Order::whereIn('status', ['pending', 'confirmed', 'processing', 'shipped'])->sum('total');
        $cancelledAmount = (float) Order::where('status', 'cancelled')->sum('total');

        // Payment status breakdowns
        $totalOnlinePayments = (float) \App\Models\Payment::where('payment_method', 'online')->sum('amount');
        $totalCodPayments = (float) \App\Models\Payment::where('payment_method', 'cod')->sum('amount');

        $totalRefundedAmount = (float) \App\Models\Payment::where('payment_status', 'refunded')->sum('amount');
        $totalPendingRefundAmount = (float) \App\Models\Payment::whereHas('order', function ($q) {
            $q->where('status', 'cancelled');
        })->where('payment_method', 'online')
            ->where('payment_status', '!=', 'refunded')
            ->sum('amount');

        // Admin Commission and Seller Earning Breakdown (Only active orders)
        $activeOrdersQuery = function ($q) {
            $q->where('status', '!=', 'cancelled');
        };
        $adminCommissionActive = (float) OrderItem::whereHas('order', $activeOrdersQuery)->sum('admin_commission_amount');
        $sellerEarningActive = (float) OrderItem::whereHas('order', $activeOrdersQuery)->sum('seller_earning');

        // Total Shipping Charges (active orders)
        $shippingChargesActive = (float) Order::where('status', '!=', 'cancelled')->sum('shipping');

        // Detailed Transactions list for table representation
        $query = Order::with(['user', 'payment', 'items']);

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('payment_method') && $request->payment_method !== 'all') {
            $query->whereHas('payment', function ($q) use ($request) {
                $q->where('payment_method', $request->payment_method);
            });
        }

        $transactions = $query->latest()->paginate(15)->withQueryString();

        return inertia('Admin/Income/Index', [
            'stats' => [
                'counts' => [
                    'total' => $totalOrdersCount,
                    'delivered' => $deliveredOrdersCount,
                    'inProcess' => $inProcessOrdersCount,
                    'cancelled' => $cancelledOrdersCount,
                ],
                'amounts' => [
                    'gross' => $grossSalesAmount,
                    'successful' => $successfulSalesAmount,
                    'inProcess' => $inProcessAmount,
                    'cancelled' => $cancelledAmount,
                    'online' => $totalOnlinePayments,
                    'cod' => $totalCodPayments,
                    'refunded' => $totalRefundedAmount,
                    'pendingRefund' => $totalPendingRefundAmount,
                ],
                'earnings' => [
                    'adminCommission' => $adminCommissionActive,
                    'sellerPayouts' => $sellerEarningActive,
                    'shippingCollected' => $shippingChargesActive,
                ]
            ],
            'transactions' => $transactions,
            'filters' => $request->only(['status', 'payment_method']),
        ]);
    }

    // Admin list all requested payouts
    public function payoutsIndex()
    {
        $payoutRequests = OrderItem::where('payout_status', 'requested')
            ->with(['order.user', 'book.seller.seller'])
            ->latest()
            ->get()
            ->map(function ($item) {
                $sellerUser = $item->book->seller ?? null;
                $sellerProfile = $sellerUser ? $sellerUser->seller : null;

                return [
                    'id' => $item->id,
                    'order_id' => $item->order_id,
                    'order_number' => $item->order->order_number,
                    'title' => $item->title,
                    'selling_price' => (float) $item->selling_price,
                    'seller_earning' => (float) $item->seller_earning,
                    'admin_commission_amount' => (float) $item->admin_commission_amount,
                    'payout_requested_at' => $item->payout_requested_at ? $item->payout_requested_at->toIso8601String() : null,
                    'seller' => [
                        'id' => $sellerProfile ? $sellerProfile->id : null,
                        'user_id' => $sellerUser ? $sellerUser->id : null,
                        'name' => $sellerUser ? $sellerUser->name : 'Unknown',
                        'email' => $sellerUser ? $sellerUser->email : 'N/A',
                        'mobile' => $sellerUser ? $sellerUser->mobile : 'N/A',
                        'shop_name' => $sellerProfile ? $sellerProfile->shop_name : 'Individual',
                        'bank_name' => $sellerProfile ? $sellerProfile->bank_name : null,
                        'account_holder_name' => $sellerProfile ? $sellerProfile->account_holder_name : null,
                        'bank_account' => $sellerProfile ? $sellerProfile->bank_account : null,
                        'ifsc_code' => $sellerProfile ? $sellerProfile->ifsc_code : null,
                    ]
                ];
            });

        $payoutHistory = OrderItem::where('payout_status', 'paid')
            ->with(['order.user', 'book.seller.seller'])
            ->latest()
            ->take(100)
            ->get()
            ->map(function ($item) {
                $sellerUser = $item->book->seller ?? null;
                $sellerProfile = $sellerUser ? $sellerUser->seller : null;

                return [
                    'id' => $item->id,
                    'order_id' => $item->order_id,
                    'order_number' => $item->order->order_number,
                    'title' => $item->title,
                    'selling_price' => (float) $item->selling_price,
                    'seller_earning' => (float) $item->seller_earning,
                    'admin_commission_amount' => (float) $item->admin_commission_amount,
                    'payout_requested_at' => $item->payout_requested_at ? $item->payout_requested_at->toIso8601String() : null,
                    'payout_paid_at' => $item->payout_paid_at ? $item->payout_paid_at->toIso8601String() : null,
                    'seller' => [
                        'id' => $sellerProfile ? $sellerProfile->id : null,
                        'user_id' => $sellerUser ? $sellerUser->id : null,
                        'name' => $sellerUser ? $sellerUser->name : 'Unknown',
                        'email' => $sellerUser ? $sellerUser->email : 'N/A',
                        'mobile' => $sellerUser ? $sellerUser->mobile : 'N/A',
                        'shop_name' => $sellerProfile ? $sellerProfile->shop_name : 'Individual',
                    ]
                ];
            });

        return inertia('Admin/Payouts/Index', [
            'payout_requests' => $payoutRequests,
            'payout_history' => $payoutHistory,
        ]);
    }

    // Mark a payout as paid
    public function markPayoutPaid($id)
    {
        $orderItem = OrderItem::where('id', $id)
            ->where('payout_status', 'requested')
            ->firstOrFail();

        $orderItem->update([
            'payout_status' => 'paid',
            'payout_paid_at' => now(),
        ]);

        return back()->with('success', 'Payout marked as paid successfully!');
    }

    // get common settings payload
    private function getSettingsPayload(): array
    {
        $adminCommission = (float) Setting::get('admin_commission', 30.00);
        $comboDiscount = (float) Setting::get('combo_discount', 10.00);
        $aboutTitle = Setting::get('about_title', 'About KitabiAdda');
        $aboutContent = Setting::get('about_content', 'Welcome to KitabiAdda - Your ultimate bookstore companion!');
        $globalDiscountName = Setting::get('global_discount_name');
        $globalDiscount = (float) Setting::get('global_discount', 0.00);
        $globalDiscountStartsAt = Setting::get('global_discount_starts_at');
        $globalDiscountExpiresAt = Setting::get('global_discount_expires_at');

        // Get banners from settings (JSON array)
        $bannersJson = Setting::get('home_banners');
        $banners = $bannersJson ? json_decode($bannersJson, true) : [];

        // Reward system settings
        $rewardsStatus = Setting::get('rewards_status', 'active');
        $coinConversionRateRs = (float) Setting::get('coin_conversion_rate_rs', 100);
        $coinConversionRateCoins = (int) Setting::get('coin_conversion_rate_coins', 4);
        $signupBonusCoins = (int) Setting::get('signup_bonus_coins', 50);
        $bookReviewBonusCoins = (int) Setting::get('book_review_bonus_coins', 5);
        $riderReviewBonusCoins = (int) Setting::get('rider_review_bonus_coins', 5);
        $returnPeriodDays = (int) Setting::get('return_period_days', 7);
        $rewardsRedemptionStatus = Setting::get('rewards_redemption_status', 'active');
        $coinRedemptionRateCoins = (int) Setting::get('coin_redemption_rate_coins', 1);
        $coinRedemptionRateRs = (float) Setting::get('coin_redemption_rate_rs', 1);

        return [
            'admin_commission' => $adminCommission,
            'combo_discount' => $comboDiscount,
            'global_discount_name' => $globalDiscountName,
            'global_discount' => $globalDiscount,
            'global_discount_starts_at' => $globalDiscountStartsAt,
            'global_discount_expires_at' => $globalDiscountExpiresAt,
            'about_title' => $aboutTitle,
            'about_content' => $aboutContent,
            'banners' => $banners,
            // Reward system configuration fields
            'rewards_status' => $rewardsStatus,
            'coin_conversion_rate_rs' => $coinConversionRateRs,
            'coin_conversion_rate_coins' => $coinConversionRateCoins,
            'signup_bonus_coins' => $signupBonusCoins,
            'book_review_bonus_coins' => $bookReviewBonusCoins,
            'rider_review_bonus_coins' => $riderReviewBonusCoins,
            'return_period_days' => $returnPeriodDays,
            'rewards_redemption_status' => $rewardsRedemptionStatus,
            'coin_redemption_rate_coins' => $coinRedemptionRateCoins,
            'coin_redemption_rate_rs' => $coinRedemptionRateRs,
        ];
    }

    // show platform system settings page
    public function platformSettings()
    {
        return inertia('Admin/Settings/Platform', [
            'settings' => $this->getSettingsPayload()
        ]);
    }

    // show about us settings page
    public function aboutSettings()
    {
        return inertia('Admin/Settings/AboutUs', [
            'settings' => $this->getSettingsPayload()
        ]);
    }

    // show storefront banners settings page
    public function bannersSettings()
    {
        return inertia('Admin/Settings/Banners', [
            'settings' => $this->getSettingsPayload()
        ]);
    }

    // save system settings
    public function settingsSave(Request $request)
    {
        $data = $request->validate([
            'admin_commission' => 'required|numeric|min:0|max:100',
            'combo_discount' => 'required|numeric|min:0|max:100',
            'global_discount_name' => 'nullable|string|max:255',
            'global_discount' => 'required|numeric|min:0|max:100',
            'global_discount_starts_at' => 'nullable|date',
            'global_discount_expires_at' => 'nullable|date|after_or_equal:global_discount_starts_at',
            'about_title' => 'required|string|max:255',
            'about_content' => 'required|string|max:5000',
            // Reward system configuration fields
            'rewards_status' => 'required|in:active,inactive',
            'coin_conversion_rate_rs' => 'required|numeric|min:0.01',
            'coin_conversion_rate_coins' => 'required|integer|min:1',
            'signup_bonus_coins' => 'required|integer|min:0',
            'book_review_bonus_coins' => 'required|integer|min:0',
            'rider_review_bonus_coins' => 'required|integer|min:0',
            'return_period_days' => 'required|integer|min:0',
            'rewards_redemption_status' => 'required|in:active,inactive',
            'coin_redemption_rate_coins' => 'required|integer|min:1',
            'coin_redemption_rate_rs' => 'required|numeric|min:0.01',

            // Validate dynamic banners list
            'banners' => 'nullable|array',
            'banners.*.image' => 'nullable',
            'banners.*.title' => 'nullable|string|max:255',
            'banners.*.subtitle' => 'nullable|string|max:500',
            'banners.*.badge' => 'nullable|string|max:100',
            'banners.*.linkText' => 'nullable|string|max:100',
        ]);

        Setting::set('admin_commission', $data['admin_commission']);
        Setting::set('combo_discount', $data['combo_discount']);
        Setting::set('global_discount_name', $data['global_discount_name']);
        Setting::set('global_discount', $data['global_discount']);
        Setting::set('global_discount_starts_at', $data['global_discount_starts_at']);
        Setting::set('global_discount_expires_at', $data['global_discount_expires_at']);
        Setting::set('about_title', $data['about_title']);
        Setting::set('about_content', $data['about_content']);

        Setting::set('rewards_status', $data['rewards_status']);
        Setting::set('coin_conversion_rate_rs', $data['coin_conversion_rate_rs']);
        Setting::set('coin_conversion_rate_coins', $data['coin_conversion_rate_coins']);
        Setting::set('signup_bonus_coins', $data['signup_bonus_coins']);
        Setting::set('book_review_bonus_coins', $data['book_review_bonus_coins']);
        Setting::set('rider_review_bonus_coins', $data['rider_review_bonus_coins']);
        Setting::set('return_period_days', $data['return_period_days']);
        Setting::set('rewards_redemption_status', $data['rewards_redemption_status']);
        Setting::set('coin_redemption_rate_coins', $data['coin_redemption_rate_coins']);
        Setting::set('coin_redemption_rate_rs', $data['coin_redemption_rate_rs']);

        $bannersList = $data['banners'] ?? [];

        foreach ($bannersList as $index => &$banner) {
            if ($request->hasFile("banners.{$index}.image")) {
                $imageFile = $request->file("banners.{$index}.image");

                // Validate mime type and file size
                if (!in_array($imageFile->getMimeType(), ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'])) {
                    throw ValidationException::withMessages([
                        "banners.{$index}.image" => 'The banner image must be a valid image file (jpeg, png, jpg, gif, webp).'
                    ]);
                }
                if ($imageFile->getSize() > 2048 * 1024) { // 2MB
                    throw ValidationException::withMessages([
                        "banners.{$index}.image" => 'The banner image must not be larger than 2MB.'
                    ]);
                }

                $originalName = pathinfo($imageFile->getClientOriginalName(), PATHINFO_FILENAME);
                $fileName = Str::slug($originalName) . '-' . time() . '-banner.' . $imageFile->getClientOriginalExtension();

                $uploadResult = app(ImageKitService::class)->upload($imageFile, $fileName, '/banners');
                if ($uploadResult && isset($uploadResult->url)) {
                    $banner['image'] = $uploadResult->url;
                } else {
                    throw ValidationException::withMessages([
                        "banners.{$index}.image" => 'Failed to upload the banner image to cloud storage.'
                    ]);
                }
            }
        }

        Setting::set('home_banners', json_encode($bannersList));

        return back()->with('success', 'Settings updated successfully!');
    }

    // global search endpoint for admin
    public function globalSearch(Request $request)
    {
        $q = $request->query('query');
        if (empty($q) || strlen(trim($q)) < 2) {
            return response()->json([
                'books' => [],
                'orders' => [],
                'users' => [],
                'riders' => [],
                'categories' => [],
                'coupons' => [],
            ]);
        }

        $books = Book::with('author')
            ->where('title', 'like', "%{$q}%")
            ->orWhereHas('author', function ($aq) use ($q) {
                $aq->where('name', 'like', "%{$q}%");
            })
            ->orWhereHas('variants', function ($vq) use ($q) {
                $vq->where('isbn_10', 'like', "%{$q}%")
                    ->orWhere('isbn_13', 'like', "%{$q}%");
            })
            ->take(5)
            ->get()
            ->map(function ($book) {
                return [
                    'id' => $book->id,
                    'title' => $book->title,
                    'author' => $book->author->name ?? 'Unknown',
                    'price' => (float) $book->selling_price,
                    'url' => route('admin.books.show', $book->id),
                ];
            });

        $cleanQ = ltrim($q, '#');
        $orders = Order::with('user')
            ->where('order_number', 'like', "%{$cleanQ}%")
            ->orWhereHas('user', function ($query) use ($q) {
                $query->where('name', 'like', "%{$q}%")
                    ->orWhere('email', 'like', "%{$q}%");
            })
            ->take(5)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'customer_name' => $order->user->name ?? 'Guest',
                    'total' => (float) $order->total,
                    'status' => $order->status,
                    'url' => route('admin.orders.show', $order->id),
                ];
            });

        $users = User::with('seller')
            ->where(function ($query) use ($q) {
                $query->where('name', 'like', "%{$q}%")
                    ->orWhere('email', 'like', "%{$q}%")
                    ->orWhere('mobile', 'like', "%{$q}%");
            })
            ->whereIn('role', ['customer', 'seller'])
            ->take(5)
            ->get()
            ->map(function ($user) {
                $isSeller = $user->role === 'seller';
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'url' => $isSeller && $user->seller
                        ? route('admin.sellers.show', $user->seller->id)
                        : route('admin.customers.show', $user->id),
                    'detail' => $isSeller && $user->seller ? ($user->seller->shop_name ?? 'Seller Shop') : 'Customer',
                ];
            });

        $riders = Rider::with('user')
            ->whereHas('user', function ($query) use ($q) {
                $query->where('name', 'like', "%{$q}%")
                    ->orWhere('email', 'like', "%{$q}%")
                    ->orWhere('mobile', 'like', "%{$q}%");
            })
            ->orWhere('vehicle_number', 'like', "%{$q}%")
            ->take(5)
            ->get()
            ->map(function ($rider) {
                return [
                    'id' => $rider->id,
                    'name' => $rider->user->name ?? 'Unknown Rider',
                    'email' => $rider->user->email ?? '',
                    'vehicle_number' => $rider->vehicle_number,
                    'url' => route('admin.riders.show', $rider->id),
                ];
            });

        $categories = Category::where('name', 'like', "%{$q}%")
            ->take(5)
            ->get()
            ->map(function ($category) {
                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'url' => route('admin.categories.edit', $category->id),
                ];
            });

        $coupons = Coupon::where('coupon_code', 'like', "%{$q}%")
            ->take(5)
            ->get()
            ->map(function ($coupon) {
                return [
                    'id' => $coupon->id,
                    'code' => $coupon->coupon_code,
                    'type' => $coupon->type,
                    'value' => (float) $coupon->value,
                    'url' => route('admin.coupons.edit', $coupon->id),
                ];
            });

        return response()->json([
            'books' => $books,
            'orders' => $orders,
            'users' => $users,
            'riders' => $riders,
            'categories' => $categories,
            'coupons' => $coupons,
        ]);
    }

    public function authors(Request $request)
    {
        $query = Author::withCount('books');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('about', 'like', "%{$search}%");
            });
        }

        // Apply sorting / filtering
        $filter = $request->input('filter', 'newest');
        switch ($filter) {
            case 'oldest':
                $query->oldest();
                break;
            case 'books_high':
                $query->orderBy('books_count', 'desc');
                break;
            case 'books_low':
                $query->orderBy('books_count', 'asc');
                break;
            case 'newest':
            default:
                $query->latest();
                break;
        }

        $authors = $query->paginate(15)->withQueryString();

        return inertia('Admin/Authors/Index', [
            'authors' => $authors,
            'filters' => (object) $request->only(['search', 'filter']),
        ]);
    }

    // create author form view
    public function createAuthor()
    {
        return inertia('Admin/Authors/Profile', [
            'author' => null,
        ]);
    }

    // edit author form view
    public function editAuthor($id)
    {
        $author = Author::findOrFail($id);
        return inertia('Admin/Authors/Profile', [
            'author' => $author,
        ]);
    }

    // save author (create or update)
    public function saveAuthor(Request $request, $id = null)
    {
        $author = $id ? Author::findOrFail($id) : new Author();

        $data = $request->validate([
            'name' => 'required|string|min:2|max:150|unique:authors,name,' . ($author->id ?? 'NULL'),
            'about' => 'nullable|string|max:1000',
            'photo' => 'nullable',
        ]);

        $photoPath = $author->photo;
        if ($request->hasFile('photo')) {
            $request->validate([
                'photo' => 'image|mimes:jpeg,png,jpg,gif|max:2048'
            ]);
            $imageFile = $request->file('photo');
            $originalName = pathinfo($imageFile->getClientOriginalName(), PATHINFO_FILENAME);
            $fileName = Str::slug($originalName) . '-' . time() . '.' . $imageFile->getClientOriginalExtension();
            $uploadResult = app(ImageKitService::class)->upload($imageFile, $fileName, '/authors/photos');
            if ($uploadResult && isset($uploadResult->url)) {
                $photoPath = $uploadResult->url;
            } else {
                return back()->withErrors(['photo' => 'Failed to upload photo to ImageKit.']);
            }
        }

        $author->fill([
            'name' => $data['name'],
            'slug' => Str::slug($data['name']),
            'about' => $data['about'] ?? null,
            'photo' => $photoPath,
        ]);
        $author->save();

        $message = $id ? 'Author updated successfully!' : 'Author added successfully!';
        return redirect()->route('admin.authors')->with('success', $message);
    }

    // delete author
    public function deleteAuthor($id)
    {
        $author = Author::findOrFail($id);
        $author->delete();

        return back()->with('success', 'Author deleted successfully!');
    }

    // Contact / Support Messages Index
    public function messagesIndex(Request $request)
    {
        $query = ContactUs::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%")
                    ->orWhere('message', 'like', "%{$search}%");
            });
        }

        $totalCount = ContactUs::count();
        $unreadCount = ContactUs::where('is_read', false)->count();

        $messages = $query->latest()->paginate(15)->withQueryString();

        return inertia('Admin/Messages/Index', [
            'messages' => $messages,
            'filters' => (object) $request->only(['search']),
            'stats' => [
                'totalCount' => $totalCount,
                'unreadCount' => $unreadCount,
            ]
        ]);
    }

    // Toggle message read status
    public function toggleMessageRead($id)
    {
        $msg = ContactUs::findOrFail($id);
        $msg->update(['is_read' => !$msg->is_read]);
        return redirect()->back()->with('success', 'Message status updated.');
    }

    // Delete message
    public function deleteMessage($id)
    {
        $msg = ContactUs::findOrFail($id);
        $msg->delete();
        return redirect()->back()->with('success', 'Message deleted successfully.');
    }

    // Reply to message and notify user via email
    public function replyMessage(Request $request, $id)
    {
        $request->validate([
            'reply' => 'required|string|max:1000',
        ]);

        $msg = ContactUs::findOrFail($id);

        // Prevent multiple replies to the same message
        if ($msg->reply !== null) {
            return redirect()->back()->with('error', 'You have already replied to this message.');
        }

        $msg->update([
            'reply' => $request->reply,
            'replied_at' => now(),
            'is_read' => true,
        ]);

        // Send email notification to sender
        Notification::route('mail', $msg->email)
            ->notify(new ContactReplyNotification(
                $msg->name,
                $msg->subject,
                $request->reply
            ));

        return redirect()->back()->with('success', 'Reply sent successfully.');
    }
}
