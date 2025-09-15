import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  avatar: string;
}

export interface UsersResponse {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  data: User[];
}

export interface CreateUserRequest {
  name: string;
  job: string;
}

export interface CreateUserResponse {
  name: string;
  job: string;
  id: string;
  createdAt: string;
}

/**
 * El nombre de las clases o métodos no se pueden cambiar
 * */
@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly baseUrl = 'https://reqres.in/api';

  constructor(private readonly http: HttpClient) {}
  
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'x-api-key': 'reqres-free-v1'  // API Key requerida por reqres.in
    });
  }
  
  async getUsers(): Promise<UsersResponse> {
    return await this.http.get<UsersResponse>(`${this.baseUrl}/users`, { headers: this.getHeaders() }).toPromise();
  }

  async createUser(userData: CreateUserRequest): Promise<CreateUserResponse> {
    console.log('Creando usuario con datos:', userData);
    const response = await this.http.post<CreateUserResponse>(`${this.baseUrl}/users`, userData, { headers: this.getHeaders() }).toPromise();
    console.log('Respuesta del servidor:', response);
    return response;
  }

  async deleteUserForIndex(index: number): Promise<any> {
    // En reqres.in, el delete siempre retorna status 204, usamos el id + 1 como en mock
    const userId = index + 1;
    return await this.http.delete(`${this.baseUrl}/users/${userId}`, { headers: this.getHeaders() }).toPromise();
  }
}
