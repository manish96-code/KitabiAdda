<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Setting;
use App\Services\ImageKitService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class AdminSettingsTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;

    protected function setUp(): void
    {
        parent::setUp();

        // Create an admin user
        $this->adminUser = User::factory()->create([
            'role' => 'admin',
        ]);
    }

    /**
     * Test admin can load the settings page.
     */
    public function test_admin_can_view_settings_page(): void
    {
        $response = $this->actingAs($this->adminUser)
            ->get(route('admin.settings'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/Settings')
            ->has('settings.banners')
        );
    }

    /**
     * Test admin can save settings with text banner details.
     */
    public function test_admin_can_save_settings_with_text_banners(): void
    {
        $payload = [
            'admin_commission' => 25.50,
            'about_title' => 'About Us Test Title',
            'about_content' => 'About Us Test Content Description.',
            'banners' => [
                [
                    'image' => '/images/custom_hero.jpg',
                    'title' => 'Winter Sale 2026',
                    'subtitle' => 'Get up to 50% off on all classics.',
                    'badge' => 'Limited Deal',
                    'linkText' => 'Shop Collection',
                ]
            ]
        ];

        $response = $this->actingAs($this->adminUser)
            ->post(route('admin.settings.save'), $payload);

        $response->assertRedirect();
        $response->assertSessionHas('success', 'Settings updated successfully!');

        $this->assertEquals(25.50, Setting::get('admin_commission'));
        $this->assertEquals('About Us Test Title', Setting::get('about_title'));
        $this->assertEquals('About Us Test Content Description.', Setting::get('about_content'));

        $savedBanners = json_decode(Setting::get('home_banners'), true);
        $this->assertCount(1, $savedBanners);
        $this->assertEquals('Winter Sale 2026', $savedBanners[0]['title']);
        $this->assertEquals('/images/custom_hero.jpg', $savedBanners[0]['image']);
    }

    /**
     * Test admin can upload banner image files.
     */
    public function test_admin_can_upload_banner_images(): void
    {
        // Mock ImageKitService upload
        $this->mock(ImageKitService::class, function ($mock) {
            $mock->shouldReceive('upload')
                ->once()
                ->with(
                    \Mockery::type(UploadedFile::class),
                    \Mockery::type('string'),
                    '/banners'
                )
                ->andReturn((object)[
                    'url' => 'https://ik.imagekit.io/kitabiadda/banners/uploaded-image.png',
                    'fileId' => 'file_12345'
                ]);
        });

        $fakeImage = UploadedFile::fake()->image('holiday_banner.png', 1200, 400);

        $payload = [
            'admin_commission' => 30.00,
            'about_title' => 'KitabiAdda Storefront',
            'about_content' => 'Cozy bookstore description.',
            'banners' => [
                [
                    'image' => $fakeImage, // Pass UploadedFile object
                    'title' => 'Holiday Reads 2026',
                    'subtitle' => 'Curated cold-weather books.',
                    'badge' => 'Seasonal',
                    'linkText' => 'Browse Now',
                ]
            ]
        ];

        $response = $this->actingAs($this->adminUser)
            ->post(route('admin.settings.save'), $payload);

        $response->assertRedirect();
        $response->assertSessionHas('success', 'Settings updated successfully!');

        $savedBanners = json_decode(Setting::get('home_banners'), true);
        $this->assertCount(1, $savedBanners);
        $this->assertEquals('Holiday Reads 2026', $savedBanners[0]['title']);
        $this->assertEquals('https://ik.imagekit.io/kitabiadda/banners/uploaded-image.png', $savedBanners[0]['image']);
    }

    /**
     * Test admin upload fails if file type is invalid.
     */
    public function test_banner_upload_fails_for_invalid_mime_type(): void
    {
        $fakePdf = UploadedFile::fake()->create('document.pdf', 100, 'application/pdf');

        $payload = [
            'admin_commission' => 30.00,
            'about_title' => 'KitabiAdda Storefront',
            'about_content' => 'Cozy bookstore description.',
            'banners' => [
                [
                    'image' => $fakePdf, // Pass non-image file
                    'title' => 'Invalid Banner Test',
                ]
            ]
        ];

        $response = $this->actingAs($this->adminUser)
            ->post(route('admin.settings.save'), $payload);

        $response->assertSessionHasErrors(['banners.0.image']);
    }

    /**
     * Test admin upload fails if file size exceeds 2MB.
     */
    public function test_banner_upload_fails_for_large_files(): void
    {
        // Create a fake image larger than 2MB (e.g. 2500 KB)
        $fakeLargeImage = UploadedFile::fake()->image('huge_banner.jpg')->size(2500);

        $payload = [
            'admin_commission' => 30.00,
            'about_title' => 'KitabiAdda Storefront',
            'about_content' => 'Cozy bookstore description.',
            'banners' => [
                [
                    'image' => $fakeLargeImage, // Exceeds 2048 KB limit
                    'title' => 'Too Large Banner',
                ]
            ]
        ];

        $response = $this->actingAs($this->adminUser)
            ->post(route('admin.settings.save'), $payload);

        $response->assertSessionHasErrors(['banners.0.image']);
    }

    /**
     * Test admin can delete a banner.
     */
    public function test_admin_can_delete_a_banner(): void
    {
        // Save two banners first
        Setting::set('home_banners', json_encode([
            [
                'image' => '/images/banner1.jpg',
                'title' => 'Banner 1',
            ],
            [
                'image' => '/images/banner2.jpg',
                'title' => 'Banner 2',
            ]
        ]));

        // Post request with only the first banner (deleting the second banner)
        $payload = [
            'admin_commission' => 30.00,
            'about_title' => 'KitabiAdda Storefront',
            'about_content' => 'Cozy bookstore description.',
            'banners' => [
                [
                    'image' => '/images/banner1.jpg',
                    'title' => 'Banner 1',
                ]
            ]
        ];

        $response = $this->actingAs($this->adminUser)
            ->post(route('admin.settings.save'), $payload);

        $response->assertRedirect();
        
        $savedBanners = json_decode(Setting::get('home_banners'), true);
        $this->assertCount(1, $savedBanners);
        $this->assertEquals('Banner 1', $savedBanners[0]['title']);
    }
}
