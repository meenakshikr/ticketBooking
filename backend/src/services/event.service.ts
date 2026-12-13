// Event business rules. Implemented via TDD (see git history).
export const eventService = {
  async createEvent(_data: unknown): Promise<Record<string, unknown>> {
    throw new Error('Not implemented');
  },

  async getUpcoming(_skip = 0, _limit = 20): Promise<unknown[]> {
    throw new Error('Not implemented');
  },

  async search(
    _filters: unknown,
    _skip = 0,
    _limit = 20,
  ): Promise<unknown[]> {
    throw new Error('Not implemented');
  },

  async getById(_id: string): Promise<unknown> {
    throw new Error('Not implemented');
  },

  async updateEvent(_id: string, _data: unknown): Promise<unknown> {
    throw new Error('Not implemented');
  },

  async deleteEvent(_id: string): Promise<unknown> {
    throw new Error('Not implemented');
  },
};