/**
 * Pruebas unitarias adicionales para UsersService
 * Ubicación centralizada siguiendo principios SOLID
 * Patrón AAA: Arrange, Act, Assert
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { 
  UsersService, 
  User, 
  UsersResponse, 
  CreateUserRequest, 
  CreateUserResponse 
} from '../../../app/feature/users/create-user/shared/services/users/users.service';
import { UsersMockService } from '../../../../hacker-rank/test/data/users-mock.service';

describe('UsersService - Additional Tests', () => {
  let service: UsersService;
  let httpMock: HttpTestingController;
  let mockService: UsersMockService;
  const baseUrl = 'https://reqres.in/api';

  beforeEach(() => {
    // Arrange - Setup común
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UsersService]
    });
    service = TestBed.inject(UsersService);
    httpMock = TestBed.inject(HttpTestingController);
    mockService = new UsersMockService();
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getUsers() - Advanced Scenarios', () => {
    it('should include correct headers in GET request', () => {
      // Arrange & Act
      service.getUsers();

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users`);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('x-api-key')).toBe('reqres-free-v1');
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({ data: [] });
    });

    it('should handle empty users response', async () => {
      // Arrange
      const emptyResponse: UsersResponse = {
        page: 1,
        per_page: 6,
        total: 0,
        total_pages: 0,
        data: []
      };

      // Act
      const getUsersPromise = service.getUsers();

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users`);
      req.flush(emptyResponse);

      const result = await getUsersPromise;
      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
    });

    it('should handle large users dataset', async () => {
      // Arrange
      const largeUsersArray = Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        email: `user${i}@test.com`,
        first_name: `User${i}`,
        last_name: `Test${i}`,
        avatar: `https://example.com/avatar${i}.jpg`
      }));

      const largeResponse: UsersResponse = {
        page: 1,
        per_page: 100,
        total: 100,
        total_pages: 1,
        data: largeUsersArray
      };

      // Act
      const getUsersPromise = service.getUsers();

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users`);
      req.flush(largeResponse);

      const result = await getUsersPromise;
      expect(result.data.length).toBe(100);
      expect(result.total).toBe(100);
    });

    it('should handle malformed user data gracefully', async () => {
      // Arrange
      const malformedResponse = {
        page: 1,
        per_page: 6,
        total: 2,
        total_pages: 1,
        data: [
          { id: 1, email: 'test@test.com' }, // Missing names
          { first_name: 'John', last_name: 'Doe' }, // Missing id and email
          null, // Null user
          { id: 3, email: 'valid@test.com', first_name: 'Valid', last_name: 'User', avatar: 'avatar.jpg' }
        ]
      };

      // Act
      const getUsersPromise = service.getUsers();

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users`);
      req.flush(malformedResponse);

      const result = await getUsersPromise;
      expect(result.data).toBeDefined();
      expect(Array.isArray(result.data)).toBeTruthy();
    });
  });

  describe('createUser() - Advanced Scenarios', () => {
    it('should send POST request with correct headers and body', () => {
      // Arrange
      const userData: CreateUserRequest = { name: 'John Doe', job: 'Developer' };

      // Act
      service.createUser(userData);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users`);
      expect(req.request.method).toBe('POST');
      expect(req.request.headers.get('x-api-key')).toBe('reqres-free-v1');
      expect(req.request.body).toEqual(userData);
      req.flush({ name: 'John Doe', job: 'Developer', id: '123', createdAt: '2024-01-01' });
    });

    it('should handle special characters in user data', async () => {
      // Arrange
      const userData: CreateUserRequest = { 
        name: 'José María Ñuñez', 
        job: 'Senior Developer & Team Lead' 
      };

      // Act
      const createPromise = service.createUser(userData);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users`);
      expect(req.request.body).toEqual(userData);
      
      const response: CreateUserResponse = {
        name: userData.name,
        job: userData.job,
        id: '456',
        createdAt: '2024-01-01T10:00:00Z'
      };
      req.flush(response);

      const result = await createPromise;
      expect(result.name).toBe(userData.name);
      expect(result.job).toBe(userData.job);
    });

    it('should handle very long user data', async () => {
      // Arrange
      const userData: CreateUserRequest = { 
        name: 'A'.repeat(200), 
        job: 'B'.repeat(300) 
      };

      // Act
      const createPromise = service.createUser(userData);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users`);
      req.flush({ ...userData, id: '789', createdAt: '2024-01-01' });

      const result = await createPromise;
      expect(result.name).toBe(userData.name);
      expect(result.job).toBe(userData.job);
    });

    it('should handle empty fields in user data', () => {
      // Arrange
      const userData: CreateUserRequest = { name: '', job: '' };

      // Act
      service.createUser(userData);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users`);
      expect(req.request.body).toEqual(userData);
      req.flush({ name: '', job: '', id: '000', createdAt: '2024-01-01' });
    });
  });

  describe('deleteUserForIndex() - Advanced Scenarios', () => {
    it('should send DELETE request with correct headers and URL', () => {
      // Arrange
      const userIndex = 2; // Should translate to userId 3

      // Act
      service.deleteUserForIndex(userIndex);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users/3`);
      expect(req.request.method).toBe('DELETE');
      expect(req.request.headers.get('x-api-key')).toBe('reqres-free-v1');
      req.flush({});
    });

    it('should handle index 0 correctly', () => {
      // Arrange
      const userIndex = 0; // Should translate to userId 1

      // Act
      service.deleteUserForIndex(userIndex);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush({});
    });

    it('should handle large indices', () => {
      // Arrange
      const userIndex = 999; // Should translate to userId 1000

      // Act
      service.deleteUserForIndex(userIndex);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users/1000`);
      expect(req.request.method).toBe('DELETE');
      req.flush({});
    });

    it('should handle 404 Not Found for non-existent user', () => {
      // Arrange
      const userIndex = 999;

      // Act & Assert
      service.deleteUserForIndex(userIndex).catch(error => {
        expect(error.status).toBe(404);
      });

      const req = httpMock.expectOne(`${baseUrl}/users/1000`);
      req.flush({}, { status: 404, statusText: 'Not Found' });
    });
  });

  describe('Error Handling Across All Methods', () => {
    it('should handle network errors in getUsers', () => {
      // Arrange & Act
      service.getUsers().catch(error => {
        // Assert
        expect(error.name).toBe('HttpErrorResponse');
      });

      const req = httpMock.expectOne(`${baseUrl}/users`);
      req.error(new ErrorEvent('Network error'));
    });

    it('should handle 500 server error in createUser', () => {
      // Arrange
      const userData: CreateUserRequest = { name: 'Test', job: 'Tester' };

      // Act & Assert
      service.createUser(userData).catch(error => {
        expect(error.status).toBe(500);
      });

      const req = httpMock.expectOne(`${baseUrl}/users`);
      req.flush({}, { status: 500, statusText: 'Internal Server Error' });
    });

    it('should handle timeout in deleteUser', () => {
      // Arrange
      const userIndex = 1;

      // Act & Assert
      service.deleteUserForIndex(userIndex).catch(error => {
        expect(error.name).toBe('HttpErrorResponse');
      });

      const req = httpMock.expectOne(`${baseUrl}/users/2`);
      req.error(new ErrorEvent('Timeout'));
    });
  });

  describe('Integration with Mock Service', () => {
    it('should have compatible interface with mock service', async () => {
      // Arrange
      const mockUsersData = await mockService.getUsers();
      const mockCreateData = await mockService.createUser();

      // Act & Assert
      expect(mockUsersData.data).toBeDefined();
      expect(Array.isArray(mockUsersData.data)).toBeTruthy();
      expect(mockCreateData.id).toBeDefined();
      expect(mockCreateData.name).toBeDefined();
      expect(mockCreateData.job).toBeDefined();
    });

    it('should return data structure compatible with mock', async () => {
      // Arrange
      const mockResponse = await mockService.getUsers();

      // Act
      const getUsersPromise = service.getUsers();

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/users`);
      req.flush(mockResponse);

      const result = await getUsersPromise;
      expect(result).toEqual(mockResponse);
    });
  });

  describe('Performance and Concurrency', () => {
    it('should handle multiple concurrent requests', () => {
      // Arrange & Act
      service.getUsers();
      service.createUser({ name: 'User1', job: 'Job1' });
      service.deleteUserForIndex(1);

      // Assert - Handle multiple requests to same URL pattern
      const requests = httpMock.match(req => req.url.includes('/users'));
      expect(requests.length).toBe(3);

      const getUsersReq = requests.find(req => req.request.method === 'GET');
      const createUserReq = requests.find(req => req.request.method === 'POST');
      const deleteUserReq = requests.find(req => req.request.method === 'DELETE');

      expect(getUsersReq?.request.method).toBe('GET');
      expect(createUserReq?.request.method).toBe('POST');
      expect(deleteUserReq?.request.method).toBe('DELETE');

      // Respond to each request
      getUsersReq?.flush({ data: [] });
      createUserReq?.flush({ name: 'User1', job: 'Job1', id: '123', createdAt: '2024-01-01' });
      deleteUserReq?.flush({});
    });
  });
});