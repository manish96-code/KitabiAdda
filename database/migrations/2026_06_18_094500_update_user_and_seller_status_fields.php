<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (DB::getDriverName() === 'mysql') {
            // 1. Temporarily expand enum in MySQL to accept both old and new values
            DB::statement("ALTER TABLE sellers MODIFY COLUMN status ENUM('pending', 'approved', 'suspended', 'rejected') NOT NULL DEFAULT 'pending'");
            
            // 2. Perform the update safely
            DB::table('sellers')->where('status', 'suspended')->update(['status' => 'rejected']);

            // 3. Narrow the enum definition down to exclude 'suspended'
            DB::statement("ALTER TABLE sellers MODIFY COLUMN status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending'");
            
            // 4. Expand users account_status enum
            DB::statement("ALTER TABLE users MODIFY COLUMN account_status ENUM('active', 'inactive', 'suspended') NOT NULL DEFAULT 'active'");
        } else {
            // SQLite
            DB::table('sellers')->where('status', 'suspended')->update(['status' => 'rejected']);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('users')->where('account_status', 'suspended')->update(['account_status' => 'inactive']);

        if (DB::getDriverName() === 'mysql') {
            // 1. Temporarily expand sellers enum to accept both
            DB::statement("ALTER TABLE sellers MODIFY COLUMN status ENUM('pending', 'approved', 'suspended', 'rejected') NOT NULL DEFAULT 'pending'");

            // 2. Revert data
            DB::table('sellers')->where('status', 'rejected')->update(['status' => 'suspended']);

            // 3. Narrow back sellers enum
            DB::statement("ALTER TABLE sellers MODIFY COLUMN status ENUM('pending', 'approved', 'suspended') NOT NULL DEFAULT 'pending'");

            // 4. Revert users account_status enum
            DB::statement("ALTER TABLE users MODIFY COLUMN account_status ENUM('active', 'inactive') NOT NULL DEFAULT 'active'");
        } else {
            // SQLite
            DB::table('sellers')->where('status', 'rejected')->update(['status' => 'suspended']);
        }
    }
};
