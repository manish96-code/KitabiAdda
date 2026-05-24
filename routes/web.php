<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\SellerController;
use Illuminate\Support\Facades\Route;

// Route::get('/', function () {
//     return view('welcome');
// });


Route::get('/', [HomeController::class, 'home'])->name('home');

Route::middleware('guest')->group(function () {
    Route::get('/customer/register', [CustomerController::class, 'register'])->name('customer.register');
    Route::post('/customer/register', [CustomerController::class, 'registerSave'])->name('customer.register.save');
    Route::get('/customer/login', [CustomerController::class, 'login'])->name('customer.login');
    Route::post('/customer/login', [CustomerController::class, 'loginSave'])->name('customer.login.save');

    Route::get('/seller/register', [SellerController::class, 'register'])->name('seller.register');
    Route::post('/seller/register', [SellerController::class, 'registerSave'])->name('seller.register.save');
    Route::get('/seller/login', [SellerController::class, 'login'])->name('seller.login');
    Route::post('/seller/login', [SellerController::class, 'loginSave'])->name('seller.login.save');
});

// Route::middleware('auth', 'admin')->group(function () {
    Route::get('/admin/dashboard', [AdminController::class, 'dashboard'])->name('admin.dashboard');
    Route::get('/admin/sellers', [AdminController::class, 'sellers'])->name('admin.sellers');
    Route::get('/admin/customers', [AdminController::class, 'customers'])->name('admin.customers');
    Route::post('/admin/sellers/{id}/status', [AdminController::class, 'updateSellerStatus'])->name('admin.sellers.status');
// });

// Route::middleware('auth', 'seller')->group(function () {
    Route::get('/seller/dashboard', [SellerController::class, 'dashboard'])->name('seller.dashboard');
    Route::get('/seller/books', [SellerController::class, 'booksIndex'])->name('seller.books.index');
    Route::get('/seller/books/create', [SellerController::class, 'createBook'])->name('seller.books.create');
    Route::get('/seller/books/{id}', [SellerController::class, 'showBook'])->name('seller.books.show');
    Route::get('/seller/books/{id}/edit', [SellerController::class, 'editBook'])->name('seller.books.edit');
    Route::post('/seller/books', [SellerController::class, 'storeBook'])->name('seller.books.store');
    Route::post('/seller/logout', [SellerController::class, 'logout'])->name('seller.logout');
// });

Route::middleware('auth', 'customer')->group(function () {
    Route::post('/customer/logout', [CustomerController::class, 'logout'])->name('customer.logout');
});
