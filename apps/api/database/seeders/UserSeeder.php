<?php

namespace Database\Seeders;

use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\User;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {

        $adminRole = Role::where('slug', 'admin')->first();

        $data = [
            'name' => 'Admin',
            'email' => 'admin@aom.com',
            'password' => Hash::make('8I9o)_#@$'),
            'email_verified_at' => now(),
        ];

        $adminUser = User::where('role_id', $adminRole->id)->first();

        if ($adminUser) {
            $adminUser->update($data);
        } else {
            User::create([
                ...$data,
                'role_id' => $adminRole->id,
            ]);
        }
    }
}
