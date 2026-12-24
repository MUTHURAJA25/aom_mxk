<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('accounts', function (Blueprint $table) {
            $table->id();
            $table->string('entity_name', 100);
            $table->enum('entity_type', config('constants.entity_types'));
            $table->foreignId('bank_id')->constrained('banks');
            $table->string('tsp', 50)->nullable();
            $table->string('services', 50);
            $table->foreignId('branch_id')->nullable()->constrained('branches');
            $table->foreignId('assigned_by')->constrained('users');
            $table->text('audio')->nullable();
            $table->unsignedTinyInteger('is_active')->default(1);
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('approved');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('accounts');
    }
};
