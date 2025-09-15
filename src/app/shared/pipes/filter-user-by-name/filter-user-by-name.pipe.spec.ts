import { FilterUserByNamePipe } from './filter-user-by-name.pipe';
import { UsersMockService } from '../../../../../hacker-rank/test/data/users-mock.service';

describe('FilterUserByNamePipe', () => {
  let pipe: FilterUserByNamePipe;
  let mockUsersData: any[];

  beforeEach(async () => {
    pipe = new FilterUserByNamePipe();
    // Usar los datos del mock existente
    const mockService = new UsersMockService();
    const mockResponse = await mockService.getUsers();
    mockUsersData = mockResponse.data;
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  describe('Filter functionality', () => {
    it('should return all users when search term is empty', () => {
      // Arrange
      const searchTerm = '';
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result).toEqual(mockUsersData);
      expect(result.length).toBe(6);
    });

    it('should return all users when search term is null', () => {
      // Arrange
      const searchTerm = null;
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result).toEqual(mockUsersData);
    });

    it('should return all users when search term is undefined', () => {
      // Arrange
      const searchTerm = undefined;
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result).toEqual(mockUsersData);
    });

    it('should return all users when search term has less than 3 characters', () => {
      // Arrange
      const searchTerm = 'Ge'; // 2 characters
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result).toEqual(mockUsersData);
      expect(result.length).toBe(6);
    });

    it('should filter users by first name correctly', () => {
      // Arrange
      const searchTerm = 'George'; // Should match George Bluth
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].first_name).toBe('George');
      expect(result[0].last_name).toBe('Bluth');
    });

    it('should filter users by partial name case-insensitive', () => {
      // Arrange
      const searchTerm = 'janet'; // lowercase, should match Janet
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].first_name).toBe('Janet');
    });

    it('should filter users by last name', () => {
      // Arrange
      const searchTerm = 'Wong'; // Should match Emma Wong
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].first_name).toBe('Emma');
      expect(result[0].last_name).toBe('Wong');
    });

    it('should return empty array when no users match search term', () => {
      // Arrange
      const searchTerm = 'NonExistentName';
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result).toEqual([]);
      expect(result.length).toBe(0);
    });

    it('should handle search with spaces correctly', () => {
      // Arrange
      const searchTerm = ' George '; // with spaces
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].first_name).toBe('George');
    });

    it('should filter by partial match in middle of name', () => {
      // Arrange
      const searchTerm = 'harle'; // Should match Charles
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].first_name).toBe('Charles');
    });

    it('should handle special characters in search term', () => {
      // Arrange
      const searchTerm = 'Ge@rge'; // with special character
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result).toEqual([]);
    });

    it('should handle empty users array', () => {
      // Arrange
      const emptyUsers: any[] = [];
      const searchTerm = 'George';
      
      // Act
      const result = pipe.transform(emptyUsers, searchTerm);
      
      // Assert
      expect(result).toEqual([]);
    });

    it('should handle null users array', () => {
      // Arrange
      const nullUsers = null;
      const searchTerm = 'George';
      
      // Act
      const result = pipe.transform(nullUsers, searchTerm);
      
      // Assert
      expect(result).toEqual([]);
    });

    it('should be case insensitive for mixed case search', () => {
      // Arrange
      const searchTerm = 'EvE'; // mixed case
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].first_name).toBe('Eve');
    });

    it('should filter by full name match', () => {
      // Arrange
      const searchTerm = 'Tracey Ramos'; // full name
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result.length).toBe(1);
      expect(result[0].first_name).toBe('Tracey');
      expect(result[0].last_name).toBe('Ramos');
    });
  });

  describe('Edge cases', () => {
    it('should handle numeric search terms', () => {
      // Arrange
      const searchTerm = '123';
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result).toEqual([]);
    });

    it('should handle very long search terms', () => {
      // Arrange
      const searchTerm = 'VeryLongSearchTermThatWillNotMatchAnyUser';
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result).toEqual([]);
    });

    it('should handle search term with only spaces', () => {
      // Arrange
      const searchTerm = '   '; // only spaces
      
      // Act
      const result = pipe.transform(mockUsersData, searchTerm);
      
      // Assert
      expect(result).toEqual(mockUsersData); // Should return all as trimmed length is 0
    });
  });
});
