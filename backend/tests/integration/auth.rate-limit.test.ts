import request from 'supertest';
import { buildApp } from 'src/app';

describe('Auth rate limiting', () => {
  it('returns 429 once the auth attempt limit is exceeded', async () => {
    const app = buildApp();
    const credentials = {
      email: 'nobody@example.com',
      password: 'password123',
    };

    for (let attempt = 0; attempt < 20; attempt += 1) {
      const res = await request(app)
        .post('/api/auth/login')
        .send(credentials);
      expect(res.status).toBe(401);
    }

    const res = await request(app)
      .post('/api/auth/login')
      .send(credentials);

    expect(res.status).toBe(429);
    expect(res.body).toEqual({
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many authentication attempts, please try again later',
      },
    });
  });
});
