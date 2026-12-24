<?php

namespace Database\Seeders;

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Seeder;
use App\Models\RolePermission;
use App\Models\Permission;
use App\Models\Role;

class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Schema::disableForeignKeyConstraints();

        RolePermission::truncate();

        Permission::truncate();

        Schema::enableForeignKeyConstraints();

        $admin = config('constants.roles.admin');
        $internal = config('constants.roles.internal');
        $user = config('constants.roles.user');

        $permissions = [
            // Accounts (Requests)
            ['module_name' => 'Accounts', 'permission_name' => 'accounts.view_all', 'roles' => [$admin, $internal]],
            ['module_name' => 'Accounts', 'permission_name' => 'accounts.create', 'roles' => [$user]],
            ['module_name' => 'Accounts', 'permission_name' => 'accounts.view', 'roles' => [$admin, $internal, $user]],
            ['module_name' => 'Accounts', 'permission_name' => 'accounts.update', 'roles' => [$user]],
            ['module_name' => 'Accounts', 'permission_name' => 'accounts.delete', 'roles' => [$user]],

            // Dashboard
            ['module_name' => 'Dashboard', 'permission_name' => 'dashboard.view', 'roles' => [$admin, $internal, $user]],

            // Banks
            ['module_name' => 'Banks', 'permission_name' => 'banks.showAllBank', 'roles' => [$admin, $internal, $user]],
            ['module_name' => 'Banks', 'permission_name' => 'banks.getBankList', 'roles' => [$admin, $internal, $user]],
            ['module_name' => 'Banks', 'permission_name' => 'banks.create', 'roles' => [$admin]],
            ['module_name' => 'Banks', 'permission_name' => 'banks.update', 'roles' => [$admin]],
            ['module_name' => 'Banks', 'permission_name' => 'banks.delete', 'roles' => [$admin]],

            // Branches
            ['module_name' => 'Branches', 'permission_name' => 'branches.showAllBranch', 'roles' => [$admin, $internal, $user]],
            ['module_name' => 'Branches', 'permission_name' => 'branches.getBranchList', 'roles' => [$admin, $internal, $user]],
            ['module_name' => 'Branches', 'permission_name' => 'branches.create', 'roles' => [$admin]],
            ['module_name' => 'Branches', 'permission_name' => 'branches.update', 'roles' => [$admin]],
            ['module_name' => 'Branches', 'permission_name' => 'branches.delete', 'roles' => [$admin]],

            // Password Change Requests
            ['module_name' => 'Password Change Requests', 'permission_name' => 'password_requests.view', 'roles' => [$admin]],
            ['module_name' => 'Password Change Requests', 'permission_name' => 'password_requests.reset', 'roles' => [$admin]],

            // Notifications
            ['module_name' => 'Notifications', 'permission_name' => 'notifications.view', 'roles' => [$admin, $internal, $user]],
            ['module_name' => 'Notifications', 'permission_name' => 'notifications.read', 'roles' => [$admin, $internal, $user]],

            // Users
            ['module_name' => 'Users', 'permission_name' => 'users.create', 'roles' => [$admin]],
            ['module_name' => 'Users', 'permission_name' => 'users.view', 'roles' => [$admin, $internal]],
        ];

        $roles = Role::all();

        foreach ($permissions as $item) {
            $permission = Permission::create([
                'module_name' => $item['module_name'],
                'permission_name' => $item['permission_name'],
                'is_active' => true,
            ]);

            foreach ($roles as $role) {
                RolePermission::create([
                    'role_id' => $role->id,
                    'permission_id' => $permission->id,
                    'is_active' => in_array($role->slug, $item['roles'], true),
                ]);
            }
        }
    }
}
