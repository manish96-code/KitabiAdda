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
        $query = Book::forCustomer()
            ->with(['images', 'category'])
            ->latest();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('author', 'like', "%{$search}%")
                    ->orWhere('isbn_10', 'like', "%{$search}%")
                    ->orWhere('isbn_13', 'like', "%{$search}%")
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

        $categories = Category::select('id', 'name', 'slug')->orderBy('name')->get();

        $combos = \App\Models\Combo::active()
            ->with(['books.images', 'books.category'])
            ->latest()
            ->get();

        return inertia('Customer/Home', [
            'books' => $books,
            'categories' => $categories,
            'combos' => $combos,
            'search' => $search ?? '',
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
}
