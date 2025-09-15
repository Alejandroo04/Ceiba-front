import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LoginService } from './login.service';

describe('LoginService', () => {
  let service: LoginService;
  let httpMock: HttpTestingController;
  const baseUrl = 'https://reqres.in/api';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LoginService]
    });
    service = TestBed.inject(LoginService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('login', () => {
    it('should send POST request with correct headers and credentials', () => {
      // Arrange
      const mockCredentials = { email: 'test@example.com', password: 'password123' };
      const mockResponse = { token: 'mock-token-123' };

      // Act
      service.login(mockCredentials).then(response => {
        // Assert
        expect(response).toEqual(mockResponse);
      });

      // Assert HTTP request
      const req = httpMock.expectOne(`${baseUrl}/login`);
      expect(req.request.method).toBe('POST');
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      expect(req.request.headers.get('x-api-key')).toBe('reqres-free-v1');
      expect(req.request.body).toEqual(mockCredentials);

      req.flush(mockResponse);
    });

    it('should handle valid credentials for eve.holt@reqres.in', () => {
      // Arrange
      const validCredentials = { email: 'eve.holt@reqres.in', password: 'cityslicka' };
      const expectedResponse = { token: 'QpwL5tke4Pnpja7X4' };

      // Act
      service.login(validCredentials).then(response => {
        // Assert
        expect(response.token).toBeDefined();
        expect(typeof response.token).toBe('string');
        expect(response.token.length).toBeGreaterThan(0);
      });

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/login`);
      req.flush(expectedResponse);
    });

    it('should handle HTTP errors gracefully', () => {
      // Arrange
      const invalidCredentials = { email: 'invalid@example.com', password: 'wrong' };
      const errorResponse = { error: 'user not found' };

      // Act & Assert
      service.login(invalidCredentials).catch(error => {
        expect(error.status).toBe(400);
        expect(error.error).toEqual(errorResponse);
      });

      const req = httpMock.expectOne(`${baseUrl}/login`);
      req.flush(errorResponse, { status: 400, statusText: 'Bad Request' });
    });

    it('should handle network errors', () => {
      // Arrange
      const credentials = { email: 'test@example.com', password: 'password' };

      // Act & Assert
      service.login(credentials).catch(error => {
        expect(error.name).toBe('HttpErrorResponse');
      });

      const req = httpMock.expectOne(`${baseUrl}/login`);
      req.error(new ErrorEvent('Network error'));
    });

    it('should send correct API key in headers', () => {
      // Arrange
      const credentials = { email: 'test@test.com', password: 'test123' };

      // Act
      service.login(credentials);

      // Assert
      const req = httpMock.expectOne(`${baseUrl}/login`);
      expect(req.request.headers.get('x-api-key')).toBe('reqres-free-v1');
      req.flush({ token: 'test-token' });
    });
  });
});
