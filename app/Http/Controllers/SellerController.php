<?php

namespace App\Http\Controllers;

use App\Models\Author;
use App\Models\Book;
use App\Models\BookImage;
use App\Models\Category;
use App\Models\OrderItem;
use App\Models\Seller;
use App\Models\User;
use App\Notifications\UserRegisteredNotification;
use App\Notifications\WelcomeNotification;
use App\Services\ImageKitService;
use App\Services\SellerProfileService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class SellerController extends Controller
{
    public function dashboard()
    {
        $user = Auth::user();
        $seller = $user ? $user->seller : null;
        $sellerId = $user ? $user->id : null;

        if (! $sellerId) {
            return redirect()->route('login')->with('error', 'Please log in first.');
        }

        // --- 1. STATISTICS & MOM CHANGE CALCULATIONS ---

        // Revenue Calculations (excluding cancelled orders)
        $revenueThisMonth = OrderItem::whereHas('book', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })
            ->whereHas('order', function ($q) {
                $q->where('status', '!=', 'cancelled');
            })
            ->where('created_at', '>=', now()->subDays(30))
            ->sum('seller_earning');

        $revenueLastMonth = OrderItem::whereHas('book', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })
            ->whereHas('order', function ($q) {
                $q->where('status', '!=', 'cancelled');
            })
            ->where('created_at', '>=', now()->subDays(60))
            ->where('created_at', '<', now()->subDays(30))
            ->sum('seller_earning');

        $revenueChange = 0;
        if ($revenueLastMonth > 0) {
            $revenueChange = round((($revenueThisMonth - $revenueLastMonth) / $revenueLastMonth) * 100, 1);
        } elseif ($revenueThisMonth > 0) {
            $revenueChange = 100.0;
        }

        $totalRevenue = OrderItem::whereHas('book', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })
            ->whereHas('order', function ($q) {
                $q->where('status', '!=', 'cancelled');
            })
            ->sum('seller_earning');

        // Listed Books Calculations
        $booksThisMonth = Book::where('seller_id', $sellerId)
            ->where('status', 'active')
            ->where('created_at', '>=', now()->subDays(30))
            ->count();

        $booksTotal = Book::where('seller_id', $sellerId)
            ->where('status', 'active')
            ->count();

        $booksChange = 0;
        if ($booksTotal > $booksThisMonth) {
            $prevBooks = $booksTotal - $booksThisMonth;
            $booksChange = round(($booksThisMonth / $prevBooks) * 100, 1);
        } elseif ($booksTotal > 0) {
            $booksChange = 100.0;
        }

        // Orders Received Calculations
        $ordersThisMonth = OrderItem::whereHas('book', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })
            ->where('created_at', '>=', now()->subDays(30))
            ->count();

        $ordersLastMonth = OrderItem::whereHas('book', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })
            ->where('created_at', '>=', now()->subDays(60))
            ->where('created_at', '<', now()->subDays(30))
            ->count();

        $ordersChange = 0;
        if ($ordersLastMonth > 0) {
            $ordersChange = round((($ordersThisMonth - $ordersLastMonth) / $ordersLastMonth) * 100, 1);
        } elseif ($ordersThisMonth > 0) {
            $ordersChange = 100.0;
        }

        $totalOrders = OrderItem::whereHas('book', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })->count();

        // Pending Orders Count
        $pendingOrdersCount = OrderItem::whereHas('book', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })
            ->whereHas('order', function ($q) {
                $q->whereIn('status', ['confirmed', 'processing']);
            })
            ->count();

        $deliveredOrdersCount = OrderItem::whereHas('book', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })
            ->whereHas('order', function ($q) {
                $q->where('status', 'delivered');
            })
            ->count();

        $stats = [
            'total_revenue' => [
                'value' => (float) $totalRevenue,
                'change' => abs($revenueChange),
                'positive' => $revenueChange >= 0,
            ],
            'books_listed' => [
                'value' => $booksTotal,
                'change' => abs($booksChange),
                'positive' => $booksChange >= 0,
            ],
            'orders_received' => [
                'value' => $totalOrders,
                'change' => abs($ordersChange),
                'positive' => $ordersChange >= 0,
            ],
            'shop_rating' => [
                'value' => 4.9,
                'count' => $deliveredOrdersCount ?: 5,
            ],
        ];

        // --- 2. RECENT ORDERS (LATEST 5) ---
        $recentOrders = OrderItem::whereHas('book', function ($q) use ($sellerId) {
            $q->where('seller_id', $sellerId);
        })
            ->with(['order.user', 'book'])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($item) {
                $statusMap = [
                    'pending' => 'Pending',
                    'confirmed' => 'Confirmed',
                    'processing' => 'Processing',
                    'shipped' => 'Shipped',
                    'delivered' => 'Completed',
                    'cancelled' => 'Cancelled',
                    'returned' => 'Returned',
                ];
                $orderStatus = $item->order->status;
                $status = $statusMap[$orderStatus] ?? ucfirst($orderStatus);

                return [
                    'id' => (string) $item->id,
                    'order_number' => $item->order->order_number,
                    'customer' => $item->order->shipping_address['receiver_name'] ?? ($item->order->user->name ?? 'Guest Customer'),
                    'title' => $item->title,
                    'amount' => (float) $item->seller_earning,
                    'status' => $status,
                    'date' => $item->created_at->format('Y-m-d'),
                ];
            });

        // --- 3. ACTIVE BOOKS (LATEST 5 HIGHLIGHTS) ---
        $activeBooks = Book::where('seller_id', $sellerId)
            ->where('status', 'active')
            ->with('author')
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($book) {
                $status = 'In Stock';
                if ($book->stock == 0) {
                    $status = 'Out of Stock';
                } elseif ($book->stock <= 5) {
                    $status = 'Low Stock';
                }

                return [
                    'id' => $book->id,
                    'title' => $book->title,
                    'author' => $book->author->name ?? 'Unknown',
                    'price' => (float) $book->selling_price,
                    'stock' => $book->stock,
                    'status' => $status,
                ];
            });

        // --- 4. WEEKLY EARNINGS TREND ---
        $salesChart = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $dayName = $date->format('D');

            $earnings = OrderItem::whereHas('book', function ($q) use ($sellerId) {
                $q->where('seller_id', $sellerId);
            })
                ->whereHas('order', function ($q) {
                    $q->where('status', '!=', 'cancelled');
                })
                ->whereDate('created_at', $date->toDateString())
                ->sum('seller_earning');

            $salesChart[] = [
                'day' => $dayName,
                'sales' => (float) $earnings,
            ];
        }

        return inertia('Seller/Dashboard', [
            'seller' => $seller,
            'stats' => $stats,
            'recent_orders' => $recentOrders,
            'active_books' => $activeBooks,
            'sales_chart' => $salesChart,
            'pending_orders_count' => $pendingOrdersCount,
        ]);
    }

    public function addProduct()
    {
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
            'password_confirmation' => 'required|same:password',
            'shop_name' => 'required|string|min:3|max:50',
            'gst_number' => 'required|string|size:15|unique:sellers,gst_number',
            'gst_photo' => 'required|file|mimes:jpeg,png,jpg,pdf|max:2048',
            'address' => 'required|string|min:5|max:255',
            'city' => 'required|string|min:2|max:100',
            'state' => 'required|string|min:2|max:100',
            'pincode' => 'required|string|size:6|regex:/^[1-9][0-9]{5}$/',
        ], [
            'password_confirmation.same' => 'Passwords do not match.',
            'password_confirmation.required' => 'Confirm password is required.',
        ]);

        $gstPhotoPath = null;
        if ($request->hasFile('gst_photo')) {
            $gstPhoto = $request->file('gst_photo');
            $originalName = pathinfo($gstPhoto->getClientOriginalName(), PATHINFO_FILENAME);
            $fileName = Str::slug($originalName).'-'.time().'-gst.'.$gstPhoto->getClientOriginalExtension();
            $uploadResult = app(ImageKitService::class)->upload($gstPhoto, $fileName, '/sellers/gst');
            if ($uploadResult && isset($uploadResult->url)) {
                $gstPhotoPath = $uploadResult->url;
            }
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

        // Send welcome email
        $user->notify(new WelcomeNotification('seller'));

        // Notify admins
        $admins = User::where('role', 'admin')->get();
        Notification::send($admins, new UserRegisteredNotification($user, 'seller'));

        return redirect()->route('login')->with('success', 'Registration successful! Your seller account is pending admin approval. You can log in once approved.');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }

    public function booksIndex(Request $request)
    {
        $query = Book::where('seller_id', Auth::id())->with('category', 'images', 'author');

        // Search filter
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
                    });
            });
        }

        // Status filter
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $books = $query->latest()->paginate(10)->withQueryString();

        return inertia('Seller/Books/Index', [
            'books' => $books,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function createBook()
    {
        $categories = Category::all(['id', 'name', 'slug']);

        return inertia('Seller/Books/Create', [
            'categories' => $categories,
        ]);
    }

    public function editBook($id)
    {
        $book = Book::where('id', $id)
            ->where('seller_id', Auth::id())
            ->with(['images', 'author'])
            ->firstOrFail();

        $categories = Category::all(['id', 'name', 'slug']);

        return inertia('Seller/Books/Edit', [
            'book' => $book,
            'categories' => $categories,
        ]);
    }

    public function showBook($id)
    {
        $book = Book::where('id', $id)
            ->where('seller_id', Auth::id())
            ->with(['images', 'category', 'author'])
            ->firstOrFail();

        return inertia('Seller/Books/Show', [
            'book' => $book,
        ]);
    }

    public function storeBook(Request $request)
    {
        $sellerId = $request->user()?->id ?: (Auth::id() ?: (User::where('role', 'seller')->first()?->id ?: 1));

        $step = $request->query('step', 4);
        $bookId = $request->input('book_id');

        // Step-specific validation rules
        $rules = [];
        if ($step == 1) {
            $rules = [
                'title' => 'required|string|min:3|max:100',
                'author' => 'required|string|min:3|max:100',
                'author_about' => 'nullable|string|max:1000',
                'author_photo' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
                'category_id' => 'required|exists:categories,id',
                'language' => 'required|string|max:50',
                'condition' => 'required|in:new,old',
                'description' => 'nullable|string|max:2000',
            ];
        } elseif ($step == 2) {
            $rules = [
                'publisher' => 'required|string|min:2|max:100',
                'edition' => 'required|string|min:1|max:100',
                'publication_year' => 'nullable|integer|min:1900|max:'.date('Y'),
            ];
        } elseif ($step == 3) {
            $rules = [
                'variants' => 'required|array|min:1',
                'variants.*.id' => 'nullable',
                'variants.*.format' => 'required|string|in:paperback,hardcover,ebook,audiobook',
                'variants.*.mrp' => 'required|numeric|min:1',
                'variants.*.selling_price' => 'required|numeric|min:1',
                'variants.*.stock' => 'nullable|integer|min:0',
                'variants.*.isbn_10' => 'nullable|string|size:10',
                'variants.*.isbn_13' => 'nullable|string|size:13',
                'variants.*.pages' => 'nullable|integer|min:1',
                'variants.*.weight' => 'nullable|numeric|min:0',
                'variants.*.length' => 'nullable|numeric|min:0',
                'variants.*.breadth' => 'nullable|numeric|min:0',
                'variants.*.height' => 'nullable|numeric|min:0',
            ];
        } elseif ($step == 4) {
            $hasExistingImages = false;
            if ($bookId) {
                $existingCount = BookImage::where('book_id', $bookId)->count();
                $deletedCount = is_array($request->input('deleted_images')) ? count($request->input('deleted_images')) : 0;
                if (($existingCount - $deletedCount) > 0) {
                    $hasExistingImages = true;
                }
            }

            $rules = [
                'images' => ($hasExistingImages ? 'nullable' : 'required').'|array|max:5',
                'images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
            ];
        }

        $data = $request->validate($rules, [
            'selling_price.lte' => 'The selling price must be less than or equal to the MRP.',
            'images.required' => 'You must upload at least one book cover image.',
            'images.*.max' => 'Each cover image must not exceed 2MB in size.',
        ]);

        if ($step == 3) {
            // Additional manual validation for variants
            foreach ($request->input('variants', []) as $index => $vData) {
                if (isset($vData['selling_price']) && isset($vData['mrp']) && (float)$vData['selling_price'] > (float)$vData['mrp']) {
                    throw ValidationException::withMessages([
                        "variants.{$index}.selling_price" => "The selling price must be less than or equal to the MRP.",
                    ]);
                }
                if (in_array($vData['format'], ['ebook', 'audiobook'])) {
                    $hasFile = $request->hasFile("variants.{$index}.file");
                    $existingPath = $vData['file_path'] ?? null;
                    if (!$hasFile && !$existingPath) {
                        throw ValidationException::withMessages([
                            "variants.{$index}.file" => "You must upload a digital file for E-Book or Audiobook.",
                        ]);
                    }
                } else {
                    if (!isset($vData['stock']) || $vData['stock'] === null || $vData['stock'] === '') {
                        throw ValidationException::withMessages([
                            "variants.{$index}.stock" => "Stock is required for physical formats.",
                        ]);
                    }
                }
            }
        }

        if ($step == 1) {
            $authorName = ucwords(strtolower(trim($data['author'])));
            $author = Author::firstOrCreate(
                ['name' => $authorName],
                ['slug' => Str::slug($authorName)]
            );

            if ($request->filled('author_about')) {
                $author->update(['about' => $request->author_about]);
            }

            if ($request->hasFile('author_photo')) {
                $photoFile = $request->file('author_photo');
                $originalName = pathinfo($photoFile->getClientOriginalName(), PATHINFO_FILENAME);
                $fileName = Str::slug($originalName).'-'.time().'.'.$photoFile->getClientOriginalExtension();
                $uploadResult = app(ImageKitService::class)->upload($photoFile, $fileName, '/authors/photos');
                if ($uploadResult && isset($uploadResult->url)) {
                    $author->update(['photo' => $uploadResult->url]);
                }
            }

            if ($bookId) {
                // If they go back and edit step 1
                $book = Book::where('id', $bookId)->where('seller_id', $sellerId)->firstOrFail();
                $book->update([
                    'title' => $data['title'],
                    'author_id' => $author->id,
                    'category_id' => $data['category_id'],
                    'language' => $data['language'],
                    'condition' => $data['condition'],
                    'description' => $data['description'] ?? null,
                ]);

                return back()->with(['book_id' => $book->id]);
            } else {
                // Generate unique slug
                $slug = Str::slug($data['title']);
                $originalSlug = $slug;
                $counter = 1;
                while (Book::where('slug', $slug)->exists()) {
                    $slug = $originalSlug.'-'.$counter++;
                }

                $book = Book::create([
                    'seller_id' => $sellerId,
                    'category_id' => $data['category_id'],
                    'title' => $data['title'],
                    'slug' => $slug,
                    'author_id' => $author->id,
                    'language' => $data['language'],
                    'condition' => $data['condition'],
                    'description' => $data['description'] ?? null,
                    'status' => 'draft',
                ]);

                return back()->with(['book_id' => $book->id]);
            }
        } else {
            $book = Book::where('id', $bookId)->where('seller_id', $sellerId)->firstOrFail();

            if ($step == 2) {
                $book->update([
                    'publisher' => $data['publisher'],
                    'edition' => $data['edition'],
                    'publication_year' => $data['publication_year'] ?? null,
                ]);

                return back();
            } elseif ($step == 3) {
                $submittedVariantIds = [];

                foreach ($request->input('variants', []) as $index => $vData) {
                    $variantId = $vData['id'] ?? null;
                    $filePath = $vData['file_path'] ?? null;
                    $fileId = $vData['file_id'] ?? null;

                    if ($request->hasFile("variants.{$index}.file")) {
                        $uploadedFile = $request->file("variants.{$index}.file");
                        $originalName = pathinfo($uploadedFile->getClientOriginalName(), PATHINFO_FILENAME);
                        $fileName = Str::slug($originalName).'-'.time().'.'.$uploadedFile->getClientOriginalExtension();
                        
                        $uploadResult = app(ImageKitService::class)->upload($uploadedFile, $fileName, '/books/files');
                        if ($uploadResult && isset($uploadResult->url)) {
                            if ($fileId) {
                                app(ImageKitService::class)->delete($fileId);
                            }
                            $filePath = $uploadResult->url;
                            $fileId = $uploadResult->fileId;
                        } else {
                            throw ValidationException::withMessages([
                                "variants.{$index}.file" => "Failed to upload digital file to ImageKit.",
                            ]);
                        }
                    }

                    $variant = $book->variants()->updateOrCreate(
                        ['id' => $variantId],
                        [
                            'format' => $vData['format'],
                            'mrp' => $vData['mrp'],
                            'selling_price' => $vData['selling_price'],
                            'stock' => in_array($vData['format'], ['ebook', 'audiobook']) ? null : $vData['stock'],
                            'isbn_10' => $vData['isbn_10'] ?? null,
                            'isbn_13' => $vData['isbn_13'] ?? null,
                            'pages' => $vData['pages'] ?? null,
                            'weight' => in_array($vData['format'], ['ebook', 'audiobook']) ? null : ($vData['weight'] ?? null),
                            'length' => in_array($vData['format'], ['ebook', 'audiobook']) ? null : ($vData['length'] ?? null),
                            'breadth' => in_array($vData['format'], ['ebook', 'audiobook']) ? null : ($vData['breadth'] ?? null),
                            'height' => in_array($vData['format'], ['ebook', 'audiobook']) ? null : ($vData['height'] ?? null),
                            'file_path' => $filePath,
                            'file_id' => $fileId,
                            'status' => 'active',
                        ]
                    );

                    $submittedVariantIds[] = $variant->id;
                }

                // Delete variants that were removed in the frontend form
                $deletedVariants = $book->variants()->whereNotIn('id', $submittedVariantIds)->get();
                foreach ($deletedVariants as $deletedV) {
                    if ($deletedV->file_id) {
                        app(ImageKitService::class)->delete($deletedV->file_id);
                    }
                    $deletedV->delete();
                }

                return back();
            } elseif ($step == 4) {
                // Handle deleted images
                if ($request->has('deleted_images') && is_array($request->input('deleted_images'))) {
                    $deletedIds = $request->input('deleted_images');
                    $imagesToDelete = BookImage::where('book_id', $book->id)
                        ->whereIn('id', $deletedIds)
                        ->get();

                    foreach ($imagesToDelete as $img) {
                        if ($img->imagekit_id) {
                            app(ImageKitService::class)->delete($img->imagekit_id);
                        }
                        $img->delete();
                    }
                }

                $coverImageId = $request->input('cover_image_id');
                $coverImageIndex = $request->input('cover_image_index');

                // If cover_image_id is provided, set it as the cover
                if ($coverImageId) {
                    BookImage::where('book_id', $book->id)->update(['is_cover' => false]);
                    BookImage::where('book_id', $book->id)->where('id', $coverImageId)->update(['is_cover' => true]);
                }

                // Handle new images - upload to ImageKit
                if ($request->hasFile('images')) {
                    // If a new image is selected as cover, reset all existing images' cover status
                    if ($coverImageIndex !== null && $coverImageIndex >= 0) {
                        BookImage::where('book_id', $book->id)->update(['is_cover' => false]);
                    } else {
                        // Check if there is already a cover image in the database
                        $hasCover = BookImage::where('book_id', $book->id)->where('is_cover', true)->exists();
                    }

                    foreach ($request->file('images') as $key => $imageFile) {
                        $originalName = pathinfo($imageFile->getClientOriginalName(), PATHINFO_FILENAME);
                        $fileName = Str::slug($originalName).'-'.time().'-'.$key.'.'.$imageFile->getClientOriginalExtension();

                        $isCover = false;
                        if ($coverImageIndex !== null && $coverImageIndex >= 0) {
                            $isCover = ($key == $coverImageIndex);
                        } else {
                            $isCover = ! $hasCover && $key === 0;
                            if ($isCover) {
                                $hasCover = true;
                            }
                        }

                        // Upload to ImageKit
                        $uploadResult = app(ImageKitService::class)->upload($imageFile, $fileName, '/books/covers');
                        if ($uploadResult && isset($uploadResult->url)) {
                            BookImage::create([
                                'book_id' => $book->id,
                                'image_path' => $uploadResult->url,
                                'imagekit_id' => $uploadResult->fileId,
                                'is_cover' => $isCover,
                            ]);
                        } else {
                            Log::error('Failed to upload image to ImageKit: '.$fileName);
                        }
                    }
                }

                // If there is no cover image, make the first available image the cover
                $firstImage = BookImage::where('book_id', $book->id)->first();
                if ($firstImage && ! BookImage::where('book_id', $book->id)->where('is_cover', true)->exists()) {
                    $firstImage->update(['is_cover' => true]);
                }

                // Set status based on action
                $action = $request->query('action', 'publish');
                $status = ($action === 'draft') ? 'draft' : 'active';
                $book->update(['status' => $status]);

                // Final submission, redirect to index
                return redirect()->route('seller.books.index')->with('success', 'Book saved successfully!');
            }
        }
    }

    // shop profile
    public function shopProfile()
    {
        $user = Auth::user();
        $seller = $user->seller;
        $bookCount = Book::where('seller_id', $user->id)->count();

        return inertia('Seller/Profile/Profile', [
            'seller' => $seller,
            'user' => $user,
            'bookCount' => $bookCount,
        ]);
    }

    // update shop profile
    public function updateShopProfile(Request $request)
    {
        $user = Auth::user();
        $seller = $user->seller;

        app(SellerProfileService::class)->update($request, $user, $seller);

        return redirect()->route('seller.profile')->with('success', 'Profile updated successfully!');
    }

    // seller orders list
    public function orders(Request $request)
    {
        $sellerId = Auth::id();

        // Get all order items belonging to books of this seller
        $query = OrderItem::whereHas('book', function ($query) use ($sellerId) {
            $query->where('seller_id', $sellerId);
        });

        // Search filter
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->whereHas('order', function ($oq) use ($search) {
                    $oq->where('order_number', 'like', "%{$search}%");
                })
                    ->orWhere('title', 'like', "%{$search}%")
                    ->orWhere('author', 'like', "%{$search}%");
            });
        }

        $orderItems = $query->with(['order.user', 'order.payment', 'book.images'])
            ->latest()
            ->get();

        $groupedOrders = $orderItems->groupBy('order_id')->map(function ($items) {
            $firstItem = $items->first();
            $order = $firstItem->order;

            return [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'created_at' => $order->created_at->toIso8601String(),
                'status' => $order->status,
                'total_quantity' => $items->sum('quantity'),
                'total_earning' => (float) $items->sum('seller_earning'),
                'items' => $items->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'title' => $item->title,
                        'author' => $item->author,
                        'quantity' => $item->quantity,
                        'selling_price' => (float) $item->selling_price,
                        'mrp' => (float) $item->mrp,
                        'seller_earning' => (float) $item->seller_earning,
                        'book_details' => $item->book_details,
                        'images' => $item->book->images ?? [],
                        'payout_status' => $item->payout_status,
                    ];
                })->values(),
            ];
        })->values();

        return inertia('Seller/Orders/Index', [
            'orders' => $groupedOrders,
            'filters' => $request->only(['search']),
        ]);
    }

    // seller order item show
    public function showOrder($id)
    {
        $sellerId = Auth::id();

        $orderItem = OrderItem::where('id', $id)
            ->whereHas('book', function ($query) use ($sellerId) {
                $query->where('seller_id', $sellerId);
            })
            ->with(['order.user', 'order.payment', 'book.images'])
            ->firstOrFail();

        $orderItems = OrderItem::where('order_id', $orderItem->order_id)
            ->whereHas('book', function ($query) use ($sellerId) {
                $query->where('seller_id', $sellerId);
            })
            ->with(['book.images'])
            ->latest()
            ->get();

        return inertia('Seller/Orders/Show', [
            'orderItem' => $orderItem,
            'orderItems' => $orderItems,
        ]);
    }

    public function destroyBook($id)
    {
        $sellerId = Auth::id();
        $book = Book::where('id', $id)->where('seller_id', $sellerId)->firstOrFail();

        foreach ($book->images as $image) {
            if ($image->imagekit_id) {
                app(ImageKitService::class)->delete($image->imagekit_id);
            }
            $image->delete();
        }

        $book->delete();

        return redirect()->route('seller.books.index')->with('success', 'Book deleted successfully!');
    }

    public function updateStock(Request $request, $id)
    {
        $request->validate([
            'stock' => 'required|integer|min:0',
            'variant_id' => 'nullable|exists:book_variants,id',
        ]);

        $book = Book::where('id', $id)
            ->where('seller_id', Auth::id())
            ->firstOrFail();

        if ($request->filled('variant_id')) {
            $variant = $book->variants()->findOrFail($request->variant_id);
            $variant->update([
                'stock' => $request->stock,
            ]);
        } else {
            $firstVariant = $book->variants()->first();
            if ($firstVariant) {
                $firstVariant->update([
                    'stock' => $request->stock,
                ]);
            }
        }

        return redirect()->back()->with('success', 'Stock updated successfully!');
    }

    // Wallet & Earnings dashboard
    public function wallet()
    {
        $user = Auth::user();
        $seller = $user->seller;
        $sellerId = $user->id;

        $orderItems = OrderItem::whereHas('book', function ($query) use ($sellerId) {
            $query->where('seller_id', $sellerId);
        })
            ->whereHas('order', function ($query) {
                $query->where('status', '!=', 'cancelled');
            })
            ->with(['order.user', 'order.payment', 'book.images'])
            ->latest()
            ->get();

        // Calculate Payout Metrics
        $totalEarnings = $orderItems->sum('seller_earning');
        $paidBalance = $orderItems->where('payout_status', 'paid')->sum('seller_earning');
        $requestedBalance = $orderItems->where('payout_status', 'requested')->sum('seller_earning');

        // Pending/Available means order is delivered AND payout status is pending
        $pendingBalance = $orderItems->filter(function ($item) {
            return $item->payout_status === 'pending' && $item->order->status === 'delivered';
        })->sum('seller_earning');

        // Transform transactions for frontend listing
        $transactions = $orderItems->map(function ($item) {
            return [
                'id' => $item->id,
                'order_number' => $item->order->order_number,
                'title' => $item->title,
                'quantity' => $item->quantity,
                'selling_price' => (float) $item->selling_price,
                'seller_earning' => (float) $item->seller_earning,
                'order_status' => $item->order->status,
                'payout_status' => $item->payout_status,
                'payout_requested_at' => $item->payout_requested_at ? $item->payout_requested_at->toIso8601String() : null,
                'payout_paid_at' => $item->payout_paid_at ? $item->payout_paid_at->toIso8601String() : null,
                'created_at' => $item->created_at->toIso8601String(),
            ];
        });

        return inertia('Seller/Wallet/Index', [
            'seller' => $seller,
            'stats' => [
                'total_earnings' => (float) $totalEarnings,
                'paid_balance' => (float) $paidBalance,
                'requested_balance' => (float) $requestedBalance,
                'pending_balance' => (float) $pendingBalance,
            ],
            'transactions' => $transactions,
        ]);
    }

    // Request Payout
    public function requestPayout($id)
    {
        $sellerId = Auth::id();

        $orderItem = OrderItem::where('id', $id)
            ->whereHas('book', function ($query) use ($sellerId) {
                $query->where('seller_id', $sellerId);
            })
            ->with('order')
            ->firstOrFail();

        // Check if the order is delivered
        if ($orderItem->order->status !== 'delivered') {
            return back()->with('error', 'Cannot request payout — order must be delivered first.');
        }

        // Check if the payout is already requested or paid
        if ($orderItem->payout_status !== 'pending') {
            return back()->with('error', 'Payout has already been requested or paid.');
        }

        // Update status to requested
        $orderItem->update([
            'payout_status' => 'requested',
            'payout_requested_at' => now(),
        ]);

        return back()->with('success', 'Payout requested successfully! Admin will verify and transfer soon.');
    }

    public function searchAuthors(Request $request)
    {
        $search = $request->query('query', '');

        if (strlen($search) < 1) {
            return response()->json([]);
        }

        $authors = Author::where('name', 'like', "%{$search}%")
            ->limit(10)
            ->get(['id', 'name', 'about']);

        return response()->json($authors);
    }
}
