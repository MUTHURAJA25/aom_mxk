<?php

namespace Database\Seeders;

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Seeder;
use App\Models\Role;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Schema::disableForeignKeyConstraints();

        Role::truncate();

        Schema::enableForeignKeyConstraints();

        $roles = [
            [
                'name' => 'Admin',
                'slug' => 'admin',
                'is_active' => true,
            ],
            [
                'name' => 'Internal',
                'slug' => 'internal',
                'is_active' => true,
            ],
            [
                'name' => 'User',
                'slug' => 'user',
                'is_active' => true,
            ],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(
                ['slug' => $role['slug']],
                [
                    'name' => $role['name'],
                    'is_active' => $role['is_active'],
                ]
            );
        }
    }
}
