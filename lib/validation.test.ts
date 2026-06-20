import { describe, expect, it } from 'vitest';
import { campFiltersSchema, leadCreateSchema } from './validation';

describe('leadCreateSchema', () => {
  it('normalizes empty optional fields to null', () => {
    const result = leadCreateSchema.parse({
      name: 'Анна',
      phone: '+7 999 111-22-33',
      email: '',
      campId: 'camp-1',
      comment: '',
      captchaAnswer: '9'
    });

    expect(result.email).toBeNull();
    expect(result.comment).toBeNull();
  });

  it('rejects invalid phone', () => {
    expect(() =>
      leadCreateSchema.parse({
        name: 'Анна',
        phone: 'abc',
        campId: 'camp-1',
        captchaAnswer: '9'
      })
    ).toThrow();
  });
});

describe('campFiltersSchema', () => {
  it('accepts all direction option', () => {
    expect(campFiltersSchema.parse({ direction: 'all' })).toEqual({ direction: 'all' });
  });
});
