import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionFromCookie } from '@/lib/auth/session';
import { AuthService } from '@/lib/services/auth.service';
import { AdminUserManagement } from '@/components/admin/AdminUserManagement';

export default async function AdminUsersPage() {
  const session = await getSessionFromCookie();
  if (!session || session.role !== 'super_admin') {
    redirect('/admin');
  }

  const admins = await AuthService.listAllAdmins(session);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin User Management</h1>
        <p className="text-sm text-slate-500 mt-1">
          Super Admin Console: Create and manage admin accounts with isolated business spaces.
        </p>
      </div>

      <AdminUserManagement initialAdmins={admins} />
    </div>
  );
}

