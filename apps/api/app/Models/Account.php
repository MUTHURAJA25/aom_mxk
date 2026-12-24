<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;
use App\Observers\AccountObserver;
use App\Traits\AllSearch;

#[ObservedBy([AccountObserver::class])]
class Account extends Model
{
    use HasFactory, SoftDeletes, AllSearch;

    protected array $searchableColumns = [
        'entity_name',
        'bank.bank_name',
        'createdBy.name',
    ];

    protected $fillable = [
        'entity_name',
        'entity_type',
        'bank_id',
        'tsp',
        'services',
        'branch_id',
        'assigned_by',
        'audio',
        'is_active',
        'created_by',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function bank(): BelongsTo
    {
        return $this->belongsTo(Bank::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function assignedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
