import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private readonly baseUrl = 'https://reqres.in/api';

  constructor(private readonly http: HttpClient) {}

  /**
  * El nombre de este metodo no debería ser cambiado, pero de ser necesario podrías cambiar la firma
   * */
  public async login(credentials: { email: string; password: string }): Promise<{ token: string }> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'x-api-key': 'reqres-free-v1'  // API Key requerida por reqres.in
    });
    
    return await this.http.post<{ token: string }>(
      `${this.baseUrl}/login`, 
      credentials,
      { headers }
    ).toPromise();
  }
}
