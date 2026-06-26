<?php

namespace Database\Seeders;

use App\Models\Payment;
use App\Models\User;
use App\Models\Category;
use App\Models\Seller;
use App\Models\Book;
use App\Models\Author;
use App\Models\BookImage;
use App\Models\BookVariant;
use App\Models\Order;
use App\Models\Rider;
use App\Models\RiderAssignment;
use App\Models\OrderStatusLog;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Increase memory limit for large seeding operations
        ini_set('memory_limit', '512M');

        // Truncate tables first to start fresh and avoid constraints
        Schema::disableForeignKeyConstraints();
        User::truncate();
        Seller::truncate();
        Rider::truncate();
        Author::truncate();
        Book::truncate();
        BookVariant::truncate();
        BookImage::truncate();
        Order::truncate();
        \App\Models\OrderItem::truncate();
        Payment::truncate();
        RiderAssignment::truncate();
        OrderStatusLog::truncate();
        Schema::enableForeignKeyConstraints();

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

        // Pre-compute password hash to save substantial execution time
        $passwordHash = Hash::make('123456789');

        // Seed default Admin User
        User::create([
            'name' => 'Admin',
            'email' => 'admin@kitabiadda.com',
            'mobile' => '9999999999',
            'password' => $passwordHash,
            'role' => 'admin',
            'account_status' => 'active',
        ]);

        // 1. Seed 500 Customer Users
        $this->command->info('Seeding 500 customers...');
        $customersData = [];
        for ($i = 1; $i <= 500; $i++) {
            $customersData[] = [
                'name' => "Customer User {$i}",
                'email' => "user{$i}@example.com",
                'mobile' => '9876543' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'password' => $passwordHash,
                'role' => 'customer',
                'account_status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        foreach (array_chunk($customersData, 100) as $chunk) {
            DB::table('users')->insert($chunk);
        }

        // 2. Seed 200 Sellers
        $this->command->info('Seeding 200 sellers...');
        $sellersData = [];
        for ($i = 1; $i <= 200; $i++) {
            $sellersData[] = [
                'name' => "Seller Partner {$i}",
                'email' => "seller{$i}@example.com",
                'mobile' => '9876544' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'password' => $passwordHash,
                'role' => 'seller',
                'account_status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        foreach (array_chunk($sellersData, 100) as $chunk) {
            DB::table('users')->insert($chunk);
        }

        $sellerUserIds = User::where('role', 'seller')->pluck('id')->toArray();
        $sellersProfiles = [];
        foreach ($sellerUserIds as $index => $userId) {
            $i = $index + 1;
            $sellersProfiles[] = [
                'user_id' => $userId,
                'shop_name' => "BookShop Hub {$i}",
                'gst_number' => "27AAAAA" . str_pad($i, 5, '0', STR_PAD_LEFT) . "Z" . ($i % 10),
                'gst_photo' => 'sellers/documents/gst_placeholder.jpg',
                'address' => "{$i}02, Retail Galleria Complex, MG Road",
                'city' => 'Mumbai',
                'state' => 'Maharashtra',
                'pincode' => '400001',
                'status' => 'approved',
                'bank_name' => 'State Bank of India',
                'account_holder_name' => "Seller Partner {$i}",
                'bank_account' => '1234567890' . str_pad($i, 2, '0', STR_PAD_LEFT),
                'ifsc_code' => 'SBIN0000001',
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        foreach (array_chunk($sellersProfiles, 100) as $chunk) {
            DB::table('sellers')->insert($chunk);
        }

        // 3. Seed 100 Riders
        $this->command->info('Seeding 100 riders...');
        $ridersData = [];
        $riderStatuses = ['pending', 'approved', 'approved', 'rejected', 'approved'];
        $userStatuses = ['active', 'active', 'suspended', 'active', 'active'];
        $vehicles = ['bike', 'scooter', 'cycle', 'bike', 'scooter'];

        for ($r = 1; $r <= 100; $r++) {
            $ridersData[] = [
                'name' => "Rider Partner {$r}",
                'email' => "rider{$r}@example.com",
                'mobile' => '9876545' . str_pad($r, 3, '0', STR_PAD_LEFT),
                'password' => $passwordHash,
                'role' => 'rider',
                'account_status' => $userStatuses[($r - 1) % 5],
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        foreach (array_chunk($ridersData, 100) as $chunk) {
            DB::table('users')->insert($chunk);
        }

        $riderUserIds = User::where('role', 'rider')->pluck('id')->toArray();
        $ridersProfiles = [];
        foreach ($riderUserIds as $index => $userId) {
            $r = $index + 1;
            $ridersProfiles[] = [
                'user_id' => $userId,
                'vehicle_type' => $vehicles[($r - 1) % 5],
                'vehicle_number' => "MH12AB" . rand(1000, 9999),
                'driving_license_no' => "MH12DL" . rand(100000, 999999),
                'aadhaar_no' => "12345678" . str_pad($r, 4, '0', STR_PAD_LEFT),
                'dl_photo_front' => 'riders/documents/dl_front_placeholder.jpg',
                'dl_photo_back' => 'riders/documents/dl_back_placeholder.jpg',
                'aadhaar_photo_front' => 'riders/documents/aadhaar_front_placeholder.jpg',
                'aadhaar_photo_back' => 'riders/documents/aadhaar_back_placeholder.jpg',
                'address' => "{$r}05, Delivery Hub Street, Bandra West",
                'city' => 'Mumbai',
                'state' => 'Maharashtra',
                'pincode' => '400050',
                'status' => $riderStatuses[($r - 1) % 5],
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        foreach (array_chunk($ridersProfiles, 100) as $chunk) {
            DB::table('riders')->insert($chunk);
        }

        // 4. Seed 4,000 Authors
        $this->command->info('Seeding 4000 authors...');
        $faker = \Faker\Factory::create();
        $authorsData = [];
        $usedNames = [];
        for ($a = 1; $a <= 4000; $a++) {
            $name = $faker->name;
            if (isset($usedNames[$name])) {
                $name .= ' ' . $a;
            }
            $usedNames[$name] = true;

            $authorsData[] = [
                'name' => $name,
                'slug' => Str::slug($name) . '-' . $a,
                'about' => "Seeded author bio for {$name}. A highly acclaimed writer and literary creator.",
                'photo' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        foreach (array_chunk($authorsData, 500) as $chunk) {
            DB::table('authors')->insert($chunk);
        }
        $authorIds = Author::pluck('id')->toArray();

        // 5. Seed 10,000 Books
        $this->command->info('Seeding 10000 books...');
        $categoriesList = Category::all();
        $categoryIds = $categoriesList->pluck('id')->toArray();
        $categorySlugs = $categoriesList->pluck('slug', 'id')->toArray();

        $coverImages = [
            'fiction-literature' => 'https://images.unsplash.com/photo-1474932430478-367dbb6832c1?auto=format&fit=crop&w=400&q=80',
            'self-help-mindset' => 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=400&q=80',
            'academic-science' => 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=400&q=80',
            'biography-memoir' => 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
            'business-finance' => 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=400&q=80',
            'aeronautical-engineering' => 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&w=400&q=80',
            'children-kids' => 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=400&q=80',
        ];

        $booksData = [];
        for ($b = 1; $b <= 10000; $b++) {
            $categoryId = $categoryIds[array_rand($categoryIds)];
            $sellerId = $sellerUserIds[array_rand($sellerUserIds)];
            $authorId = $authorIds[array_rand($authorIds)];
            
            $title = $faker->catchPhrase . " Vol. {$b}";
            
            $booksData[] = [
                'id' => $b,
                'seller_id' => $sellerId,
                'category_id' => $categoryId,
                'title' => $title,
                'slug' => Str::slug($title) . '-' . $b,
                'author_id' => $authorId,
                'publisher' => 'KitabiAdda Publications',
                'edition' => rand(1, 10) . 'th',
                'language' => 'English',
                'condition' => array_rand(array_flip(['new', 'old'])),
                'publication_year' => rand(2000, 2026),
                'description' => "This is a premium seeded copy of the classic book '{$title}'. Incredibly well-preserved and curated for the passionate book lovers at KitabiAdda.",
                'status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        foreach (array_chunk($booksData, 500) as $chunk) {
            DB::table('books')->insert($chunk);
        }

        // Cover images
        $this->command->info('Seeding 10000 book images...');
        $bookImagesData = [];
        foreach ($booksData as $bData) {
            $catSlug = $categorySlugs[$bData['category_id']] ?? 'fiction-literature';
            $coverUrl = $coverImages[$catSlug] ?? 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=400&q=80';
            
            $bookImagesData[] = [
                'book_id' => $bData['id'],
                'is_cover' => true,
                'image_path' => $coverUrl,
                'imagekit_id' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        foreach (array_chunk($bookImagesData, 500) as $chunk) {
            DB::table('book_images')->insert($chunk);
        }

        // 6. Seed exactly 25,000 Book Variants (Paperback, Ebook for all; Hardcover for first 5,000)
        $this->command->info('Seeding 25000 book variants...');
        $variantsData = [];
        $variantIdCounter = 1;

        for ($b = 1; $b <= 10000; $b++) {
            $mrp = rand(299, 999);
            $discountPercent = rand(10, 50);
            $sellingPrice = round($mrp * (1 - ($discountPercent / 100)));
            
            // 1. Paperback variant
            $variantsData[] = [
                'id' => $variantIdCounter++,
                'book_id' => $b,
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
                'file_path' => null,
                'file_id' => null,
                'status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ];
            
            // 2. Ebook variant
            $variantsData[] = [
                'id' => $variantIdCounter++,
                'book_id' => $b,
                'format' => 'ebook',
                'mrp' => round($sellingPrice * 0.5),
                'selling_price' => round($sellingPrice * 0.4),
                'stock' => null,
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
                'created_at' => now(),
                'updated_at' => now(),
            ];
            
            // 3. Hardcover variant (for first 5000 books)
            if ($b <= 5000) {
                $variantsData[] = [
                    'id' => $variantIdCounter++,
                    'book_id' => $b,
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
                    'file_path' => null,
                    'file_id' => null,
                    'status' => 'active',
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }
        foreach (array_chunk($variantsData, 500) as $chunk) {
            DB::table('book_variants')->insert($chunk);
        }

        // 7. Seed 2,000 Orders
        $this->command->info('Seeding 2000 orders...');
        $customerUserIds = User::where('role', 'customer')->pluck('id')->toArray();
        
        // Grab a sample of 200 random books with their variants and authors once to avoid query loops
        $sampleBooks = Book::with(['variants', 'author'])->inRandomOrder()->take(200)->get();

        $ordersData = [];
        $orderItemsData = [];
        $paymentsData = [];

        $orderStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];
        $paymentMethods = ['cod', 'online'];

        $orderIdCounter = 1;
        $orderItemIdCounter = 1;

        for ($o = 1; $o <= 2000; $o++) {
            $customerUserId = $customerUserIds[array_rand($customerUserIds)];
            // Map consistent customer information
            $custIndex = array_search($customerUserId, $customerUserIds);
            $customerName = "Customer User " . ($custIndex + 1);
            $customerMobile = '9876543' . str_pad(($custIndex + 1), 3, '0', STR_PAD_LEFT);
            
            $numItems = rand(1, 3);
            $selectedBooks = $sampleBooks->random($numItems);
            
            $subtotal = 0;
            $itemsTemp = [];
            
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
                
                $itemsTemp[] = [
                    'id' => $orderItemIdCounter++,
                    'order_id' => $orderIdCounter,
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
                    'book_details' => json_encode([
                        'condition' => $book->condition,
                        'language' => $book->language,
                        'format' => $variant->format,
                    ]),
                    'created_at' => now()->subDays(2000 - $o)->subHours(rand(1, 23)),
                    'updated_at' => now()->subDays(2000 - $o)->subHours(rand(1, 23)),
                ];
            }
            
            $shipping = $subtotal > 499 ? 0 : 49;
            $total = $subtotal + $shipping;
            $status = $orderStatuses[array_rand($orderStatuses)];
            
            $ordersData[] = [
                'id' => $orderIdCounter,
                'order_number' => 'OR' . date('ymd') . str_pad($o, 4, '0', STR_PAD_LEFT) . strtoupper(Str::random(3)),
                'user_id' => $customerUserId,
                'shipping_address' => json_encode([
                    'name' => $customerName,
                    'phone' => $customerMobile,
                    'address' => rand(1, 999) . ', Park Avenue Colony, Sector ' . rand(1, 15),
                    'city' => 'Mumbai',
                    'state' => 'Maharashtra',
                    'pincode' => '400001',
                ]),
                'subtotal' => $subtotal,
                'tax_amount' => 0,
                'discount' => 0,
                'coupon_discount' => 0,
                'coupon_code' => null,
                'shipping' => $shipping,
                'total' => $total,
                'status' => $status,
                'created_at' => now()->subDays(2000 - $o)->subHours(rand(1, 23)),
                'updated_at' => now()->subDays(2000 - $o)->subHours(rand(1, 23)),
            ];
            
            foreach ($itemsTemp as $item) {
                $orderItemsData[] = $item;
            }
            
            $method = $paymentMethods[array_rand($paymentMethods)];
            $payStatus = 'pending';
            if ($status === 'delivered' || $status === 'shipped' || $status === 'processing') {
                $payStatus = 'success';
            } elseif ($status === 'cancelled') {
                $payStatus = 'failed';
            }
            
            $paymentsData[] = [
                'order_id' => $orderIdCounter,
                'user_id' => $customerUserId,
                'payment_method' => $method,
                'transaction_id' => $method === 'online' ? 'pay_' . Str::random(10) : null,
                'amount' => $total,
                'payment_status' => $payStatus,
                'created_at' => $ordersData[count($ordersData) - 1]['created_at'],
                'updated_at' => $ordersData[count($ordersData) - 1]['created_at'],
            ];
            
            $orderIdCounter++;
        }

        foreach (array_chunk($ordersData, 100) as $chunk) {
            DB::table('orders')->insert($chunk);
        }
        foreach (array_chunk($orderItemsData, 200) as $chunk) {
            DB::table('order_items')->insert($chunk);
        }
        foreach (array_chunk($paymentsData, 100) as $chunk) {
            DB::table('payments')->insert($chunk);
        }

        // 8. Assign riders to random orders
        $this->command->info('Assigning riders to orders...');
        $approvedRiders = Rider::where('status', 'approved')->get();
        if ($approvedRiders->isNotEmpty()) {
            $ordersToAssign = Order::inRandomOrder()->take(500)->get();
            foreach ($ordersToAssign as $ord) {
                $randomRider = $approvedRiders->random();
                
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
