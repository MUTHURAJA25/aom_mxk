<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

use Spatie\LaravelCipherSweet\Contracts\CipherSweetEncrypted;
use Spatie\LaravelCipherSweet\Concerns\UsesCipherSweet;
use ParagonIE\CipherSweet\EncryptedRow;
use ParagonIE\CipherSweet\BlindIndex;

class Notification extends Model implements CipherSweetEncrypted
{
    use HasFactory, UsesCipherSweet;

    protected $fillable = [
        'sender_id',
        'receiver_id',
        'object_id',
        'action',
        'message',
        'content',
        'is_opened',
    ];

    protected function casts(): array
    {
        return [
            'is_opened' => 'boolean',
        ];
    }

    public static function configureCipherSweet(EncryptedRow $encryptedRow): void
    {
        $encryptedRow
            ->addOptionalTextField('message')
            ->addBlindIndex('message', new BlindIndex('message_index'));
    }

    public function blindIndexes(): array
    {
        return ['message' => 'message_index'];
    }
}

