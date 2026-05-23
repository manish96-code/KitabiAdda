<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Seller;
use App\Models\Category;
use App\Models\Book;
use App\Models\BookImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SellerController extends Controller
{
    public function dashboard(){
        $user = Auth::user();
        $seller = $user ? $user->seller : null;

        return inertia('Seller/Dashboard', [
            'seller' => $seller
        ]);
    }

    public function addProduct(){
        return inertia('Seller/Product/AddProduct');
    }


    public function register()
    {
        return inertia('auth/Seller/Register');
    }

    public function registerSave(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|min:3|max:25|regex:/^[a-zA-Z\s]+$/',
            'email' => 'required|email|unique:users,email',
            'phone' => 'required|numeric|unique:users,mobile|regex:/^[6-9][0-9]{9}$/',
            'password' => 'required|min:6|max:16',
            'shop_name' => 'required|string|min:3|max:50',
            'gst_number' => 'required|string|size:15|unique:sellers,gst_number',
            'gst_photo' => 'required|file|mimes:jpeg,png,jpg,pdf|max:2048',
            'address' => 'required|string|min:5|max:255',
            'city' => 'required|string|min:2|max:100',
            'state' => 'required|string|min:2|max:100',
            'pincode' => 'required|string|size:6|regex:/^[1-9][0-9]{5}$/',
        ]);

        $gstPhotoPath = null;
        if ($request->hasFile('gst_photo')) {
            $gstPhotoPath = $request->file('gst_photo')->store('sellers/gst', 'public');
        }

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'mobile' => $data['phone'],
            'password' => $data['password'],
            'role' => 'seller',
        ]);

        Seller::create([
            'user_id' => $user->id,
            'shop_name' => $data['shop_name'],
            'gst_number' => $data['gst_number'],
            'gst_photo' => $gstPhotoPath,
            'address' => $data['address'],
            'city' => $data['city'],
            'state' => $data['state'],
            'pincode' => $data['pincode'],
            'status' => 'pending',
        ]);

        Auth::login($user);

        return redirect()->route('seller.dashboard');
    }

    public function login()
    {
        return inertia('auth/Seller/Login');
    }

    public function loginSave(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|min:6',
        ]);

        if (Auth::attempt($data)) {
            $user = Auth::user();
            if ($user->role === 'seller') {
                return redirect()->route('seller.dashboard');
            }
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            return redirect()->back()->with('error', 'Only sellers are allowed to access this portal.');
        }

        return redirect()->back()->with('error', 'Invalid credentials');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('seller.login');
    }

    public function createBook()
    {
        $categories = Category::all(['id', 'name', 'slug']);
        return inertia('Seller/Books/Create', [
            'categories' => $categories
        ]);
    }

    public function storeBook(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|min:3|max:100',
            'author' => 'required|string|min:3|max:100',
            'category_id' => 'required|exists:categories,id',
            'mrp' => 'required|numeric|min:1',
            'selling_price' => 'required|numeric|min:1|lte:mrp',
            'stock' => 'required|integer|min:0',
            'description' => 'nullable|string|max:1000',
            'images' => 'required|array|min:1|max:5',
            'images.*' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
        ], [
            'selling_price.lte' => 'The selling price must be less than or equal to the MRP.',
            'images.required' => 'You must upload at least one book cover image.',
            'images.*.max' => 'Each cover image must not exceed 2MB in size.',
        ]);

        $book = Book::create([
            'seller_id' => Auth::id(),
            'category_id' => $data['category_id'],
            'title' => $data['title'],
            'author' => $data['author'],
            'mrp' => $data['mrp'],
            'selling_price' => $data['selling_price'],
            'stock' => $data['stock'],
            'description' => $data['description'] ?? null,
        ]);

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $key => $imageFile) {
                $imagePath = $imageFile->store('books/covers', 'public');
                BookImage::create([
                    'book_id' => $book->id,
                    'image_path' => $imagePath,
                    'is_cover' => $key === 0,   
                ]);
            }
        }

        return redirect()->route('seller.dashboard')->with('success', 'Book listing created successfully!');
    }
}
