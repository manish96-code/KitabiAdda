<?php

namespace App\Services;

use ImageKit\ImageKit;
use Illuminate\Http\UploadedFile;
use Exception;
use Illuminate\Support\Facades\Log;

class ImageKitService
{
    protected $imageKit;

    public function __construct()
    {
        $publicKey = config('services.imagekit.public_key') ?: env('IMAGEKIT_PUBLIC_KEY');
        $privateKey = config('services.imagekit.private_key') ?: env('IMAGEKIT_PRIVATE_KEY');
        $urlEndpoint = config('services.imagekit.url_endpoint') ?: env('IMAGEKIT_URL_ENDPOINT');

        if (!$publicKey || !$privateKey || !$urlEndpoint) {
            Log::error('ImageKit credentials are not fully configured in the environment.');
        }

        try {
            $this->imageKit = new ImageKit(
                $publicKey,
                $privateKey,
                $urlEndpoint
            );
        } catch (Exception $e) {
            Log::error('Failed to initialize ImageKit client: ' . $e->getMessage());
        }
    }

    /**
     * Upload a file to ImageKit.
     *
     * @param mixed $file Can be an UploadedFile, a local file path, a base64 string, or a URL.
     * @param string $fileName The name of the file to store on ImageKit.
     * @param string $folder The destination folder.
     * @param array $tags Array of tags for the image.
     * @return object|null Returns the success result object from ImageKit, or null on failure.
     */
    public function upload($file, string $fileName, string $folder = '/', array $tags = [])
    {
        if (!$this->imageKit) {
            Log::error('ImageKit is not initialized.');
            return null;
        }

        try {
            $fileData = null;

            if ($file instanceof UploadedFile) {
                // Use file stream for UploadedFile
                $fileData = fopen($file->getRealPath(), 'r');
            } elseif (is_string($file)) {
                if (filter_var($file, FILTER_VALIDATE_URL)) {
                    // It is a remote URL
                    $fileData = $file;
                } elseif (preg_match('/^data:image\/(\w+);base64,/', $file) || base64_encode(base64_decode($file, true)) === $file) {
                    // It is a base64 string
                    $fileData = $file;
                } elseif (file_exists($file)) {
                    // It is a local file path
                    $fileData = fopen($file, 'r');
                } else {
                    throw new Exception('Invalid file parameter provided.');
                }
            } else {
                throw new Exception('Unsupported file type.');
            }

            $options = [
                'file' => $fileData,
                'fileName' => $fileName,
                'useUniqueFileName' => true,
                'folder' => $folder,
            ];

            if (!empty($tags)) {
                $options['tags'] = $tags;
            }

            $response = $this->imageKit->uploadFile($options);

            if ($response->error) {
                Log::error('ImageKit upload error: ' . json_encode($response->error));
                return null;
            }

            return $response->result;
        } catch (Exception $e) {
            Log::error('Exception during ImageKit upload: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Delete a file from ImageKit by its file ID.
     *
     * @param string $fileId The unique file ID of the image on ImageKit.
     * @return bool Returns true on success, false on failure.
     */
    public function delete(string $fileId): bool
    {
        if (!$this->imageKit) {
            Log::error('ImageKit is not initialized.');
            return false;
        }

        try {
            $response = $this->imageKit->deleteFile($fileId);

            if ($response->error) {
                Log::error('ImageKit delete error: ' . json_encode($response->error));
                return false;
            }

            return true;
        } catch (Exception $e) {
            Log::error('Exception during ImageKit deletion: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Generate a transformation URL for an image.
     *
     * @param string $path The path of the file on ImageKit (e.g. /folder/image.jpg).
     * @param array $transformations Transformation options (e.g. ['height' => 300, 'width' => 300]).
     * @return string
     */
    public function url(string $path, array $transformations = []): string
    {
        if (!$this->imageKit) {
            Log::error('ImageKit is not initialized.');
            return '';
        }

        try {
            $options = [
                'path' => $path,
            ];

            if (!empty($transformations)) {
                $options['transformation'] = [$transformations];
            }

            return $this->imageKit->url($options);
        } catch (Exception $e) {
            Log::error('Exception during ImageKit URL generation: ' . $e->getMessage());
            return '';
        }
    }
}
