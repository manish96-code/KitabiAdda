<?php

namespace App\Http\Controllers;

use App\Models\Author;
use App\Models\Book;
use App\Models\BookVariant;
use App\Models\Category;
use App\Models\ContactUs;
use App\Models\Setting;
use App\Models\User;
use DB;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use App\Notifications\ContactAcknowledgementNotification;
use App\Notifications\ContactMessageSubmittedNotification;

class HomeController extends Controller
{
    public function home(Request $request)
    {
        // Auto-copy generated banners if they don't exist in public/images
        $publicImagesDir = public_path('images');
        if (!file_exists($publicImagesDir)) {
            mkdir($publicImagesDir, 0755, true);
        }
        $banners = [
            'book_fair_banner.png' => 'book_fair_banner_1781760925262.png',
            'top100_banner.png' => 'top100_banner_1781760941262.png',
            'boxsets_banner.png' => 'boxsets_banner_1781760953943.png'
        ];
        foreach ($banners as $dest => $src) {
            $destPath = $publicImagesDir . '/' . $dest;
            $srcPath = 'C:/Users/manis/.gemini/antigravity-ide/brain/32654a24-d3f7-4082-af28-1ad0f6b740bf/' . $src;
            if (!file_exists($destPath) && file_exists($srcPath)) {
                copy($srcPath, $destPath);
            }
        }

        $query = Book::forCustomer()
            ->with(['images', 'category', 'author'])
            ->latest();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhereHas('author', function ($aq) use ($search) {
                        $aq->where('name', 'like', "%{$search}%");
                    })
                    ->orWhereHas('variants', function ($vq) use ($search) {
                        $vq->where('isbn_10', 'like', "%{$search}%")
                            ->orWhere('isbn_13', 'like', "%{$search}%");
                    })
                    ->orWhere('publisher', 'like', "%{$search}%")
                    ->orWhere('edition', 'like', "%{$search}%")
                    ->orWhere('language', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('publication_year', 'like', "%{$search}%")
                    ->orWhereHas('category', function ($catQuery) use ($search) {
                        $catQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        $books = $query->take(120)->get();

        // New Arrivals: Recently added books
        $newArrivals = Book::forCustomer()
            ->with(['images', 'category', 'author'])
            ->latest()
            ->take(10)
            ->get();

        // Trending Books: Most sold (high sales) books
        $topBookIds = DB::table('order_items')
            ->select('book_id', DB::raw('SUM(quantity) as total_sales'))
            ->groupBy('book_id')
            ->orderBy('total_sales', 'desc')
            ->take(10)
            ->pluck('book_id')
            ->toArray();

        if (count($topBookIds) > 0) {
            $trendingBooks = Book::forCustomer()
                ->whereIn('id', $topBookIds)
                ->with(['images', 'category', 'author'])
                ->get()
                ->sortBy(function ($book) use ($topBookIds) {
                    return array_search($book->id, $topBookIds);
                })
                ->values();
        } else {
            $trendingBooks = collect();
        }

        $featuredAuthors = Author::withCount('books')
            ->orderBy('books_count', 'desc')
            ->take(5)
            ->get()
            ->map(function ($author) {
                return [
                    'name' => $author->name,
                    'image' => $author->photo,
                    'genre' => $author->books_count . ' Book' . ($author->books_count !== 1 ? 's' : '') . ' Catalog',
                ];
            });

        $categoryShelves = Category::whereHas('books', function ($q) {
            $q->where('status', 'active');
        })
            ->withCount([
                'books' => function ($q) {
                    $q->where('status', 'active');
                }
            ])
            ->orderBy('books_count', 'desc')
            ->take(3)
            ->get()
            ->map(function ($cat) {
                return [
                    'id' => $cat->id,
                    'name' => $cat->name,
                    'slug' => $cat->slug,
                    'books' => Book::forCustomer()
                        ->where('category_id', $cat->id)
                        ->with(['images', 'category', 'author'])
                        ->latest()
                        ->take(10)
                        ->get(),
                ];
            });

        $categories = Category::select('id', 'name', 'slug')->orderBy('name')->get();

        return inertia('Customer/Home', [
            'books' => $books,
            'newArrivals' => $newArrivals,
            'trendingBooks' => $trendingBooks,
            'categories' => $categories,
            'categoryShelves' => $categoryShelves,
            'featuredAuthors' => $featuredAuthors,
            'search' => $search ?? '',

            'banners' => json_decode(Setting::get('home_banners'), true) ?: []
        ]);
    }

    public function about()
    {
        $aboutTitle = Setting::get('about_title', 'About KitabiAdda');
        $aboutContent = Setting::get('about_content', 'Welcome to KitabiAdda - Your ultimate bookstore companion!');

        return inertia('Customer/About', [
            'about' => [
                'title' => $aboutTitle,
                'content' => $aboutContent,
            ]
        ]);
    }

    public function contact()
    {
        return inertia('Customer/Contact');
    }

    public function allBooks(Request $request)
    {
        $query = Book::forCustomer()->with(['images', 'category', 'author']);

        // Search filter
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhereHas('author', function ($aq) use ($search) {
                        $aq->where('name', 'like', "%{$search}%");
                    })
                    ->orWhere('publisher', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Category filter (slug or id)
        if ($request->filled('category')) {
            $categorySlugOrId = $request->category;
            $query->whereHas('category', function ($q) use ($categorySlugOrId) {
                if (is_numeric($categorySlugOrId)) {
                    $q->where('id', $categorySlugOrId);
                } else {
                    $q->where('slug', $categorySlugOrId);
                }
            });
        }

        // Condition filter (new, old)
        if ($request->filled('condition')) {
            $conditions = (array) $request->condition;
            $query->whereIn('condition', $conditions);
        }

        // Price range filter
        if ($request->filled('price_min') || $request->filled('price_max')) {
            $min = (int) $request->input('price_min', 0);
            $max = (int) $request->input('price_max', 5000);
            $query->whereHas('variants', function ($q) use ($min, $max) {
                $q->where('status', 'active')
                    ->whereBetween('selling_price', [$min, $max]);
            });
        }

        // Sorting
        $sort = $request->input('sort', 'latest');
        if ($sort === 'price_low') {
            $query->orderBy(
                BookVariant::select('selling_price')
                    ->whereColumn('book_variants.book_id', 'books.id')
                    ->where('status', 'active')
                    ->orderBy('selling_price', 'asc')
                    ->limit(1),
                'asc'
            );
        } elseif ($sort === 'price_high') {
            $query->orderBy(
                BookVariant::select('selling_price')
                    ->whereColumn('book_variants.book_id', 'books.id')
                    ->where('status', 'active')
                    ->orderBy('selling_price', 'asc')
                    ->limit(1),
                'desc'
            );
        } elseif ($sort === 'popular') {
            $query->withSum('orderItems', 'quantity')
                ->orderByRaw('COALESCE(order_items_sum_quantity, 0) DESC');
        } else {
            $query->latest();
        }

        $books = \Inertia\Inertia::scroll(fn() => $query->paginate(12)->withQueryString());

        $totalActiveBooks = Book::forCustomer()->count();

        $categories = Category::select('id', 'name', 'slug')
            ->withCount([
                'books' => function ($q) {
                    $q->where('status', 'active')
                        ->whereHas('seller.seller', function ($sq) {
                            $sq->where('status', 'approved');
                        });
                }
            ])
            ->orderBy('name')
            ->get();

        return inertia('Customer/Books', [
            'books' => $books,
            'categories' => $categories,
            'totalActiveBooks' => $totalActiveBooks,
            'filters' => (object) $request->only(['search', 'category', 'sort', 'condition', 'price_min', 'price_max']),
        ]);
    }

    public function submitContact(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:25', 'regex:/^[a-zA-Z ]+$/'],
            'email' => ['required', 'string', 'email', 'max:50'],
            'subject' => ['required', 'string', 'max:100'],
            'message' => ['required', 'string', 'max:500'],
        ]);

        $contactMessage = ContactUs::create($validated);

        Notification::route('mail', $validated['email'])
            ->notify(new ContactAcknowledgementNotification(
                $validated['name'],
                $validated['subject'],
                $validated['message']
            ));

        $admins = User::where('role', 'admin')->get();
        Notification::send($admins, new ContactMessageSubmittedNotification($contactMessage));

        return redirect()->back()->with('success', 'Thank you! Your message has been received. We will get back to you shortly.');
    }
}
