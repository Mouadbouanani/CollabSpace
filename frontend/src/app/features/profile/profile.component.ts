import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../shared/models/user';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  user: User | null = null;
  loading = true;
  editing = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    this.profileForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]]
    });
  }

  ngOnInit(): void {
    this.user = this.authService.currentUserValue;
    if (this.user) {
      this.profileForm.patchValue({
        fullName: this.user.fullName,
        username: this.user.username,
        email: this.user.email
      });
      this.loading = false;
    } else {
      this.loading = false;
      this.snackBar.open('Utilisateur non connecté', 'Fermer', { duration: 3000 });
    }
  }

  toggleEditing(): void {
    this.editing = !this.editing;
    if (this.editing && this.user) {
      // Populate form with current values when entering edit mode
      this.profileForm.patchValue({
        fullName: this.user.fullName,
        username: this.user.username,
        email: this.user.email
      });
    }
  }

  onSubmit(): void {
    if (this.profileForm.invalid || !this.user) {
      return;
    }

    const updatedUserData = {
      ...this.profileForm.value
    };

    // Call the API to update the user profile
    this.authService.updateUserProfile(this.user.id, updatedUserData).subscribe({
      next: (updatedUser) => {
        this.user = updatedUser;
        this.editing = false;

        this.snackBar.open('Profil mis à jour avec succès', 'Fermer', { duration: 3000 });
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du profil', error);
        this.snackBar.open('Erreur lors de la mise à jour du profil', 'Fermer', { duration: 3000 });
      }
    });
  }

  onCancel(): void {
    this.editing = false;
    if (this.user) {
      // Reset form to current values
      this.profileForm.patchValue({
        fullName: this.user.fullName,
        username: this.user.username,
        email: this.user.email
      });
    }
  }

  changePassword(): void {
    // In a real implementation, this would open a password change dialog
    this.snackBar.open('Fonctionnalité de changement de mot de passe bientôt disponible', 'Fermer', { duration: 3000 });
  }
}