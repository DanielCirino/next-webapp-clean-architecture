import { describe, it, expect } from 'vitest';
import { snakeToCamel, camelToSnake } from '@/lib/utils/case-converter';

describe('case-converter', () => {
  describe('snakeToCamel', () => {
    it('should convert simple snake_case to camelCase', () => {
      const input = { user_name: 'John', email_address: 'john@example.com' };
      const result = snakeToCamel(input);
      expect(result).toEqual({ userName: 'John', emailAddress: 'john@example.com' });
    });

    it('should convert nested objects', () => {
      const input = {
        user_id: '123',
        user_profile: {
          first_name: 'John',
          last_name: 'Doe',
        },
      };
      const result = snakeToCamel(input);
      expect(result).toEqual({
        userId: '123',
        userProfile: {
          firstName: 'John',
          lastName: 'Doe',
        },
      });
    });

    it('should convert arrays', () => {
      const input = {
        items: [
          { item_id: '1', item_name: 'Item 1' },
          { item_id: '2', item_name: 'Item 2' },
        ],
      };
      const result = snakeToCamel(input);
      expect(result).toEqual({
        items: [
          { itemId: '1', itemName: 'Item 1' },
          { itemId: '2', itemName: 'Item 2' },
        ],
      });
    });

    it('should handle null and undefined', () => {
      expect(snakeToCamel(null)).toBeNull();
      expect(snakeToCamel(undefined)).toBeUndefined();
    });

    it('should preserve primitive values', () => {
      expect(snakeToCamel('string')).toBe('string');
      expect(snakeToCamel(123)).toBe(123);
      expect(snakeToCamel(true)).toBe(true);
    });
  });

  describe('camelToSnake', () => {
    it('should convert simple camelCase to snake_case', () => {
      const input = { userName: 'John', emailAddress: 'john@example.com' };
      const result = camelToSnake(input);
      expect(result).toEqual({ user_name: 'John', email_address: 'john@example.com' });
    });

    it('should convert nested objects', () => {
      const input = {
        userId: '123',
        userProfile: {
          firstName: 'John',
          lastName: 'Doe',
        },
      };
      const result = camelToSnake(input);
      expect(result).toEqual({
        user_id: '123',
        user_profile: {
          first_name: 'John',
          last_name: 'Doe',
        },
      });
    });

    it('should convert arrays', () => {
      const input = {
        items: [
          { itemId: '1', itemName: 'Item 1' },
          { itemId: '2', itemName: 'Item 2' },
        ],
      };
      const result = camelToSnake(input);
      expect(result).toEqual({
        items: [
          { item_id: '1', item_name: 'Item 1' },
          { item_id: '2', item_name: 'Item 2' },
        ],
      });
    });

    it('should handle null and undefined', () => {
      expect(camelToSnake(null)).toBeNull();
      expect(camelToSnake(undefined)).toBeUndefined();
    });

    it('should preserve primitive values', () => {
      expect(camelToSnake('string')).toBe('string');
      expect(camelToSnake(123)).toBe(123);
      expect(camelToSnake(true)).toBe(true);
    });
  });
});
