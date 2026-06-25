<?php

namespace Tests\Feature;

use App\Models\Author;
use App\Models\Book;
use App\Models\BookVariant;
use App\Models\Category;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\User;
use App\Models\Address;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookVariantTest extends TestCase
{
    use RefreshDatabase;

    protected User $customer;
    protected User $seller;
    protected Category $category;
    protected Author $author;
    protected Book $book;
    protected BookVariant $physicalVariant;
    protected BookVariant $digitalVariant;

    protected function setUp(): void
    {
        parent::setUp();

        $this->customer = User::create([
            'name' => 'Test Customer',
            'email' => 'customer@example.com',
            'mobile' => '9999999999',
            'password' => bcrypt('password'),
            'role' => 'customer',
            'account_status' => 'active',
        ]);

        $this->seller = User::create([
            'name' => 'Test Seller',
            'email' => 'seller@example.com',
            'mobile' => '8888888888',
            'password' => bcrypt('password'),
            'role' => 'seller',
            'account_status' => 'active',
        ]);

        $this->category = Category::create([
            'name' => 'Fiction',
            'slug' => 'fiction',
        ]);

        $this->author = Author::create([
            'name' => 'Jane Doe',
            'slug' => 'jane-doe',
        ]);

        $this->book = Book::create([
            'seller_id' => $this->seller->id,
            'category_id' => $this->category->id,
            'title' => 'Sample Book Title',
            'slug' => 'sample-book-title',
            'author_id' => $this->author->id,
            'status' => 'active',
        ]);

        $this->physicalVariant = BookVariant::create([
            'book_id' => $this->book->id,
            'format' => 'paperback',
            'mrp' => 500,
            'selling_price' => 400,
            'stock' => 10,
            'status' => 'active',
        ]);

        $this->digitalVariant = BookVariant::create([
            'book_id' => $this->book->id,
            'format' => 'ebook',
            'mrp' => 200,
            'selling_price' => 150,
            'stock' => null,
            'file_path' => 'https://example.com/ebook.pdf',
            'file_id' => 'ebook_file_id',
            'status' => 'active',
        ]);
    }

    /**
     * Test dynamic attributes fallbacks on Book model.
     */
    public function test_book_accessors_fallback_to_cheapest_active_variant(): void
    {
        $this->assertEquals(150.0, $this->book->selling_price); // digital is cheapest
        $this->assertEquals(200.0, $this->book->mrp); // mrp of the cheapest variant
        $this->assertEquals(10, $this->book->stock); // physical stock is 10, digital is ignored
    }

    /**
     * Test free shipping logic for digital-only carts.
     */
    public function test_shipping_is_free_when_cart_is_digital_only(): void
    {
        $this->actingAs($this->customer);

        // Add digital book to cart
        $this->post(route('customer.cart.add', $this->book->id), [
            'variant_id' => $this->digitalVariant->id,
        ]);

        $response = $this->get(route('customer.cart.index'));
        $response->assertStatus(200);

        // Subtotal is 150 (less than 499), but shipping should be 0 because it's digital-only
        $summary = $response->viewData('page')['props']['summary'];
        $this->assertEquals(150.0, $summary['subtotal']);
        $this->assertEquals(0.0, $summary['shipping']);
        $this->assertEquals(150.0, $summary['total']);
    }

    /**
     * Test standard shipping is applied when cart has a physical item.
     */
    public function test_shipping_is_charged_when_cart_has_physical_items_under_499(): void
    {
        $this->actingAs($this->customer);

        // Add physical book to cart
        $this->post(route('customer.cart.add', $this->book->id), [
            'variant_id' => $this->physicalVariant->id,
        ]);

        $response = $this->get(route('customer.cart.index'));
        $response->assertStatus(200);

        // Subtotal is 400 (less than 499), and since it's physical, shipping should be 50
        $summary = $response->viewData('page')['props']['summary'];
        $this->assertEquals(400.0, $summary['subtotal']);
        $this->assertEquals(50.0, $summary['shipping']);
        $this->assertEquals(450.0, $summary['total']);
    }

    /**
     * Test checkout stock validation and decrement logic.
     */
    public function test_checkout_decrements_physical_stock_and_ignores_digital_stock(): void
    {
        $this->actingAs($this->customer);

        $address = Address::create([
            'user_id' => $this->customer->id,
            'receiver_name' => 'Jane Receiver',
            'receiver_phone' => '9999999999',
            'address_line_1' => '123 Test Street',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400001',
            'type' => 'home',
            'is_default' => true,
        ]);

        // Add physical and digital variants to cart
        $this->post(route('customer.cart.add', $this->book->id), [
            'variant_id' => $this->physicalVariant->id,
        ]);
        $this->post(route('customer.cart.add', $this->book->id), [
            'variant_id' => $this->digitalVariant->id,
        ]);

        // Place order
        $response = $this->post(route('customer.checkout.placeOrder'), [
            'address_id' => $address->id,
            'payment_method' => 'cod',
        ]);

        $response->assertRedirect();

        // Check stocks
        $this->physicalVariant->refresh();
        $this->digitalVariant->refresh();

        $this->assertEquals(9, $this->physicalVariant->stock); // decremented by 1
        $this->assertNull($this->digitalVariant->stock); // unchanged (null)
    }

    /**
     * Test secure digital downloads access control.
     */
    public function test_secure_download_access_based_on_payment_method(): void
    {
        // 1. Create order
        $order = Order::create([
            'order_number' => Order::generateOrderNumber(),
            'user_id' => $this->customer->id,
            'shipping_address' => [
                'receiver_name' => 'Jane',
                'receiver_phone' => '9999999999',
                'address_line_1' => 'Street',
                'city' => 'Mumbai',
                'state' => 'Maharashtra',
                'pincode' => '400001',
            ],
            'subtotal' => 150,
            'total' => 150,
            'status' => 'confirmed',
        ]);

        $orderItem = OrderItem::create([
            'order_id' => $order->id,
            'book_id' => $this->book->id,
            'book_variant_id' => $this->digitalVariant->id,
            'title' => $this->book->title,
            'mrp' => 200,
            'selling_price' => 150,
            'quantity' => 1,
            'total_price' => 150,
            'book_details' => [
                'format' => 'ebook',
            ],
        ]);

        // Scenario A: COD method, order is confirmed but not delivered yet
        $payment = Payment::create([
            'order_id' => $order->id,
            'user_id' => $this->customer->id,
            'payment_method' => 'cod',
            'amount' => 150,
            'payment_status' => 'pending',
        ]);

        $this->actingAs($this->customer);

        // Should return forbidden (403)
        $response = $this->get(route('customer.orders.download', $orderItem->id));
        $response->assertStatus(403);

        // Scenario B: COD method, order is now delivered
        $order->update(['status' => 'delivered']);
        $response = $this->get(route('customer.orders.download', $orderItem->id));
        $response->assertRedirect('https://example.com/ebook.pdf');

        // Scenario C: Online payment success, immediately redirect
        $order->update(['status' => 'confirmed']);
        $payment->update([
            'payment_method' => 'online',
            'payment_status' => 'success',
        ]);
        $response = $this->get(route('customer.orders.download', $orderItem->id));
        $response->assertRedirect('https://example.com/ebook.pdf');
    }
}
