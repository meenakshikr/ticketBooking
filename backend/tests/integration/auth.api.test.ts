import request from 'supertest';
import app from 'src/index';

describe('Auth API', () => {
  const user = {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
  };

  it('registers a user without exposing the password hash', async () => {
    const res = await request(app).post('/api/auth/register').send(user);

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      name: user.name,
      email: user.email,
      role: 'user',
    });
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
  });

  it('returns 409 with the documented error shape for a duplicate email', async () => {
    await request(app).post('/api/auth/register').send(user);

    const res = await request(app).post('/api/auth/register').send(user);

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      error: {
        code: 'CONFLICT',
        message: 'Email already registered',
      },
    });
  });

  it('logs in with valid credentials and returns a token', async () => {
    await request(app).post('/api/auth/register').send(user);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: user.password });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      email: user.email,
      role: 'user',
    });
    expect(res.body.data.token).toEqual(expect.any(String));
  });

  it('returns 401 with the documented error shape for wrong credentials', async () => {
    await request(app).post('/api/auth/register').send(user);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Invalid email or password',
      },
    });
  });

  it('rejects a registration body with a short password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'short',
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Password must be at least 8 characters',
      },
    });
  });

  it('rejects a login body without a password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'john@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
