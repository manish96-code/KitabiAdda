<?php

namespace App\Http\Controllers;

use App\Models\Book;
use Illuminate\Http\Request;

class HomeController extends Controller
{
    public function home()
    {
        $books = Book::where('status', 'active')
            ->with(['images', 'category'])
            ->latest()
            ->take(8)
            ->get();

        return inertia('Customer/Home', [
            'books' => $books
        ]);
    }
}
