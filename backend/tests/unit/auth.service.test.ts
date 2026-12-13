import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from 'src/models/user.model';
import { authService } from 'src/services/auth.service';

describe('Auth Service - Register', () => {
  it('should register a new user with valid data', async () => {
    const userData = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    };

    const result = await authService.register(userData);

    // Verify the returned user
    expect(result).toBeDefined();
    expect(result.name).toBe(userData.name);
    expect(result.email).toBe(userData.email);
    expect(result.role).toBe('user');

    // Verify the password was hashed in storage
    const storedUser = await User.findOne({ email: userData.email });
    expect(storedUser).toBeDefined();
    expect(storedUser!.passwordHash).not.toBe(userData.password);
    expect(await bcrypt.compare(userData.password, storedUser!.passwordHash)).toBe(true);
  });

  it('rejects a duplicate email with a 409 conflict', async () => {
    const userData = {
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password123',
    };

    await authService.register(userData);

    const error = await authService
      .register({ ...userData, name: 'Jane Duplicate' })
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      statusCode: 409,
      code: 'CONFLICT',
      message: 'Email already registered',
    });
    expect(await User.countDocuments({ email: userData.email })).toBe(1);
  });
});

describe('Auth Service - Login', () => {
  it('returns the user and a signed token for valid credentials', async () => {
    const userData = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    };
    const registered = await authService.register(userData);

    const result = await authService.login(userData.email, userData.password);

    expect(result).toMatchObject({
      name: userData.name,
      email: userData.email,
      role: 'user',
    });
    expect(result).not.toHaveProperty('passwordHash');

    const payload = jwt.verify(
      result.token as string,
      process.env.JWT_SECRET as string,
    ) as jwt.JwtPayload;
    expect(payload.sub).toBe(String(registered.id));
    expect(payload.role).toBe('user');
  });

  it('rejects a wrong password with a 401 unauthorized error', async () => {
    const userData = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    };
    await authService.register(userData);

    const error = await authService
      .login(userData.email, 'wrong-password')
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      statusCode: 401,
      code: 'UNAUTHORIZED',
      message: 'Invalid email or password',
    });
  });

  it('rejects an unknown email with a 401 unauthorized error', async () => {
    const error = await authService
      .login('nobody@example.com', 'password123')
      .catch((e: unknown) => e);

    expect(error).toMatchObject({
      statusCode: 401,
      code: 'UNAUTHORIZED',
      message: 'Invalid email or password',
    });
  });
});