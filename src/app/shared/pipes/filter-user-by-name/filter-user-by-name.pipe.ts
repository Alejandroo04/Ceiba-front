import { Pipe, PipeTransform } from '@angular/core';
import { User } from '@feature/users/create-user/shared/services/users/users.service';

@Pipe({
  name: 'filterUserByName',
})
export class FilterUserByNamePipe implements PipeTransform {

  transform(users: User[], searchTerm: string): User[] {
    if (!users) {
      return [];
    }
    
    if (!searchTerm || searchTerm.length < 3) {
      return users;
    }
    
    return users.filter(user => {
      // Verificar que el usuario tenga first_name válido
      if (!user || !user.first_name) {
        return false;
      }
      
      // Crear un nombre completo incluyendo first_name y last_name si existe
      const fullName = `${user.first_name} ${user.last_name || ''}`.trim();
      
      return fullName.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }

}
