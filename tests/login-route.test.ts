import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '../app/api/auth/login/route';
import { AuthService } from '../lib/services/auth.service';
import { setAuthCookie } from '../lib/auth/session';
import { NextRequest } from 'next/server';

vi.mock('../lib/services/auth.service', () => ({
  AuthService: {
    login: vi.fn(),
  },
}));

vi.mock('../lib/auth/session', () => ({
  setAuthCookie: vi.fn().mockResolvedValue(undefined),
}));

describe('POST /api/auth/login Route Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('authenticates user and returns 200 with user data', async () => {
    vi.mocked(AuthService.login).mockResolvedValue({
      user: {
        id: '507f191e810c19729de860ea',
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'super_admin',
        createdAt: new Date(),
      },
      token: 'mock_jwt_token',
    });

    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@example.com', password: 'securePassword123' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.user.email).toBe('admin@example.com');
    expect(setAuthCookie).toHaveBeenCalledWith('mock_jwt_token');
  });

  it('returns 400 when body input is invalid', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'not-an-email', password: '' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);

    const data = await res.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 with error message when authentication fails', async () => {
    vi.mocked(AuthService.login).mockRejectedValue(new Error('Invalid email or password'));

    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@example.com', password: 'wrongPassword' }),
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);

    const data = await res.json();
    expect(data.error).toBe('Invalid email or password');
  });
});

