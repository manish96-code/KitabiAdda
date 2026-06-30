<?php

namespace App\Jobs;

use App\Services\ImageKitService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class UploadImageToCloudJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    // Create a new job instance.
    public function __construct(
        public string $modelClass,
        public int $modelId,
        public string $columnName,
        public string $fileData,
        public string $fileName,
        public string $destinationFolder
    ) {
        //
    }

    // Execute the job.
    public function handle(): void
    {
        // Upload to ImageKit using the base64 string
        $uploadResult = app(ImageKitService::class)->upload($this->fileData, $this->fileName, $this->destinationFolder);

        if ($uploadResult && isset($uploadResult->url)) {
            $model = $this->modelClass::find($this->modelId);
            if ($model) {
                $model->update([
                    $this->columnName => $uploadResult->url,
                ]);
            }
        }
    }
}
