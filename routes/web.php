<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\RiderController;
use App\Http\Controllers\SellerController;
use App\Http\Controllers\SellerComboController;
use App\Http\Controllers\CouponController;
use App\Http\Controllers\WishlistController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\NotificationController;
use Illuminate\Support\Facades\Route;

// Notification Routes (for admin + seller)
Route::middleware('auth')->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.readAll');
});

Route::get('/', [HomeController::class, 'home'])->name('home');
Route::get('/about', [HomeController::class, 'about'])->name('about');
Route::get('/books/{id}', [CustomerController::class, 'showBook'])->name('customer.books.show');
Route::get('/combos/{id}', [CustomerController::class, 'showCombo'])->name('customer.combos.show');

Route::get('/rider/register', [RiderController::class, 'register'])->name('rider.register');
Route::post('/rider/register', [RiderController::class, 'registerSave'])->name('rider.register.save');

Route::middleware('guest')->group(function () {
    Route::get('/customer/register', [CustomerController::class, 'register'])->name('customer.register');
    Route::post('/customer/register', [CustomerController::class, 'registerSave'])->name('customer.register.save');
    Route::get('/customer/login', [CustomerController::class, 'login'])->name('customer.login');
    Route::post('/customer/login', [CustomerController::class, 'loginSave'])->name('customer.login.save');

    Route::get('/seller/register', [SellerController::class, 'register'])->name('seller.register');
    Route::post('/seller/register', [SellerController::class, 'registerSave'])->name('seller.register.save');
    Route::get('/seller/login', [SellerController::class, 'login'])->name('seller.login');
    Route::post('/seller/login', [SellerController::class, 'loginSave'])->name('seller.login.save');

    Route::get('/rider/login', [RiderController::class, 'login'])->name('rider.login');
    Route::post('/rider/login', [RiderController::class, 'loginSave'])->name('rider.login.save');

    Route::get('/admin/login', [AdminController::class, 'login'])->name('admin.login');
    Route::post('/admin/login', [AdminController::class, 'loginSave'])->name('admin.login.save');
});

Route::middleware(['auth', 'role:admin'])->group(function () {
    Route::get('/admin/global-search', [AdminController::class, 'globalSearch'])->name('admin.global-search');
    Route::get('/admin/dashboard', [AdminController::class, 'dashboard'])->name('admin.dashboard');
    Route::get('/admin/sellers', [AdminController::class, 'sellers'])->name('admin.sellers');
    Route::get('/admin/sellers/{id}', [AdminController::class, 'showSeller'])->name('admin.sellers.show');
    Route::post('/admin/sellers/{id}', [AdminController::class, 'updateSeller'])->name('admin.sellers.update');
    Route::get('/admin/customers', [AdminController::class, 'customers'])->name('admin.customers');
    Route::get('/admin/customers/{id}', [AdminController::class, 'showCustomer'])->name('admin.customers.show');
    Route::put('/admin/customers/{id}', [AdminController::class, 'updateCustomer'])->name('admin.customers.update');
    Route::get('/admin/books', [AdminController::class, 'books'])->name('admin.books');
    Route::get('/admin/books/{id}', [AdminController::class, 'showBook'])->name('admin.books.show');
    Route::post('/admin/sellers/{id}/status', [AdminController::class, 'updateSellerStatus'])->name('admin.sellers.status');
    Route::get('/admin/orders', [AdminController::class, 'ordersIndex'])->name('admin.orders');
    Route::get('/admin/orders/{id}', [AdminController::class, 'ordersShow'])->name('admin.orders.show');
    Route::post('/admin/orders/{id}/assign-rider', [AdminController::class, 'assignRider'])->name('admin.orders.assignRider');
    Route::post('/admin/orders/{id}/refund', [AdminController::class, 'refundOrder'])->name('admin.orders.refund');
    Route::get('/admin/income', [AdminController::class, 'incomeIndex'])->name('admin.income');
    Route::get('/admin/riders', [AdminController::class, 'riders'])->name('admin.riders');
    Route::get('/admin/riders/{id}', [AdminController::class, 'showRider'])->name('admin.riders.show');
    Route::post('/admin/riders/{id}/status', [AdminController::class, 'updateRiderStatus'])->name('admin.riders.status');
    Route::put('/admin/riders/{id}', [AdminController::class, 'updateRider'])->name('admin.riders.update');
    Route::get('/admin/settings', [AdminController::class, 'settingsIndex'])->name('admin.settings');
    Route::post('/admin/settings', [AdminController::class, 'settingsSave'])->name('admin.settings.save');
    Route::post('/admin/logout', [AdminController::class, 'logout'])->name('admin.logout');

    // Category
    Route::get('/admin/categories', [AdminController::class, 'categoriesIndex'])->name('admin.categories.index');
    Route::get('/admin/categories/create', [AdminController::class, 'createCategory'])->name('admin.categories.create');
    Route::post('/admin/categories', [AdminController::class, 'storeCategory'])->name('admin.categories.store');
    Route::get('/admin/categories/{id}/edit', [AdminController::class, 'editCategory'])->name('admin.categories.edit');
    Route::put('/admin/categories/{id}', [AdminController::class, 'updateCategory'])->name('admin.categories.update');
    Route::delete('/admin/categories/{id}', [AdminController::class, 'deleteCategory'])->name('admin.categories.delete');

    // Coupon
    Route::get('/admin/coupons', [CouponController::class, 'index'])->name('admin.coupons.index');
    Route::get('/admin/coupons/create', [CouponController::class, 'create'])->name('admin.coupons.create');
    Route::post('/admin/coupons', [CouponController::class, 'store'])->name('admin.coupons.store');
    Route::get('/admin/coupons/{id}/edit', [CouponController::class, 'edit'])->name('admin.coupons.edit');
    Route::put('/admin/coupons/{id}', [CouponController::class, 'update'])->name('admin.coupons.update');
    Route::delete('/admin/coupons/{id}', [CouponController::class, 'destroy'])->name('admin.coupons.destroy');

    // Admin Payouts Management
    Route::get('/admin/payouts', [AdminController::class, 'payoutsIndex'])->name('admin.payouts.index');
    Route::post('/admin/payouts/{id}/pay', [AdminController::class, 'markPayoutPaid'])->name('admin.payouts.pay');
});

Route::middleware(['auth', 'role:seller'])->group(function () {
    Route::get('/seller/dashboard', [SellerController::class, 'dashboard'])->name('seller.dashboard');
    Route::get('/seller/books', [SellerController::class, 'booksIndex'])->name('seller.books.index');
    Route::get('/seller/books/create', [SellerController::class, 'createBook'])->name('seller.books.create');
    Route::get('/seller/books/{id}', [SellerController::class, 'showBook'])->name('seller.books.show');
    Route::get('/seller/books/{id}/edit', [SellerController::class, 'editBook'])->name('seller.books.edit');
    Route::post('/seller/books', [SellerController::class, 'storeBook'])->name('seller.books.store');
    Route::delete('/seller/books/{id}', [SellerController::class, 'destroyBook'])->name('seller.books.destroy');
    Route::post('/seller/books/{id}/stock', [SellerController::class, 'updateStock'])->name('seller.books.updateStock');

    // Shop Profile
    Route::get('/seller/profile', [SellerController::class, 'shopProfile'])->name('seller.profile');
    Route::post('/seller/profile', [SellerController::class, 'updateShopProfile'])->name('seller.profile.update');

    // Seller Orders Received
    Route::get('/seller/orders', [SellerController::class, 'orders'])->name('seller.orders.index');
    Route::get('/seller/orders/{id}', [SellerController::class, 'showOrder'])->name('seller.orders.show');
    Route::post('/seller/logout', [SellerController::class, 'logout'])->name('seller.logout');

    // Seller Wallet & Payout
    Route::get('/seller/wallet', [SellerController::class, 'wallet'])->name('seller.wallet');
    Route::post('/seller/orders/{id}/request-payout', [SellerController::class, 'requestPayout'])->name('seller.orders.requestPayout');

    // Seller Combos
    Route::get('/seller/combos', [SellerComboController::class, 'index'])->name('seller.combos.index');
    Route::get('/seller/combos/create', [SellerComboController::class, 'create'])->name('seller.combos.create');
    Route::post('/seller/combos', [SellerComboController::class, 'store'])->name('seller.combos.store');
    Route::get('/seller/combos/{id}/edit', [SellerComboController::class, 'edit'])->name('seller.combos.edit');
    Route::put('/seller/combos/{id}', [SellerComboController::class, 'update'])->name('seller.combos.update');
    Route::delete('/seller/combos/{id}', [SellerComboController::class, 'destroy'])->name('seller.combos.destroy');
});

Route::middleware(['auth', 'role:rider'])->group(function () {
    Route::get('/rider/dashboard', [RiderController::class, 'dashboard'])->name('rider.dashboard');
    Route::get('/rider/history', [RiderController::class, 'history'])->name('rider.history');
    Route::get('/rider/orders/{id}', [RiderController::class, 'showOrder'])->name('rider.orders.show');
    Route::post('/rider/orders/{id}/accept', [RiderController::class, 'acceptOrder'])->name('rider.orders.accept');
    Route::post('/rider/orders/{id}/reject', [RiderController::class, 'rejectOrder'])->name('rider.orders.reject');
    Route::post('/rider/orders/{id}/pickup-item/{itemId}', [RiderController::class, 'pickupItem'])->name('rider.orders.pickupItem');
    Route::post('/rider/orders/{id}/on-the-way', [RiderController::class, 'markOnTheWay'])->name('rider.orders.onTheWay');
    Route::post('/rider/orders/{id}/deliver', [RiderController::class, 'deliverOrder'])->name('rider.orders.deliver');
    Route::post('/rider/toggle-online', [RiderController::class, 'toggleOnline'])->name('rider.toggleOnline');
    Route::post('/rider/logout', [RiderController::class, 'logout'])->name('rider.logout');
    Route::get('/rider/profile', [RiderController::class, 'profile'])->name('rider.profile');
    Route::put('/rider/profile', [RiderController::class, 'updateProfile'])->name('rider.profile.update');
});

Route::middleware(['auth', 'role:customer'])->group(function () {
    Route::post('/customer/logout', [CustomerController::class, 'logout'])->name('customer.logout');

    // Customer Profile & Address Management
    Route::get('/customer/profile', [CustomerController::class, 'profile'])->name('customer.profile');
    Route::put('/customer/profile', [CustomerController::class, 'updateProfile'])->name('customer.profile.update');
    Route::post('/customer/addresses', [CustomerController::class, 'storeAddress'])->name('customer.addresses.store');
    Route::put('/customer/addresses/{id}', [CustomerController::class, 'updateAddress'])->name('customer.addresses.update');
    Route::delete('/customer/addresses/{id}', [CustomerController::class, 'deleteAddress'])->name('customer.addresses.destroy');
    Route::post('/customer/addresses/{id}/default', [CustomerController::class, 'setDefaultAddress'])->name('customer.addresses.default');

    // Checkout routes
    Route::get('/checkout', [CheckoutController::class, 'index'])->name('customer.checkout');
    Route::post('/checkout/place-order', [CheckoutController::class, 'placeOrder'])->name('customer.checkout.placeOrder');
    Route::get('/order/{id}/success', [CheckoutController::class, 'orderSuccess'])->name('customer.order.success');

    // Customer Orders
    Route::get('/orders', [CustomerController::class, 'orders'])->name('customer.orders');
    Route::get('/orders/{id}', [CustomerController::class, 'orderDetails'])->name('customer.orders.show');
    Route::post('/orders/{id}/cancel', [CustomerController::class, 'cancelOrder'])->name('customer.orders.cancel');
});

// Guest-friendly Cart & Wishlist routes
Route::group([], function () {
    // Customer Wishlist
    Route::get('/wishlist', [WishlistController::class, 'index'])->name('customer.wishlist.index');
    Route::post('/wishlist/{book}/toggle', [WishlistController::class, 'toggle'])->name('customer.wishlist.toggle');
    // Cart routes
    Route::get('/cart', [CartController::class, 'index'])->name('customer.cart.index');
    Route::post('/cart/coupon/apply', [CartController::class, 'applyCoupon'])->name('customer.cart.coupon.apply');
    Route::post('/cart/coupon/remove', [CartController::class, 'removeCoupon'])->name('customer.cart.coupon.remove');
    Route::post('/cart/{book}/add', [CartController::class, 'add'])->name('customer.cart.add');
    Route::post('/cart/{book}/remove', [CartController::class, 'remove'])->name('customer.cart.remove');
    Route::post('/cart/{book}/update', [CartController::class, 'update'])->name('customer.cart.update');

    // Cart Combos
    Route::post('/cart/combo/{combo}/add', [CartController::class, 'addCombo'])->name('customer.cart.combo.add');
    Route::post('/cart/combo/{combo}/remove', [CartController::class, 'removeCombo'])->name('customer.cart.combo.remove');
    Route::post('/cart/combo/{combo}/update', [CartController::class, 'updateCombo'])->name('customer.cart.combo.update');
});
