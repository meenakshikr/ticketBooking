/// <reference types="vitest/globals" />
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});
