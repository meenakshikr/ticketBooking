import bcrypt from 'bcryptjs';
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
});