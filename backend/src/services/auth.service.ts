// Auth business rules. Implemented via TDD (see git history).
export const authService = {
  async register(_data: {
    name: string;
    email: string;
    password: string;
  }): Promise<Record<string, unknown>> {
    throw new Error('Not implemented');
  },

  async login(
    _email: string,
    _password: string,
  ): Promise<Record<string, unknown>> {
    throw new Error('Not implemented');
  },
};