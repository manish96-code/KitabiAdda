<?php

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

Route::middleware('auth')->group(function () {
    Route::post('/customer/logout', [CustomerController::class, 'logout'])->name('customer.logout');
    Route::post('/seller/logout', [SellerController::class, 'logout'])->name('seller.logout');
});

