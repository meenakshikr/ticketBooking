import express from 'express';
import request from 'supertest';
import { errorHandler } from 'src/middleware/errorHandler';
import { authenticate } from 'src/middleware/authenticate';
import { requireRole } from 'src/middleware/requireRole';
import { signToken } from 'src/utils/jwt';

const app = express();

app.get('/protected', authenticate, (req, res) => {
  res.json({ user: (req as { user?: unknown }).user });
});

app.get('/admin', authenticate, requireRole('admin'), (_req, res) => {
  res.json({ ok: true });
});

app.use(errorHandler);

describe('Auth middleware', () => {
  it('rejects a request without a bearer token', async () => {
    const res = await request(app).get('/protected');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      },
    });
  });

  it('attaches the token subject and role to the request', async () => {
    const token = signToken('user-123', 'user');

    const res = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ user: { id: 'user-123', role: 'user' } });
  });

  it('rejects a malformed token', async () => {
    const res = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer not-a-token');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('forbids a non-admin on an admin route', async () => {
    const token = signToken('user-123', 'user');

    const res = await request(app)
      .get('/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body).toEqual({
      error: {
        code: 'FORBIDDEN',
        message: 'You do not have permission to perform this action',
      },
    });
  });

  it('allows an admin on an admin route', async () => {
    const token = signToken('admin-1', 'admin');

    const res = await request(app)
      .get('/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
  });
});
