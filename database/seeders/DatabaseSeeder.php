<?php

namespace Database\Seeders;

use App\Models\BookReview;
use App\Models\RiderReview;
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
        BookReview::truncate();
        RiderReview::truncate();
        \App\Models\ReturnRequest::truncate();
        \App\Models\ReturnRequestItem::truncate();
        \App\Models\ReturnPickup::truncate();
        \App\Models\ReturnImage::truncate();
        \App\Models\Refund::truncate();
        \App\Models\RefundTransaction::truncate();
        \App\Models\ReturnStatusHistory::truncate();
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

        // 5. Seed 100,000 Books
        $this->command->info('Seeding 100000 books...');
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

        $booksBatch = [];
        $imagesBatch = [];
        $variantsBatch = [];
        $batchSize = 2000;

        for ($b = 1; $b <= 100000; $b++) {
            $categoryId = $categoryIds[array_rand($categoryIds)];
            $sellerId = $sellerUserIds[array_rand($sellerUserIds)];
            $authorId = $authorIds[array_rand($authorIds)];
            
            $title = $faker->catchPhrase . " Vol. {$b}";
            
            $booksBatch[] = [
                'id' => $b,
                'seller_id' => $sellerId,
                'category_id' => $categoryId,
                'title' => $title,
                'slug' => Str::slug($title) . '-' . $b,
                'author_id' => $authorId,
                'publisher' => 'KitabiAdda Publications',
                'edition' => rand(1, 10) . 'th',
                'language' => 'English',
                'condition' => rand(0, 1) ? 'new' : 'old',
                'publication_year' => rand(2000, 2026),
                'description' => "This is a premium seeded copy of the classic book '{$title}'. Incredibly well-preserved and curated for the passionate book lovers at KitabiAdda.",
                'status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ];

            $catSlug = $categorySlugs[$categoryId] ?? 'fiction-literature';
            $coverUrl = $coverImages[$catSlug] ?? 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=400&q=80';
            
            $imagesBatch[] = [
                'book_id' => $b,
                'is_cover' => true,
                'image_path' => $coverUrl,
                'imagekit_id' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ];

            $mrp = rand(299, 999);
            $discountPercent = rand(10, 50);
            $sellingPrice = round($mrp * (1 - ($discountPercent / 100)));

            // 1. Paperback variant
            $variantsBatch[] = [
                'book_id' => $b,
                'format' => 'paperback',
                'mrp' => $mrp,
                'selling_price' => $sellingPrice,
                'stock' => rand(5, 50),
                'isbn_10' => str_pad(rand(100000000, 999999999), 10, '0', STR_PAD_LEFT),
                'isbn_13' => '978' . str_pad(rand(1000000000, 9999999999), 10, '0', STR_PAD_LEFT),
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
            $variantsBatch[] = [
                'book_id' => $b,
                'format' => 'ebook',
                'mrp' => round($sellingPrice * 0.5),
                'selling_price' => round($sellingPrice * 0.4),
                'stock' => null,
                'isbn_10' => str_pad(rand(100000000, 999999999), 10, '0', STR_PAD_LEFT),
                'isbn_13' => '978' . str_pad(rand(1000000000, 9999999999), 10, '0', STR_PAD_LEFT),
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

            // 3. Hardcover variant (first 50,000 books)
            if ($b <= 50000) {
                $variantsBatch[] = [
                    'book_id' => $b,
                    'format' => 'hardcover',
                    'mrp' => $mrp + 200,
                    'selling_price' => $sellingPrice + 150,
                    'stock' => rand(2, 15),
                    'isbn_10' => str_pad(rand(100000000, 999999999), 10, '0', STR_PAD_LEFT),
                    'isbn_13' => '978' . str_pad(rand(1000000000, 9999999999), 10, '0', STR_PAD_LEFT),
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

            if (count($booksBatch) >= $batchSize) {
                DB::table('books')->insert($booksBatch);
                
                foreach (array_chunk($imagesBatch, 1000) as $chunk) {
                    DB::table('book_images')->insert($chunk);
                }
                
                foreach (array_chunk($variantsBatch, 1000) as $chunk) {
                    DB::table('book_variants')->insert($chunk);
                }

                $booksBatch = [];
                $imagesBatch = [];
                $variantsBatch = [];
            }
        }

        if (count($booksBatch) > 0) {
            DB::table('books')->insert($booksBatch);
            
            foreach (array_chunk($imagesBatch, 1000) as $chunk) {
                DB::table('book_images')->insert($chunk);
            }
            
            foreach (array_chunk($variantsBatch, 1000) as $chunk) {
                DB::table('book_variants')->insert($chunk);
            }
        }

        // 7. Seed 20,000 Orders
        $this->command->info('Seeding 20000 orders...');
        $customerUserIds = User::where('role', 'customer')->pluck('id')->toArray();
        $approvedRiders = Rider::where('status', 'approved')->get();
        
        // Grab a sample of 500 random books with their variants and authors once to avoid query loops
        $sampleBooks = Book::with(['variants', 'author'])->inRandomOrder()->take(500)->get();

        $ordersBatch = [];
        $orderItemsBatch = [];
        $paymentsBatch = [];
        $reviewsBatch = [];
        $riderReviewsBatch = [];
        $seededPairs = [];

        $orderStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];
        $paymentMethods = ['cod', 'online'];
        $comments = [
            'Excellent book! Highly recommended.',
            'Loved the story and the characters.',
            'Really helpful content. Learnt a lot.',
            'The print quality is amazing.',
            'Great read, could not put it down.',
            'Nice packaging and quick delivery.',
            'A must-have for book lovers!',
            'Average read, but nice effort.',
            'Fascinating and very well written.',
            'One of the best books I have ever read.'
        ];

        $orderIdCounter = 1;
        $orderItemIdCounter = 1;
        $batchSize = 1000;

        for ($o = 1; $o <= 20000; $o++) {
            $customerUserId = $customerUserIds[array_rand($customerUserIds)];
            $custIndex = array_search($customerUserId, $customerUserIds);
            $customerName = "Customer User " . ($custIndex + 1);
            $customerMobile = '9876543' . str_pad(($custIndex + 1), 3, '0', STR_PAD_LEFT);
            
            $numItems = rand(1, 3);
            $selectedBooks = $sampleBooks->random($numItems);
            
            $subtotal = 0;
            $itemsTemp = [];
            $orderCreatedAt = now()->subMinutes((20000 - $o) * 15)->subSeconds(rand(1, 59));
            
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
                    'created_at' => $orderCreatedAt,
                    'updated_at' => $orderCreatedAt,
                ];
            }
            
            $shipping = $subtotal > 499 ? 0 : 49;
            $total = $subtotal + $shipping;
            $status = $orderStatuses[array_rand($orderStatuses)];

            // Integrated Rider Assignment
            $riderId = null;
            $riderStatus = null;
            $deliveredAt = null;
            if ($approvedRiders->isNotEmpty() && in_array($status, ['processing', 'shipped', 'delivered'])) {
                $randomRider = $approvedRiders->random();
                $riderId = $randomRider->id;
                
                if ($status === 'delivered') {
                    $riderStatus = 'delivered';
                    $deliveredAt = $orderCreatedAt->addHours(rand(1, 4));
                } elseif ($status === 'shipped') {
                    $riderStatus = 'on_the_way';
                } else {
                    $riderStatus = 'accepted';
                }
            }
            
            $ordersBatch[] = [
                'id' => $orderIdCounter,
                'order_number' => 'OR' . date('ymd') . str_pad($o, 5, '0', STR_PAD_LEFT) . strtoupper(Str::random(3)),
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
                'rider_id' => $riderId,
                'rider_status' => $riderStatus,
                'delivery_otp' => $riderId ? '123456' : null,
                'delivery_otp_expires_at' => $riderId ? $orderCreatedAt->addHours(2) : null,
                'delivered_at' => $deliveredAt,
                'created_at' => $orderCreatedAt,
                'updated_at' => $orderCreatedAt,
            ];
            
            foreach ($itemsTemp as $item) {
                $orderItemsBatch[] = $item;
            }
            
            $method = $paymentMethods[array_rand($paymentMethods)];
            $payStatus = 'pending';
            if ($status === 'delivered' || $status === 'shipped' || $status === 'processing') {
                $payStatus = 'success';
            } elseif ($status === 'cancelled') {
                $payStatus = 'failed';
            }
            
            $paymentsBatch[] = [
                'order_id' => $orderIdCounter,
                'user_id' => $customerUserId,
                'payment_method' => $method,
                'transaction_id' => $method === 'online' ? 'pay_' . Str::random(10) : null,
                'amount' => $total,
                'payment_status' => $payStatus,
                'created_at' => $orderCreatedAt,
                'updated_at' => $orderCreatedAt,
            ];

            // Integrated Book Review Seeding (approx 15% rate for delivered orders)
            if ($status === 'delivered' && count($itemsTemp) > 0 && rand(1, 100) <= 15) {
                $firstItem = $itemsTemp[0];
                $pairKey = "{$customerUserId}-{$firstItem['book_id']}";
                if (!isset($seededPairs[$pairKey])) {
                    $seededPairs[$pairKey] = true;
                    $reviewsBatch[] = [
                        'user_id' => $customerUserId,
                        'book_id' => $firstItem['book_id'],
                        'rating' => rand(3, 5),
                        'comment' => $comments[array_rand($comments)],
                        'created_at' => $orderCreatedAt->addMinutes(rand(10, 120)),
                        'updated_at' => $orderCreatedAt->addMinutes(rand(10, 120)),
                    ];
                }
            }
            // Integrated Rider Review Seeding (approx 15% rate for delivered orders with riders)
            if ($status === 'delivered' && $riderId && rand(1, 100) <= 15) {
                $riderComments = [
                    'Very polite rider and fast delivery!',
                    'Delivered on time, excellent service.',
                    'Good behavior and followed delivery instructions.',
                    'Prompt delivery and well-behaved.',
                    'Excellent delivery partner.',
                    'Rider was very helpful and reached quickly.',
                ];
                $riderReviewsBatch[] = [
                    'user_id' => $customerUserId,
                    'rider_id' => $riderId,
                    'order_id' => $orderIdCounter,
                    'rating' => rand(3, 5),
                    'comment' => $riderComments[array_rand($riderComments)],
                    'created_at' => $orderCreatedAt->addMinutes(rand(10, 120)),
                    'updated_at' => $orderCreatedAt->addMinutes(rand(10, 120)),
                ];
            }
            
            $orderIdCounter++;

            if (count($ordersBatch) >= $batchSize) {
                foreach (array_chunk($ordersBatch, 1000) as $chunk) {
                    DB::table('orders')->insert($chunk);
                }
                foreach (array_chunk($orderItemsBatch, 1000) as $chunk) {
                    DB::table('order_items')->insert($chunk);
                }
                foreach (array_chunk($paymentsBatch, 1000) as $chunk) {
                    DB::table('payments')->insert($chunk);
                }
                
                if (count($reviewsBatch) > 0) {
                    foreach (array_chunk($reviewsBatch, 1000) as $chunk) {
                        DB::table('book_reviews')->insert($chunk);
                    }
                    $reviewsBatch = [];
                }

                if (count($riderReviewsBatch) > 0) {
                    foreach (array_chunk($riderReviewsBatch, 1000) as $chunk) {
                        DB::table('rider_reviews')->insert($chunk);
                    }
                    $riderReviewsBatch = [];
                }

                $ordersBatch = [];
                $orderItemsBatch = [];
                $paymentsBatch = [];
            }
        }

        if (count($ordersBatch) > 0) {
            foreach (array_chunk($ordersBatch, 1000) as $chunk) {
                DB::table('orders')->insert($chunk);
            }
            foreach (array_chunk($orderItemsBatch, 1000) as $chunk) {
                DB::table('order_items')->insert($chunk);
            }
            foreach (array_chunk($paymentsBatch, 1000) as $chunk) {
                DB::table('payments')->insert($chunk);
            }
        }

        if (count($reviewsBatch) > 0) {
            foreach (array_chunk($reviewsBatch, 1000) as $chunk) {
                DB::table('book_reviews')->insert($chunk);
            }
        }

        if (count($riderReviewsBatch) > 0) {
            foreach (array_chunk($riderReviewsBatch, 1000) as $chunk) {
                DB::table('rider_reviews')->insert($chunk);
            }
        }

        // 5. Seed some return requests for testing
        $this->command->info('Seeding return requests...');
        
        $deliveredOrders = Order::with('items')
            ->where('status', 'delivered')
            ->take(10)
            ->get();
            
        $reasons = ['Wrong Product', 'Damaged Product', 'Missing Pages', 'Wrong Edition', 'Quality Issue', 'Defective Product', 'Other'];
        $refundMethods = ['wallet', 'bank_transfer', 'original_payment_method'];

        foreach ($deliveredOrders as $index => $order) {
            if ($order->items->isEmpty()) {
                continue;
            }
            
            $refundMethod = $refundMethods[$index % 3];
            $bankDetails = null;
            if ($refundMethod === 'bank_transfer') {
                $bankDetails = [
                    'account_name' => $order->user->name,
                    'account_number' => '9876543210' . $index,
                    'bank_name' => 'State Bank of India',
                    'ifsc_code' => 'SBIN0001234',
                ];
            }
            
            // Determine status based on index
            $statuses = ['requested', 'requested', 'rider_assigned', 'rider_assigned', 'collected', 'collected', 'delivered_to_seller', 'delivered_to_seller', 'refund_completed', 'refund_completed'];
            $status = $statuses[$index % 10];
            
            $returnRequest = \App\Models\ReturnRequest::create([
                'order_id' => $order->id,
                'user_id' => $order->user_id,
                'status' => $status,
                'refund_method' => $refundMethod,
                'bank_details' => $bankDetails,
            ]);

            // Create return items for all items in the order
            foreach ($order->items as $item) {
                \App\Models\ReturnRequestItem::create([
                    'return_request_id' => $returnRequest->id,
                    'order_item_id' => $item->id,
                    'quantity' => $item->quantity,
                    'reason' => $reasons[rand(0, count($reasons) - 1)],
                    'description' => 'Automatically generated return request for testing.',
                    'refund_amount' => $item->selling_price * $item->quantity,
                    'refund_coins' => 0,
                ]);
            }

            // Create initial status history log
            \App\Models\ReturnStatusHistory::create([
                'return_request_id' => $returnRequest->id,
                'status' => 'requested',
                'changed_by' => $order->user_id,
                'remarks' => 'Return request submitted by customer.',
            ]);

            if ($status !== 'requested') {
                $rider = Rider::first(); // Assign the first rider
                if ($rider) {
                    $pickup = \App\Models\ReturnPickup::create([
                        'return_request_id' => $returnRequest->id,
                        'rider_id' => $rider->id,
                        'status' => $status === 'rider_assigned' ? 'assigned' : ($status === 'collected' ? 'collected' : 'completed'),
                        'verification_status' => $status === 'rider_assigned' ? 'pending' : 'accepted',
                        'verification_notes' => $status === 'rider_assigned' ? null : 'Condition verified successfully.',
                        'scheduled_at' => now()->addDay(),
                        'completed_at' => $status === 'rider_assigned' ? null : now(),
                    ]);

                    \App\Models\ReturnStatusHistory::create([
                        'return_request_id' => $returnRequest->id,
                        'status' => 'rider_assigned',
                        'changed_by' => 1, // Admin (User ID 1)
                        'remarks' => "Rider assigned: {$rider->user->name}",
                    ]);

                    if ($status === 'collected' || $status === 'delivered_to_seller' || $status === 'refund_completed') {
                        \App\Models\ReturnStatusHistory::create([
                            'return_request_id' => $returnRequest->id,
                            'status' => 'collected',
                            'changed_by' => $rider->user_id,
                            'remarks' => 'Book collected by rider.',
                        ]);
                    }

                    if ($status === 'delivered_to_seller' || $status === 'refund_completed') {
                        \App\Models\ReturnStatusHistory::create([
                            'return_request_id' => $returnRequest->id,
                            'status' => 'delivered_to_seller',
                            'changed_by' => $rider->user_id,
                            'remarks' => 'Book delivered back to seller shop.',
                        ]);
                    }

                    if ($status === 'refund_completed') {
                        $refund = \App\Models\Refund::create([
                            'return_request_id' => $returnRequest->id,
                            'user_id' => $returnRequest->user_id,
                            'amount' => $order->items->sum(fn($i) => $i->selling_price * $i->quantity),
                            'coins' => 0,
                            'method' => $refundMethod,
                            'status' => 'completed',
                        ]);

                        \App\Models\RefundTransaction::create([
                            'refund_id' => $refund->id,
                            'transaction_id' => 'WT' . strtoupper(substr(uniqid(), -8)),
                            'gateway' => $refundMethod,
                            'amount' => $refund->amount,
                            'status' => 'completed',
                        ]);

                        \App\Models\ReturnStatusHistory::create([
                            'return_request_id' => $returnRequest->id,
                            'status' => 'refund_completed',
                            'changed_by' => 1, // Admin
                            'remarks' => 'Refund processed successfully.',
                        ]);
                    }
                }
            }
        }
    }
}
