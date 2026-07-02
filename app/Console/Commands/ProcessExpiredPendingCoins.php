<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\CoinTransaction;
use App\Models\Setting;
use Illuminate\Support\Facades\DB;

class ProcessExpiredPendingCoins extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'rewards:process-pending-coins';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Process delivered orders pending coins where return period has expired';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $returnPeriodDays = (int) Setting::get('return_period_days', 7);

        $this->info("Processing pending coins older than {$returnPeriodDays} days...");

        // Fetch expired on_the_way transactions by checking order delivery date
        $expiredTransactions = CoinTransaction::with('user')
            ->where('coin_transactions.status', 'on_the_way')
            ->where('coin_transactions.type', 'order_credit')
            ->join('orders', 'coin_transactions.order_id', '=', 'orders.id')
            ->where('orders.status', 'delivered')
            ->where('orders.delivered_at', '<=', now()->subDays($returnPeriodDays))
            ->select('coin_transactions.*')
            ->get();

        if ($expiredTransactions->isEmpty()) {
            $this->info("No expired pending coins found.");
            return Command::SUCCESS;
        }

        $count = 0;
        foreach ($expiredTransactions as $transaction) {
            DB::transaction(function () use ($transaction, &$count) {
                $transaction->update([
                    'status' => 'completed',
                    'description' => 'Rewards credited to available balance after return period ended.',
                ]);

                $transaction->user->increment('coins', $transaction->amount);
                $count++;
            });
        }

        $this->info("Successfully credited rewards to {$count} transactions.");
        return Command::SUCCESS;
    }
}
