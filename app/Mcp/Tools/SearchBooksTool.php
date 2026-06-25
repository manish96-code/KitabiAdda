<?php

declare(strict_types=1);

namespace App\Mcp\Tools;

use App\Models\Book;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Tool;

class SearchBooksTool extends Tool
{
    protected string $name = 'search_books';

    protected string $description = 'Search books by title, author, category, description, publisher or ISBN';

    /**
     * Get the tool's input schema.
     *
     * @param  \Illuminate\Contracts\JsonSchema\JsonSchema  $schema
     * @return array<string, \Illuminate\JsonSchema\Types\Type>
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'query' => $schema->string()->description('The search query (e.g. book title, author name, keyword, or ISBN)')->required(),
            'category' => $schema->string()->description('Filter books by category slug or name')->nullable(),
            'limit' => $schema->integer()->description('Number of results to return (default: 10, max: 50)')->nullable(),
        ];
    }

    /**
     * Handle the tool request.
     *
     * @param  \Laravel\Mcp\Request  $request
     * @return \Laravel\Mcp\Response
     */
    public function handle(Request $request): Response
    {
        $request->validate([
            'query' => 'required|string|min:2',
            'category' => 'nullable|string',
            'limit' => 'nullable|integer|min:1|max:50',
        ]);

        $queryStr = $request->get('query');
        $categoryStr = $request->get('category');
        $limit = (int) $request->get('limit', 10);

        $bookQuery = Book::query()->with('category');

        $bookQuery->where(function ($q) use ($queryStr): void {
            $q->where('title', 'like', "%{$queryStr}%")
                ->orWhereHas('author', function ($aq) use ($queryStr): void {
                    $aq->where('name', 'like', "%{$queryStr}%");
                })
                ->orWhere('description', 'like', "%{$queryStr}%")
                ->orWhere('publisher', 'like', "%{$queryStr}%")
                ->orWhereHas('variants', function ($vq) use ($queryStr): void {
                    $vq->where('isbn_10', 'like', "%{$queryStr}%")
                        ->orWhere('isbn_13', 'like', "%{$queryStr}%");
                });
        });

        if ($categoryStr) {
            $bookQuery->whereHas('category', function ($q) use ($categoryStr): void {
                $q->where('slug', $categoryStr)
                    ->orWhere('name', 'like', "%{$categoryStr}%");
            });
        }

        $books = $bookQuery->limit($limit)->get()->map(function ($book): array {
            return [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author,
                'category' => $book->category?->name,
                'mrp' => (float) $book->mrp,
                'selling_price' => (float) $book->selling_price,
                'stock' => (int) $book->stock,
                'publisher' => $book->publisher,
                'language' => $book->language,
                'status' => $book->status,
                'description' => $book->description,
            ];
        });

        return Response::json($books);
    }
}
