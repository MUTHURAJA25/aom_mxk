<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class Bank extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'bank_name',
        'branch_id',
        'is_active',
    ];

    protected function casts()
    {
        return [
            'branch_id' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function branches()
    {
        return Branch::whereIn('id', $this->branch_id ?? [])->get(['id', 'branch_name']);
    }
}

