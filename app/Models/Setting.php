<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = ['key', 'value'];

    protected static $cachedSettings = null;

    /**
     * Get a setting by key.
     */
    public static function get(string $key, $default = null)
    {
        if (self::$cachedSettings === null) {
            self::$cachedSettings = self::pluck('value', 'key')->all();
        }
        return self::$cachedSettings[$key] ?? $default;
    }

    /**
     * Set/update a setting by key.
     */
    public static function set(string $key, $value)
    {
        $result = self::updateOrCreate(['key' => $key], ['value' => (string) $value]);
        if (self::$cachedSettings !== null) {
            self::$cachedSettings[$key] = (string) $value;
        }
        return $result;
    }
}
