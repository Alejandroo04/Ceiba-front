/**
 * Pruebas unitarias adicionales para FilterUserByNamePipe
 * Ubicación centralizada siguiendo principios SOLID
 * Patrón AAA: Arrange, Act, Assert
 */

import { FilterUserByNamePipe } from '../../../app/shared/pipes/filter-user-by-name/filter-user-by-name.pipe';
import { UsersMockService } from '../../../../hacker-rank/test/data/users-mock.service';

describe('FilterUserByNamePipe - Additional Tests', () => {
  let pipe: FilterUserByNamePipe;
  let mockUsersData: any[];

  beforeEach(async () => {
    // Arrange - Setup común
    pipe = new FilterUserByNamePipe();
    const mockService = new UsersMockService();
    const mockResponse = await mockService.getUsers();
    mockUsersData = mockResponse.data;
  });

  describe('Core Filtering Logic', () => {
    it('should filter users by first name case-insensitive', () => {
      // Arrange
      const searchTerm = 'george';
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].first_name.toLowerCase()).toContain(searchTerm);
    });

    it('should filter users by last name case-insensitive', () => {
      // Arrange
      const searchTerm = 'bluth';
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].last_name.toLowerCase()).toContain(searchTerm);
    });

    it('should filter by partial match in full name', () => {
      // Arrange
      const searchTerm = 'Eve Holt';
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(`${result[0].first_name} ${result[0].last_name}`).toContain('Eve Holt');
    });
  });

  describe('Edge Cases and Boundary Conditions', () => {
    it('should handle null input array', () => {
      // Arrange
      const nullUsers = null;
      const searchTerm = 'test';
      
      // Act
      const result = pipe.transform(nullUsers, searchTerm);
      
      // Assert
      expect(result).toEqual([]);
    });

    it('should handle undefined input array', () => {
      // Arrange
      const undefinedUsers = undefined;
      const searchTerm = 'test';
      
      // Act
      const result = pipe.transform(undefinedUsers, searchTerm);
      
      // Assert
      expect(result).toEqual([]);
    });

    it('should return all users when search term is exactly 2 characters', () => {
      // Arrange
      const searchTerm = 'Ge'; // Exactly 2 chars
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result).toEqual(mockUsersData);
      expect(result.length).toBe(6);
    });

    it('should filter when search term is exactly 3 characters', () => {
      // Arrange
      const searchTerm = 'Geo'; // Exactly 3 chars
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].first_name).toBe('George');
    });
  });

  describe('Performance and Data Integrity', () => {
    it('should not modify original array', () => {
      // Arrange
      const originalLength = mockUsersData.length;
      const searchTerm = 'George';
      const originalFirstUser = { ...mockUsersData[0] };
      
      // Act
      pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(mockUsersData.length).toBe(originalLength);
      expect(mockUsersData[0]).toEqual(originalFirstUser);
    });

    it('should handle large search terms efficiently', () => {
      // Arrange
      const longSearchTerm = 'A'.repeat(1000);
      
      // Act
      const startTime = performance.now();
      const result = pipe.transform(mockUsersData, longSearchTerm);
      const endTime = performance.now();
      
      // Assert
      expect(result).toEqual([]);
      expect(endTime - startTime).toBeLessThan(100); // Should be fast
    });

    it('should handle special unicode characters', () => {
      // Arrange
      const searchTerm = 'Géorge'; // With accent
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result).toEqual([]);
    });
  });

  describe('Business Logic Validation', () => {
    it('should respect minimum character requirement', () => {
      // Arrange
      const shortTerms = ['', 'A', 'AB'];
      
      shortTerms.forEach(term => {
        // Act
        const result = pipe.transform(mockUsersData, term);
        
        // Assert
        expect(result).toEqual(mockUsersData);
      });
    });

    it('should handle whitespace correctly', () => {
      // Arrange
      const searchTermWithSpaces = '  George  ';
      
      // Act
      const result = pipe.transform(mockUsersData, searchTermWithSpaces);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].first_name).toBe('George');
    });

    it('should match multiple users when applicable', () => {
      // Arrange - Assuming we have multiple users with similar names
      const searchTerm = 'e'; // Should match Eve, George, etc.
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBeGreaterThan(0);
      result.forEach(user => {
        const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
        expect(fullName).toContain('e');
      });
    });
  });

  describe('Data Type Safety', () => {
    it('should handle users with missing first_name property', () => {
      // Arrange
      const usersWithMissingData = [
        { id: 1, last_name: 'Test', email: 'test@test.com' },
        ...mockUsersData
      ];
      const searchTerm = 'Test';
      
      // Act
      const result = pipe.transform(usersWithMissingData, searchTerm);
      
      // Assert - Should not crash and should handle gracefully
      expect(Array.isArray(result)).toBeTruthy();
    });

    it('should handle users with null name properties', () => {
      // Arrange
      const usersWithNullData = [
        { id: 1, first_name: null, last_name: null, email: 'test@test.com' },
        ...mockUsersData
      ];
      const searchTerm = 'George';
      
      // Act
      const result = pipe.transform(usersWithNullData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].first_name).toBe('George');
    });
  });
});