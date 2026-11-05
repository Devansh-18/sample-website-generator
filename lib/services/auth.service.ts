import { getEnv } from '@/lib/config/env';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { createSessionToken } from '@/lib/auth/session';
import { UserRepository } from '@/lib/repositories/user.repository';
import {
  LoginInput,
  CreateAdminInput,
  UserOutput,
  AuthSessionPayload,
} from '@/lib/contracts/auth.contract';

export class AuthService {
  /**
   * Ensures an initial Super Admin exists in the database.
   * Auto-provisions from environment variables if no super admin exists.
   */
  static async ensureSuperAdminProvisioned(): Promise<void> {
    const env = getEnv();
    const existing = await UserRepository.findByEmail(env.SUPER_ADMIN_EMAIL);
    if (!existing) {
      const passwordHash = await hashPassword(env.SUPER_ADMIN_PASSWORD);
      await UserRepository.create({
        email: env.SUPER_ADMIN_EMAIL,
        passwordHash,
        name: env.SUPER_ADMIN_NAME,
        role: 'super_admin',
      });
    }
  }

  /**
   * Authenticates user with email and password.
   * Returns user profile and session token.
   */
  static async login(
    input: LoginInput
  ): Promise<{ user: UserOutput; token: string }> {
    // First, ensure super admin is provisioned on system startup
    await this.ensureSuperAdminProvisioned();

    const user = await UserRepository.findByEmail(input.email, true);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isValidPassword = await verifyPassword(input.password, user.passwordHash);
    if (!isValidPassword) {
      throw new Error('Invalid email or password');
    }

    const sessionPayload: AuthSessionPayload = {
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const token = await createSessionToken(sessionPayload);

    const userOutput: UserOutput = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    };

    return { user: userOutput, token };
  }

  /**
   * Creates a new admin. Restricted to super_admin only.
   */
  static async createAdmin(
    currentSession: AuthSessionPayload,
    input: CreateAdminInput
  ): Promise<UserOutput> {
    if (currentSession.role !== 'super_admin') {
      throw new Error('Forbidden: Only a Super Admin can create new admin accounts');
    }

    const existing = await UserRepository.findByEmail(input.email);
    if (existing) {
      throw new Error('An account with this email already exists');
    }

    const passwordHash = await hashPassword(input.password);
    const created = await UserRepository.create({
      email: input.email,
      passwordHash,
      name: input.name,
      role: input.role,
    });

    return {
      id: created._id.toString(),
      email: created.email,
      name: created.name,
      role: created.role,
      createdAt: created.createdAt,
    };
  }

  static async listAllAdmins(currentSession: AuthSessionPayload): Promise<UserOutput[]> {
    if (currentSession.role !== 'super_admin') {
      throw new Error('Forbidden: Only a Super Admin can view all admin users');
    }

    const users = await UserRepository.findAllAdmins();
    return users.map((u) => ({
      id: u._id.toString(),
      email: u.email,
      name: u.name,
      role: u.role,
      createdAt: u.createdAt,
    }));
  }
}

