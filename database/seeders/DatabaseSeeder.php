<?php

namespace Database\Seeders;

use App\Models\Payment;
use App\Models\User;
use App\Models\Category;
use App\Models\Seller;
use App\Models\Book;
use App\Models\Author;
use App\Models\BookImage;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Seed default bookstore categories
        $categories = [
            ['name' => 'Fiction & Literature', 'slug' => 'fiction-literature'],
            ['name' => 'Self-Help & Mindset', 'slug' => 'self-help-mindset'],
            ['name' => 'Academic & Science', 'slug' => 'academic-science'],
            ['name' => 'Biography & Memoir', 'slug' => 'biography-memoir'],
            ['name' => 'Business & Finance', 'slug' => 'business-finance'],
            ['name' => 'Children & Kids', 'slug' => 'children-kids'],
            ['name' => 'Aeronautical Engineering', 'slug' => 'aeronautical-engineering']
        ];

        $categoryModels = [];
        foreach ($categories as $cat) {
            $categoryModels[] = Category::updateOrCreate(['slug' => $cat['slug']], $cat);
        }

        // Seed default Admin User
        User::updateOrCreate(
            ['email' => 'admin@kitabiadda.com'],
            [
                'name' => 'Admin',
                'mobile' => '9999999999',
                'password' => Hash::make('123456789'),
                'role' => 'admin',
                'account_status' => 'active',
            ]
        );

        // 1. Seed 10 Customer Users with password 123456789
        for ($i = 1; $i <= 10; $i++) {
            User::updateOrCreate(
                ['email' => "user{$i}@example.com"],
                [
                    'name' => "Customer User {$i}",
                    'mobile' => '987654321' . ($i - 1),
                    'password' => Hash::make('123456789'),
                    'role' => 'customer',
                    'account_status' => 'active',
                ]
            );
        }

        // 2. Seed 10 Sellers with password 123456789
        $sellersList = [];
        for ($i = 1; $i <= 10; $i++) {
            $user = User::updateOrCreate(
                ['email' => "seller{$i}@example.com"],
                [
                    'name' => "Seller Partner {$i}",
                    'mobile' => '987654322' . ($i - 1),
                    'password' => Hash::make('123456789'),
                    'role' => 'seller',
                    'account_status' => 'active',
                ]
            );

            $seller = Seller::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'shop_name' => "BookShop Hub {$i}",
                    'gst_number' => "27AAAAA0000A1Z" . ($i - 1),
                    'gst_photo' => 'sellers/documents/gst_placeholder.jpg',
                    'address' => "{$i}02, Retail Galleria Complex, MG Road",
                    'city' => 'Mumbai',
                    'state' => 'Maharashtra',
                    'pincode' => '400001',
                    'status' => 'approved',
                    'bank_name' => 'State Bank of India',
                    'account_holder_name' => "Seller Partner {$i}",
                    'bank_account' => '1234567890' . ($i - 1),
                    'ifsc_code' => 'SBIN0000001',
                ]
            );

            $sellersList[] = $user;
        }

        // 3. Seed 25 Books
        $bookTitles = [
            // Fiction & Literature
            ['title' => 'The Great Gatsby', 'category' => 'fiction-literature', 'author' => 'F. Scott Fitzgerald'],
            ['title' => 'To Kill a Mockingbird', 'category' => 'fiction-literature', 'author' => 'Harper Lee'],
            ['title' => '1984', 'category' => 'fiction-literature', 'author' => 'George Orwell'],
            ['title' => 'The Catcher in the Rye', 'category' => 'fiction-literature', 'author' => 'J.D. Salinger'],
            ['title' => 'Pride and Prejudice', 'category' => 'fiction-literature', 'author' => 'Jane Austen'],
            
            // Self-Help & Mindset
            ['title' => 'Atomic Habits', 'category' => 'self-help-mindset', 'author' => 'James Clear'],
            ['title' => 'The Power of Now', 'category' => 'self-help-mindset', 'author' => 'Eckhart Tolle'],
            ['title' => 'Thinking, Fast and Slow', 'category' => 'self-help-mindset', 'author' => 'Daniel Kahneman'],
            ['title' => 'The 7 Habits of Highly Effective People', 'category' => 'self-help-mindset', 'author' => 'Stephen R. Covey'],
            ['title' => 'Mindset: The New Psychology of Success', 'category' => 'self-help-mindset', 'author' => 'Carol S. Dweck'],
            
            // Academic & Science
            ['title' => 'A Brief History of Time', 'category' => 'academic-science', 'author' => 'Stephen Hawking'],
            ['title' => 'The Selfish Gene', 'category' => 'academic-science', 'author' => 'Richard Dawkins'],
            ['title' => 'Cosmos', 'category' => 'academic-science', 'author' => 'Carl Sagan'],
            ['title' => 'Sapiens: A Brief History of Humankind', 'category' => 'academic-science', 'author' => 'Yuval Noah Harari'],
            ['title' => 'The Elegant Universe', 'category' => 'academic-science', 'author' => 'Brian Greene'],

            // Biography & Memoir
            ['title' => 'Steve Jobs', 'category' => 'biography-memoir', 'author' => 'Walter Isaacson'],
            ['title' => 'Becoming', 'category' => 'biography-memoir', 'author' => 'Michelle Obama'],
            ['title' => 'The Diary of a Young Girl', 'category' => 'biography-memoir', 'author' => 'Anne Frank'],
            ['title' => 'Long Walk to Freedom', 'category' => 'biography-memoir', 'author' => 'Nelson Mandela'],
            ['title' => 'Elon Musk', 'category' => 'biography-memoir', 'author' => 'Walter Isaacson'],

            // Business & Finance
            ['title' => 'Rich Dad Poor Dad', 'category' => 'business-finance', 'author' => 'Robert T. Kiyosaki'],
            ['title' => 'The Intelligent Investor', 'category' => 'business-finance', 'author' => 'Benjamin Graham'],
            ['title' => 'Zero to One', 'category' => 'business-finance', 'author' => 'Peter Thiel'],
            ['title' => 'The Lean Startup', 'category' => 'business-finance', 'author' => 'Eric Ries'],
            ['title' => 'Good to Great', 'category' => 'business-finance', 'author' => 'Jim Collins'],

            // Aeronautical Engineering
            ['title' => 'Introduction to Flight', 'category' => 'aeronautical-engineering', 'author' => 'John D. Anderson'],
            ['title' => 'Fundamentals of Aerodynamics', 'category' => 'aeronautical-engineering', 'author' => 'John D. Anderson'],
            ['title' => 'Rocket Propulsion Elements', 'category' => 'aeronautical-engineering', 'author' => 'George P. Sutton'],
            ['title' => 'Aircraft Design: A Conceptual Approach', 'category' => 'aeronautical-engineering', 'author' => 'Daniel P. Raymer'],
            ['title' => 'Orbital Mechanics for Engineering Students', 'category' => 'aeronautical-engineering', 'author' => 'Howard D. Curtis']
        ];

        $authorBios = [
            'F. Scott Fitzgerald' => 'Francis Scott Key Fitzgerald was an American novelist, essayist, and short story writer. He is best known for his novel The Great Gatsby.',
            'Harper Lee' => 'Nelle Harper Lee was an American novelist best known for her 1960 novel To Kill a Mockingbird, which won the 1961 Pulitzer Prize.',
            'George Orwell' => 'Eric Arthur Blair, better known by his pen name George Orwell, was an English novelist, essayist, journalist, and critic, best known for 1984.',
            'J.d. Salinger' => 'Jerome David Salinger was an American writer best known for his 1951 novel The Catcher in the Rye.',
            'Jane Austen' => 'Jane Austen was an English novelist known primarily for her six major novels, including Pride and Prejudice.',
            'James Clear' => 'James Clear is an American author and entrepreneur, best known for his book Atomic Habits.',
            'Eckhart Tolle' => 'Eckhart Tolle is a spiritual teacher and best-selling author, best known for The Power of Now.',
            'Daniel Kahneman' => 'Daniel Kahneman was an Israeli-American psychologist and economist notable for his work on the psychology of judgment and decision-making.',
            'Stephen R. Covey' => 'Stephen Richards Covey was an American educator, author, businessman, and keynote speaker, best known for The 7 Habits of Highly Effective People.',
            'Carol S. Dweck' => 'Carol Susan Dweck is an American psychologist known for her work on the mindset psychological trait.',
            'Stephen Hawking' => 'Stephen William Hawking was an English theoretical physicist, cosmologist, and author who was director of research at the Centre for Theoretical Cosmology.',
            'Richard Dawkins' => 'Clinton Richard Dawkins is a British evolutionary biologist, ethologist, and popular science author.',
            'Carl Sagan' => 'Carl Edward Sagan was an American astronomer, planetary scientist, cosmologist, astrophysicist, astrobiologist, author, and science communicator.',
            'Yuval Noah Harari' => 'Yuval Noah Harari is an Israeli public intellectual, historian, and a professor in the Department of History at the Hebrew University of Jerusalem.',
            'Brian Greene' => 'Brian Randolph Greene is an American theoretical physicist, mathematician, and string theorist.',
            'Walter Isaacson' => 'Walter Isaacson is an American author, journalist, and professor, best known for his biographies of Steve Jobs, Albert Einstein, and Elon Musk.',
            'Michelle Obama' => 'Michelle LaVaughn Robinson Obama is an American attorney and author who served as the first lady of the United States from 2009 to 2017.',
            'Anne Frank' => 'Annelies Marie Anne Frank was a German-Dutch diarist of Jewish heritage, best known for The Diary of a Young Girl.',
            'Nelson Mandela' => 'Nelson Rolihlahla Mandela was a South African anti-apartheid activist and politician who served as the first president of South Africa.',
            'Robert T. Kiyosaki' => 'Robert Toru Kiyosaki is an American businessman and author, best known for his Rich Dad Poor Dad book series.',
            'Benjamin Graham' => 'Benjamin Graham was a British-born American economist, professor and investor, widely known as the father of value investing.',
            'Peter Thiel' => 'Peter Andreas Thiel is an American billionaire entrepreneur, venture capitalist, and writer, co-founder of PayPal and Palantir.',
            'Eric Ries' => 'Eric Ries is an American entrepreneur, blogger, and author of The Lean Startup.',
            'Jim Collins' => 'James C. Collins is an American researcher, author, speaker and consultant focused on business management and company growth.',
            'John D. Anderson' => 'John David Anderson Jr. is Curator of Aerodynamics at the Smithsonian Institution and Professor Emeritus in Aerospace Engineering.',
            'George P. Sutton' => 'George Paul Sutton was an American engineer and author, best known for his textbook Rocket Propulsion Elements.',
            'Daniel P. Raymer' => 'Daniel P Raymer is an aircraft design engineer and author, best known for his textbook Aircraft Design: A Conceptual Approach.',
            'Howard D. Curtis' => 'Howard D. Curtis is a Professor of Aerospace Engineering at Embry-Riddle Aeronautical University and author of Orbital Mechanics.'
        ];

        $authorPhotos = [
            'F. Scott Fitzgerald' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
            'Harper Lee' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
            'George Orwell' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
            'J.d. Salinger' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
            'Jane Austen' => 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=150&h=150&q=80',
            'James Clear' => 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&h=150&q=80',
            'Eckhart Tolle' => 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80',
            'Daniel Kahneman' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
            'Stephen R. Covey' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
            'Carol S. Dweck' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
            'Stephen Hawking' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
            'Richard Dawkins' => 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80',
            'Carl Sagan' => 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&h=150&q=80',
            'Yuval Noah Harari' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
            'Brian Greene' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
            'Walter Isaacson' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
            'Michelle Obama' => 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=150&h=150&q=80',
            'Anne Frank' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
            'Nelson Mandela' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
            'Robert T. Kiyosaki' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
            'Benjamin Graham' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
            'Peter Thiel' => 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80',
            'Eric Ries' => 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&h=150&q=80',
            'Jim Collins' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
            'John D. Anderson' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
            'George P. Sutton' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
            'Daniel P. Raymer' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
            'Howard D. Curtis' => 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80'
        ];

        foreach ($bookTitles as $index => $bookData) {
            $catSlug = $bookData['category'];
            $category = Category::where('slug', $catSlug)->first() ?? $categoryModels[0];
            $randomSeller = $sellersList[array_rand($sellersList)];

            $mrp = rand(299, 999);
            $discountPercent = rand(10, 50);
            $sellingPrice = round($mrp * (1 - ($discountPercent / 100)));

            $authorName = ucwords(strtolower(trim($bookData['author'])));
            $author = Author::firstOrCreate(
                ['name' => $authorName],
                [
                    'slug' => Str::slug($authorName),
                    'about' => $authorBios[$authorName] ?? "A highly acclaimed writer and literary creator.",
                    'photo' => $authorPhotos[$authorName] ?? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
                ]
            );

            $book = Book::updateOrCreate(
                ['slug' => Str::slug($bookData['title'])],
                [
                    'seller_id' => $randomSeller->id,
                    'category_id' => $category->id,
                    'title' => $bookData['title'],
                    'author_id' => $author->id,
                    'publisher' => 'KitabiAdda Publications',
                    'edition' => rand(1, 10) . 'th',
                    'language' => 'English',
                    'condition' => array_rand(array_flip(['new', 'old'])),
                    'publication_year' => rand(2000, 2026),
                    'description' => "This is a premium seeded copy of the classic book '{$bookData['title']}' by {$bookData['author']}. Incredibly well-preserved and curated for the passionate book lovers at KitabiAdda.",
                    'status' => 'active',
                ]
            );

            // Create Paperback variant
            $book->variants()->create([
                'format' => 'paperback',
                'mrp' => $mrp,
                'selling_price' => $sellingPrice,
                'stock' => rand(5, 50),
                'isbn_10' => rand(1000000000, 9999999999),
                'isbn_13' => '978' . rand(1000000000, 9999999999),
                'pages' => rand(150, 600),
                'weight' => rand(200, 800),
                'length' => 19.8,
                'breadth' => 12.9,
                'height' => 2.5,
                'status' => 'active',
            ]);

            // Add additional variants randomly for some books
            if ($index % 4 === 0) {
                // Hardcover variant
                $book->variants()->create([
                    'format' => 'hardcover',
                    'mrp' => $mrp + 200,
                    'selling_price' => $sellingPrice + 150,
                    'stock' => rand(2, 15),
                    'isbn_10' => rand(1000000000, 9999999999),
                    'isbn_13' => '978' . rand(1000000000, 9999999999),
                    'pages' => rand(150, 600),
                    'weight' => rand(400, 1200),
                    'length' => 21.0,
                    'breadth' => 14.0,
                    'height' => 3.2,
                    'status' => 'active',
                ]);
            }

            if ($index % 4 === 1 || $index % 4 === 2) {
                // E-Book variant
                $book->variants()->create([
                    'format' => 'ebook',
                    'mrp' => round($sellingPrice * 0.5),
                    'selling_price' => round($sellingPrice * 0.4),
                    'stock' => null, // Infinite
                    'isbn_10' => rand(1000000000, 9999999999),
                    'isbn_13' => '978' . rand(1000000000, 9999999999),
                    'pages' => rand(150, 600),
                    'weight' => null,
                    'length' => null,
                    'breadth' => null,
                    'height' => null,
                    'file_path' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                    'file_id' => 'dummy_pdf_id',
                    'status' => 'active',
                ]);
            }

            // Map category slug to beautiful high-quality Unsplash book cover images
            $coverImages = [
                'fiction-literature' => 'https://images.unsplash.com/photo-1474932430478-367dbb6832c1?auto=format&fit=crop&w=400&q=80',
                'self-help-mindset' => 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=400&q=80',
                'academic-science' => 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=400&q=80',
                'biography-memoir' => 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
                'business-finance' => 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=400&q=80',
                'aeronautical-engineering' => 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&w=400&q=80',
                'children-kids' => 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=400&q=80',
            ];

            $coverUrl = $coverImages[$catSlug] ?? 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=400&q=80';

            // Seed a sample cover image for the book
            BookImage::updateOrCreate(
                ['book_id' => $book->id, 'is_cover' => true],
                [
                    'image_path' => $coverUrl,
                    'imagekit_id' => null,
                ]
            );
        }

        // 4. Seed 50 realistic Orders
        $customers = User::where('role', 'customer')->get();
        $allBooks = Book::with(['author', 'variants'])->get();

        for ($o = 1; $o <= 50; $o++) {
            $customer = $customers->random();
            $numItems = rand(1, 3);
            $selectedBooks = $allBooks->random($numItems);

            $subtotal = 0;
            $itemsData = [];

            foreach ($selectedBooks as $book) {
                $variant = $book->variants->isNotEmpty() ? $book->variants->random() : null;
                if (!$variant) {
                    continue;
                }

                $qty = rand(1, 2);
                $itemTotal = $variant->selling_price * $qty;
                $subtotal += $itemTotal;

                $commissionPercent = 30;
                $commissionAmount = round($itemTotal * ($commissionPercent / 100));
                $sellerEarning = $itemTotal - $commissionAmount;

                $itemsData[] = [
                    'book_id' => $book->id,
                    'book_variant_id' => $variant->id,
                    'title' => $book->title,
                    'author' => $book->author->name ?? 'Unknown Author',
                    'mrp' => $variant->mrp,
                    'selling_price' => $variant->selling_price,
                    'quantity' => $qty,
                    'total_price' => $itemTotal,
                    'admin_commission_percent' => $commissionPercent,
                    'admin_commission_amount' => $commissionAmount,
                    'seller_earning' => $sellerEarning,
                    'book_details' => [
                        'condition' => $book->condition,
                        'language' => $book->language,
                        'format' => $variant->format,
                    ]
                ];
            }

            $shipping = $subtotal > 499 ? 0 : 49;
            $total = $subtotal + $shipping;

            $status = array_rand(array_flip(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned']));

            $order = \App\Models\Order::create([
                'order_number' => \App\Models\Order::generateOrderNumber(),
                'user_id' => $customer->id,
                'shipping_address' => [
                    'name' => $customer->name,
                    'phone' => $customer->mobile,
                    'address' => rand(1, 999) . ', Park Avenue Colony, Sector ' . rand(1, 15),
                    'city' => 'Mumbai',
                    'state' => 'Maharashtra',
                    'pincode' => '400001',
                ],
                'subtotal' => $subtotal,
                'tax_amount' => 0,
                'discount' => 0,
                'coupon_discount' => 0,
                'coupon_code' => null,
                'shipping' => $shipping,
                'total' => $total,
                'status' => $status,
                'created_at' => now()->subDays(50 - $o)->subHours(rand(1, 23)),
            ]);

            foreach ($itemsData as $item) {
                $order->items()->create($item);
            }

            // Seed Payment
            $method = array_rand(array_flip(['cod', 'online']));
            $payStatus = 'pending';
            if ($status === 'delivered' || $status === 'shipped' || $status === 'processing') {
                $payStatus = 'success';
            } elseif ($status === 'cancelled') {
                $payStatus = 'failed';
            }

            Payment::create([
                'order_id' => $order->id,
                'user_id' => $customer->id,
                'payment_method' => $method,
                'transaction_id' => $method === 'online' ? 'pay_' . Str::random(10) : null,
                'amount' => $total,
                'payment_status' => $payStatus,
                'created_at' => $order->created_at,
            ]);
        }

        // 5. Seed 5 Riders with password 123456789 and varied statuses
        $riderStatuses = ['pending', 'approved', 'approved', 'rejected', 'approved'];
        $userStatuses = ['active', 'active', 'suspended', 'active', 'active'];
        $vehicles = ['bike', 'scooter', 'cycle', 'bike', 'scooter'];
        
        for ($r = 1; $r <= 5; $r++) {
            $user = User::updateOrCreate(
                ['email' => "rider{$r}@example.com"],
                [
                    'name' => "Rider Partner {$r}",
                    'mobile' => '987654333' . ($r - 1),
                    'password' => Hash::make('123456789'),
                    'role' => 'rider',
                    'account_status' => $userStatuses[$r - 1],
                ]
            );

            \App\Models\Rider::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'vehicle_type' => $vehicles[$r - 1],
                    'vehicle_number' => "MH12AB" . rand(1000, 9999),
                    'driving_license_no' => "MH12DL" . rand(100000, 999999),
                    'aadhaar_no' => "12345678901" . ($r - 1),
                    'dl_photo_front' => 'riders/documents/dl_front_placeholder.jpg',
                    'dl_photo_back' => 'riders/documents/dl_back_placeholder.jpg',
                    'aadhaar_photo_front' => 'riders/documents/aadhaar_front_placeholder.jpg',
                    'aadhaar_photo_back' => 'riders/documents/aadhaar_back_placeholder.jpg',
                    'address' => "{$r}05, Delivery Hub Street, Bandra West",
                    'city' => 'Mumbai',
                    'state' => 'Maharashtra',
                    'pincode' => '400050',
                    'status' => $riderStatuses[$r - 1],
                ]
            );
        }

        // Assign random approved riders to some existing orders
        $approvedRiders = \App\Models\Rider::where('status', 'approved')->get();
        if ($approvedRiders->isNotEmpty()) {
            $ordersToAssign = \App\Models\Order::inRandomOrder()->take(20)->get();
            foreach ($ordersToAssign as $ord) {
                $randomRider = $approvedRiders->random();
                
                // Map order status to matching rider status
                $riderStatus = 'pending';
                if ($ord->status === 'delivered') {
                    $riderStatus = 'delivered';
                } elseif ($ord->status === 'shipped') {
                    $riderStatus = 'on_the_way';
                } elseif ($ord->status === 'processing') {
                    $riderStatus = 'accepted';
                }
                
                $ord->update([
                    'rider_id' => $randomRider->id,
                    'rider_status' => $riderStatus,
                    'delivery_otp' => '123456',
                    'delivery_otp_expires_at' => now()->addHours(2),
                    'delivered_at' => $ord->status === 'delivered' ? $ord->created_at->addHours(rand(1, 4)) : null,
                ]);
            }
        }
    }
}
