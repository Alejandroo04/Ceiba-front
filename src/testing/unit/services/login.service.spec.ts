/**
 * Pruebas unitarias adicionales para LoginService
 * Ubicación centralizada siguiendo principios SOLID
 * Patrón AAA: Arrange, Act, Assert
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LoginService } from '../../../app/feature/login/shared/services/login/login.service';
import { LoginMockService } from '../../../../hacker-rank/test/data/login-mock.service';

describe('LoginService - Additional Tests', () => {
  let service: LoginService;
  let httpMock: HttpTestingController;
  let mockService: LoginMockService;
  const baseUrl = 'https://reqres.in/api';

  beforeEach(() => {
    // Arrange - Setup común
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LoginService]
    });
    service = TestBed.inject(LoginService);
    httpMock = TestBed.inject(HttpTestingController);
    mockService = new LoginMockService();
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('HTTP Headers and Authentication', () => {
    it('should include correct API key in request headers', () => {
      // Arrange
      const credentials = { email: 'test@example.com', password: 'password123' };

      // Act
      service.login(credentials);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/login`);
      expect(req.request.headers.get('x-api-key')).toBe('reqres-free-v1');
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({ token: 'test-token' });
    });

    it('should send POST request with correct method', () => {
      // Arrange
      const credentials = { email: 'user@test.com', password: 'pass123' };

      // Act
      service.login(credentials);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/login`);
      expect(req.request.method).toBe('POST');
      req.flush({ token: 'mock-token' });
    });

    it('should send credentials in request body', () => {
      // Arrange
      const credentials = { email: 'test@domain.com', password: 'secretpass' };

      // Act
      service.login(credentials);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/login`);
      expect(req.request.body).toEqual(credentials);
      req.flush({ token: 'response-token' });
    });
  });

  describe('Error Handling Scenarios', () => {
    it('should handle 400 Bad Request error', async () => {
      // Arrange
      const invalidCredentials = { email: 'wrong@email.com', password: 'wrong' };
      const errorResponse = { error: 'user not found' };

      // Act & Assert
      service.login(invalidCredentials).catch(error => {
        expect(error.status).toBe(400);
        expect(error.error).toEqual(errorResponse);
      });

      const req = httpMock.expectOne(`${baseUrl}/login`);
      req.flush(errorResponse, { status: 400, statusText: 'Bad Request' });
    });

    it('should handle 401 Unauthorized error', async () => {
      // Arrange
      const credentials = { email: 'user@test.com', password: 'wrongpass' };

      // Act & Assert
      service.login(credentials).catch(error => {
        expect(error.status).toBe(401);
      });

      const req = httpMock.expectOne(`${baseUrl}/login`);
      req.flush({}, { status: 401, statusText: 'Unauthorized' });
    });

    it('should handle 500 Internal Server Error', async () => {
      // Arrange
      const credentials = { email: 'test@test.com', password: 'test123' };

      // Act & Assert
      service.login(credentials).catch(error => {
        expect(error.status).toBe(500);
      });

      const req = httpMock.expectOne(`${baseUrl}/login`);
      req.flush({}, { status: 500, statusText: 'Internal Server Error' });
    });

    it('should handle network timeout', () => {
      // Arrange
      const credentials = { email: 'test@test.com', password: 'test123' };

      // Act
      service.login(credentials).catch(error => {
        // Assert
        expect(error.name).toBe('HttpErrorResponse');
      });

      const req = httpMock.expectOne(`${baseUrl}/login`);
      req.error(new ErrorEvent('timeout'));
    });
  });

  describe('Input Validation and Security', () => {
    it('should handle empty email field', () => {
      // Arrange
      const credentials = { email: '', password: 'password123' };

      // Act
      service.login(credentials);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/login`);
      expect(req.request.body.email).toBe('');
      req.flush({ token: 'test-token' });
    });

    it('should handle empty password field', () => {
      // Arrange
      const credentials = { email: 'test@test.com', password: '' };

      // Act
      service.login(credentials);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/login`);
      expect(req.request.body.password).toBe('');
      req.flush({ token: 'test-token' });
    });

    it('should handle special characters in credentials', () => {
      // Arrange
      const credentials = { 
        email: 'test+special@domain.co.uk', 
        password: 'P@ssw0rd!#$%' 
      };

      // Act
      service.login(credentials);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/login`);
      expect(req.request.body).toEqual(credentials);
      req.flush({ token: 'special-token' });
    });

    it('should handle very long credentials', () => {
      // Arrange
      const credentials = { 
        email: 'a'.repeat(100) + '@domain.com', 
        password: 'x'.repeat(200) 
      };

      // Act
      service.login(credentials);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/login`);
      expect(req.request.body).toEqual(credentials);
      req.flush({ token: 'long-token' });
    });
  });

  describe('Response Handling', () => {
    it('should return token from successful response', async () => {
      // Arrange
      const credentials = { email: 'eve.holt@reqres.in', password: 'cityslicka' };
      const expectedToken = 'QpwL5tke4Pnpja7X4';

      // Act
      const loginPromise = service.login(credentials);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/login`);
      req.flush({ token: expectedToken });

      const result = await loginPromise;
      expect(result.token).toBe(expectedToken);
    });

    it('should handle response with additional fields', async () => {
      // Arrange
      const credentials = { email: 'test@test.com', password: 'test123' };
      const response = { 
        token: 'abc123',
        user: { id: 1, email: 'test@test.com' },
        expires: '2024-12-31'
      };

      // Act
      const loginPromise = service.login(credentials);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/login`);
      req.flush(response);

      const result = await loginPromise;
      expect(result.token).toBe('abc123');
      expect(result).toEqual(response);
    });

    it('should handle malformed JSON response', () => {
      // Arrange
      const credentials = { email: 'test@test.com', password: 'test123' };

      // Act & Assert
      service.login(credentials).catch(error => {
        expect(error.name).toBe('HttpErrorResponse');
      });

      const req = httpMock.expectOne(`${baseUrl}/login`);
      req.error(new ErrorEvent('Invalid JSON'));
    });
  });

  describe('Integration with Mock Service', () => {
    it('should match mock service behavior for valid credentials', async () => {
      // Arrange
      const validCredentials = { email: 'eve.holt@reqres.in', password: 'cityslicka' };

      // Act
      const mockResult = await mockService.login(validCredentials);

      // Assert - Verify our service should behave similarly
      expect(mockResult.token).toBe('QpwL5tke4Pnpja7X4');
      expect(typeof mockResult.token).toBe('string');
      expect(mockResult.token.length).toBeGreaterThan(0);
    });

    it('should be compatible with mock service interface', () => {
      // Arrange & Act
      const serviceMethod = service.login;
      const mockMethod = mockService.login;

      // Assert - Both should have same signature
      expect(typeof serviceMethod).toBe('function');
      expect(typeof mockMethod).toBe('function');
      expect(serviceMethod.length).toBe(mockMethod.length); // Same number of parameters
    });
  });

  describe('Concurrent Requests', () => {
    it('should handle multiple simultaneous login requests', () => {
      // Arrange
      const credentials1 = { email: 'user1@test.com', password: 'pass1' };
      const credentials2 = { email: 'user2@test.com', password: 'pass2' };

      // Act
      service.login(credentials1);
      service.login(credentials2);

      // Assert
      const reqs = httpMock.match(`${baseUrl}/login`);
      expect(reqs.length).toBe(2);
      
      reqs[0].flush({ token: 'token1' });
      reqs[1].flush({ token: 'token2' });
    });
  });
});