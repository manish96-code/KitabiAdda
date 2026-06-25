<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Category;
use App\Models\Setting;
use Illuminate\Http\Request;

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

        $books = $query->get();

        // New Arrivals: Recently added books
        $newArrivals = Book::forCustomer()
            ->with(['images', 'category', 'author'])
            ->latest()
            ->take(10)
            ->get();

        // Trending Books: Most sold (high sales) books
        $trendingBooks = Book::forCustomer()
            ->with(['images', 'category', 'author'])
            ->withSum('orderItems', 'quantity')
            ->orderByRaw('COALESCE(order_items_sum_quantity, 0) DESC')
            ->latest()
            ->take(10)
            ->get();

        $categories = Category::select('id', 'name', 'slug')->orderBy('name')->get();

        return inertia('Customer/Home', [
            'books' => $books,
            'newArrivals' => $newArrivals,
            'trendingBooks' => $trendingBooks,
            'categories' => $categories,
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
}
