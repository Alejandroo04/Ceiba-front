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

  constructor(
    private readonly router: Router,
    private readonly formBuilder: FormBuilder,
    private readonly usersService: UsersService
  ) {
    this.createUserForm = this.formBuilder.group({
      name: ['', [Validators.required]],
      job: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    // Marcar todos los campos como touched para mostrar errores desde el inicio
    this.createUserForm.markAllAsTouched();
  }

  public async onCreateUser(): Promise<void> {
    if (this.createUserForm.invalid) {
      this.createUserForm.markAllAsTouched();
      return;
    }

    try {
      const userData = this.createUserForm.value;
      const response = await this.usersService.createUser(userData);
      
      // Mostrar alerta con el nombre del usuario creado
      alert(`User ${response.name} created successfully`);
      
      // Redirigir al listado de usuarios
      this.redirectToListUsers();
    } catch (error) {
      console.error('Error creating user:', error);
    }
  }

  public get nameErrors(): string | null {
    const nameControl = this.createUserForm.get('name');
    if (nameControl && nameControl.invalid && nameControl.touched) {
      if (nameControl.errors && nameControl.errors['required']) {
        return 'Name is required';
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
