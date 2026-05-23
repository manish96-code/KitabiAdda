<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        // Seed default bookstore categories
        $categories = [
            ['name' => 'Fiction & Literature', 'slug' => 'fiction-literature'],
            ['name' => 'Self-Help & Mindset', 'slug' => 'self-help-mindset'],
            ['name' => 'Academic & Science', 'slug' => 'academic-science'],
            ['name' => 'Biography & Memoir', 'slug' => 'biography-memoir'],
            ['name' => 'Business & Finance', 'slug' => 'business-finance'],
            ['name' => 'Children & Kids', 'slug' => 'children-kids']
        ];

        foreach ($categories as $cat) {
            \App\Models\Category::updateOrCreate(['slug' => $cat['slug']], $cat);
        }

        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
            'mobile' => '9876543210',
        ]);
    }
}
