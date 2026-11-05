'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { UserOutput, CreateAdminInputSchema } from '@/lib/contracts/auth.contract';
import { ShieldCheck, UserPlus, Users, Calendar } from 'lucide-react';

interface AdminUserManagementProps {
  initialAdmins: UserOutput[];
}

export function AdminUserManagement({ initialAdmins }: AdminUserManagementProps) {
  const [admins, setAdmins] = useState<UserOutput[]>(initialAdmins);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'super_admin'>('admin');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage(null);

    const validation = CreateAdminInputSchema.safeParse({
      name,
      email,
      password,
      role,
    });

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((err) => {
        fieldErrors[String(err.path[0])] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.data),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create admin');
      }

      setAdmins([data.admin, ...admins]);
      setName('');
      setEmail('');
      setPassword('');
      setSuccessMessage(`Admin "${data.admin.name}" successfully created!`);
    } catch (err) {
      setErrors({ global: err instanceof Error ? err.message : 'An error occurred' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Create New Admin Form */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-2 pb-4 border-b border-slate-100">
          <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <UserPlus className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900">Provision New Admin User</h2>
            <p className="text-xs text-slate-500">
              Create an isolated tenant admin or an additional super admin account.
            </p>
          </div>
        </div>

        {successMessage && (
          <div className="mt-4 p-3 bg-emerald-50 text-emerald-800 text-sm rounded-lg border border-emerald-200">
            {successMessage}
          </div>
        )}

        {errors.global && (
          <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
            {errors.global}
          </div>
        )}

        <form onSubmit={handleCreateAdmin} className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Full Name *"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            required
          />

          <Input
            label="Email Address *"
            type="email"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            required
          />

          <Input
            label="Password (min 8 characters) *"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            required
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Role *</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'admin' | 'super_admin')}
              className="w-full h-10 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="admin">Admin (Isolated to their own businesses)</option>
              <option value="super_admin">Super Admin (Global Platform Visibility)</option>
            </select>
          </div>

          <div className="md:col-span-2 flex justify-end pt-2">
            <Button type="submit" isLoading={isSubmitting}>
              Create Account
            </Button>
          </div>
        </form>
      </div>

      {/* Admins Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Registered Platform Admins</h2>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full">
            {admins.length} Total
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Name</th>
                <th className="px-6 py-3.5">Email</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Created Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900">{admin.name}</td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-600">{admin.email}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${
                        admin.role === 'super_admin'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {admin.role === 'super_admin' && <ShieldCheck className="w-3 h-3 mr-1" />}
                      <span>{admin.role === 'super_admin' ? 'Super Admin' : 'Admin'}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500 flex items-center space-x-1.5 mt-3">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{new Date(admin.createdAt).toLocaleDateString()}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

