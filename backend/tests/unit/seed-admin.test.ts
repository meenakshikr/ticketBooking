import bcrypt from 'bcryptjs';
import { User } from '../../src/models/user.model';
import { seedAdmin } from '../../src/scripts/seedAdmin';

describe('seedAdmin', () => {
  const base = {
    email: 'admin@example.com',
    password: 'super-secret-password',
    name: 'Admin',
  };

  it('creates an admin user when none exists', async () => {
    const result = await seedAdmin(base);

    expect(result).toEqual({ action: 'created', email: base.email });

    const user = await User.findOne({ email: base.email }).lean();
    expect(user).not.toBeNull();
    expect(user?.role).toBe('admin');
    expect(user?.name).toBe('Admin');
    expect(await bcrypt.compare(base.password, user!.passwordHash)).toBe(true);
  });

  it('promotes an existing user to admin and updates the password (idempotent)', async () => {
    await seedAdmin(base);
    const result = await seedAdmin({ ...base, password: 'new-admin-password', name: 'Renamed Admin' });

    expect(result).toEqual({ action: 'updated', email: base.email });

    const users = await User.find({ email: base.email }).lean();
    expect(users).toHaveLength(1);
    expect(users[0].role).toBe('admin');
    expect(users[0].name).toBe('Renamed Admin');
    expect(await bcrypt.compare('new-admin-password', users[0].passwordHash)).toBe(true);
  });

  it('rejects missing email or password', async () => {
    await expect(seedAdmin({ email: '', password: 'x', name: 'A' })).rejects.toThrow(
      'ADMIN_EMAIL and ADMIN_PASSWORD are required',
    );
    await expect(seedAdmin({ email: 'a@b.com', password: '', name: 'A' })).rejects.toThrow(
      'ADMIN_EMAIL and ADMIN_PASSWORD are required',
    );
  });
});
