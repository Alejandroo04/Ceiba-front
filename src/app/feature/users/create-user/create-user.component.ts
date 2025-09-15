import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UsersService } from './shared/services/users/users.service';

@Component({
  selector: 'app-create-user',
  templateUrl: './create-user.component.html',
  styleUrls: ['./create-user.component.scss'],
})
export class CreateUserComponent implements OnInit {
  public createUserForm: FormGroup;
  public isCreating = false;
  public showSuccessMessage = false;

  constructor(
    private readonly router: Router,
    private readonly formBuilder: FormBuilder,
    private readonly usersService: UsersService
  ) {
    this.createUserForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      job: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  ngOnInit(): void {
    // Marcar campos como touched para mostrar errores iniciales si están vacíos
    this.createUserForm.markAllAsTouched();
  }

  public async onCreateUser(): Promise<void> {
    if (this.createUserForm.invalid) {
      this.createUserForm.markAllAsTouched();
      return;
    }

    this.isCreating = true;

    try {
      const userData = this.createUserForm.value;
      console.log('Enviando datos:', userData);
      
      const response = await this.usersService.createUser(userData);
      console.log('Respuesta de la API:', response);
      
      // Mostrar mensaje de éxito
      this.showSuccessMessage = true;
      
      // Mostrar alerta con el nombre del usuario creado
      alert(`Usuario ${response.name} creado exitosamente con ID: ${response.id}`);
      
      // Redirigir inmediatamente (reqres.in es una API fake, el usuario no se guardará realmente)
      this.redirectToListUsers();
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Error creating user. Please try again.');
    } finally {
      this.isCreating = false;
    }
  }

  public get nameErrors(): string | null {
    const nameControl = this.createUserForm.get('name');
    if (nameControl && nameControl.invalid && nameControl.touched) {
      if (nameControl.errors && nameControl.errors['required']) {
        return 'Name is required';
      }
      if (nameControl.errors && nameControl.errors['minlength']) {
        return 'Name must have at least 2 characters';
      }
    }
    return null;
  }

  public get jobErrors(): string | null {
    const jobControl = this.createUserForm.get('job');
    if (jobControl && jobControl.invalid && jobControl.touched) {
      if (jobControl.errors && jobControl.errors['required']) {
        return 'Job is required';
      }
      if (jobControl.errors && jobControl.errors['minlength']) {
        return 'Job must have at least 2 characters';
      }
    }
    return null;
  }

  /**
   * Este método no se puede modificar
   * */
  public redirectToListUsers(): void {
    this.router.navigateByUrl('/users/list');
  }
}
