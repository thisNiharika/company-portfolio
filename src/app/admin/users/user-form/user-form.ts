import {
  Component,
  OnInit,
  ChangeDetectorRef,
  NgZone,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { finalize } from 'rxjs';

import { AuthService } from '../../../core/auth/auth.service';
import { UserService } from '../../../core/services/user';
import { PortfolioFilterService } from '../../../core/services/portfolio-filter.service';

import {
  User,
  UserRole,
  UserDefaultFilters,
  CreateUserPayload,
  UpdateUserPayload
} from '../../../core/models/user';

import { PortfolioProjectRecord } from '../../../core/services/portfolio-filter.service';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './user-form.html',
  styleUrl: './user-form.css'
})
export class UserFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ngZone = inject(NgZone);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);

  private readonly portfolioFilterService =
    inject(PortfolioFilterService);

  isEditMode = false;
  isLoading = false;
  isSaving = false;

  userId: string | null = null;
  errorMessage = '';
  filterOptionsError = '';

  actorRole: UserRole | null = null;

  allowedRoles: UserRole[] = [];

  filterOptions: UserDefaultFilters = {
    years: [],
    domains: [],
    clients: [],
    locations: [],
    technologies: []
  };

  selectedFilters: UserDefaultFilters = {
    years: [],
    domains: [],
    clients: [],
    locations: [],
    technologies: []
  };

  userForm = this.fb.nonNullable.group({
    username: this.fb.nonNullable.control(
      '',
      [
        Validators.required,
        Validators.maxLength(120)
      ]
    ),

    password: this.fb.nonNullable.control(''),

    role: this.fb.nonNullable.control<UserRole>(
      'viewer',
      Validators.required
    ),

    isActive: this.fb.nonNullable.control(true),

    expiryDate: this.fb.nonNullable.control('')
  });

  ngOnInit(): void {
    this.actorRole = this.authService.getCurrentRole();

    // Only Admin and Editor can open this page.
    if (
      !this.actorRole ||
      this.actorRole === 'viewer'
    ) {
      void this.router.navigate(['/admin/projects']);
      return;
    }

    // Admin can create all roles.
    // Editor can create Viewer only.
    this.allowedRoles =
      this.actorRole === 'admin'
        ? ['admin', 'editor', 'viewer']
        : ['viewer'];

    this.userId = this.route.snapshot.paramMap.get('id');

    if (this.userId) {
      this.isEditMode = true;

      this.userForm.controls.password.setValidators([
        Validators.minLength(8)
      ]);

      this.loadUser();
    } else {
      this.userForm.controls.password.setValidators([
        Validators.required,
        Validators.minLength(8)
      ]);
    }

    this.userForm.controls.password.updateValueAndValidity();

    this.loadFilterOptions();
  }

  get showViewerSettings(): boolean {
    return this.userForm.controls.role.value === 'viewer';
  }

  get minExpiryDate(): string {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  getRoleLabel(role: UserRole): string {
    return role.charAt(0).toUpperCase() + role.slice(1);
  }

  // ==================================================
  // LOAD FILTER OPTIONS FROM EXISTING PROJECTS
  // ==================================================

  loadFilterOptions(): void {
    this.filterOptionsError = '';

    this.portfolioFilterService
      .loadProjects()
      .subscribe({
        next: (projects: PortfolioProjectRecord[]) => {
          this.ngZone.run(() => {
            this.filterOptions = {
              years:
                this.portfolioFilterService.getUniqueYears(projects),

              domains:
                this.portfolioFilterService.getUniqueDomains(projects),

              clients:
                this.portfolioFilterService.getUniqueClients(projects),

              locations:
                this.portfolioFilterService.getUniqueLocations(projects),

              technologies:
                this.portfolioFilterService.getUniqueTechnologies(projects)
            };

            this.cdr.detectChanges();
          });
        },

        error: (error: unknown) => {
          console.error('Failed to load filter options:', error);

          this.ngZone.run(() => {
            this.filterOptionsError =
              'Unable to load portfolio filter options. You can still create the Viewer without default filters.';

            this.cdr.detectChanges();
          });
        }
      });
  }

  // ==================================================
  // ROLE CHANGE
  // ==================================================

  onRoleChange(): void {
    if (this.userForm.controls.role.value !== 'viewer') {
      this.selectedFilters = this.emptyFilters();

      this.userForm.controls.expiryDate.setValue('');
    }
  }

  // ==================================================
  // FILTER SELECTION
  // ==================================================

  toggleYear(year: number, event: Event): void {
    const checked =
      (event.target as HTMLInputElement).checked;

    const current = this.selectedFilters.years;

    this.selectedFilters = {
      ...this.selectedFilters,

      years: checked
        ? [...current, year]
        : current.filter(item => item !== year)
    };
  }

  toggleStringFilter(
    key: 'domains' | 'clients' | 'locations' | 'technologies',
    value: string,
    event: Event
  ): void {
    const checked =
      (event.target as HTMLInputElement).checked;

    const current = this.selectedFilters[key];

    this.selectedFilters = {
      ...this.selectedFilters,

      [key]: checked
        ? [...current, value]
        : current.filter(item => item !== value)
    };
  }

  clearDefaultFilters(): void {
    this.selectedFilters = this.emptyFilters();
  }

  private emptyFilters(): UserDefaultFilters {
    return {
      years: [],
      domains: [],
      clients: [],
      locations: [],
      technologies: []
    };
  }

  private copySelectedFilters(): UserDefaultFilters {
    return {
      years: [...this.selectedFilters.years],
      domains: [...this.selectedFilters.domains],
      clients: [...this.selectedFilters.clients],
      locations: [...this.selectedFilters.locations],
      technologies: [...this.selectedFilters.technologies]
    };
  }

  // ==================================================
  // LOAD USER FOR EDITING
  // ==================================================

  loadUser(): void {
    if (!this.userId) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.userService
      .getUserById(this.userId)
      .pipe(
        finalize(() => {
          this.ngZone.run(() => {
            this.isLoading = false;
            this.cdr.detectChanges();
          });
        })
      )
      .subscribe({
        next: (user: User) => {
          this.ngZone.run(() => {
            this.userForm.patchValue({
              username: user.username,
              role: user.role,
              isActive: user.isActive,
              expiryDate: this.formatDateInput(user.expiryDate)
            });

            this.selectedFilters = {
              years: [...(user.defaultFilters?.years ?? [])],
              domains: [...(user.defaultFilters?.domains ?? [])],
              clients: [...(user.defaultFilters?.clients ?? [])],
              locations: [...(user.defaultFilters?.locations ?? [])],
              technologies: [...(user.defaultFilters?.technologies ?? [])]
            };

            this.cdr.detectChanges();
          });
        },

        error: (error: unknown) => {
          console.error('Load user error:', error);

          this.ngZone.run(() => {
            this.errorMessage =
              this.getErrorMessage(
                error,
                'Unable to load user details.'
              );

            this.cdr.detectChanges();
          });
        }
      });
  }

  private formatDateInput(
    value: string | null | undefined
  ): string {
    if (!value) {
      return '';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Save the Viewer expiry through the end of the selected local date.
  private toExpiryDate(
    value: string
  ): string | null {
    if (!value) {
      return null;
    }

    const [year, month, day] =
      value.split('-').map(Number);

    const date = new Date(
      year,
      month - 1,
      day,
      23,
      59,
      59,
      999
    );

    return date.toISOString();
  }

  // ==================================================
  // SAVE USER
  // ==================================================

  saveUser(): void {
    this.errorMessage = '';

    if (this.isSaving) {
      return;
    }

    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const formData = this.userForm.getRawValue();

    const payload: CreateUserPayload = {
      username: formData.username.trim(),
      password: formData.password,
      role: formData.role,
      isActive: formData.isActive,

      ...(formData.role === 'viewer'
        ? {
            defaultFilters: this.copySelectedFilters(),
            expiryDate: this.toExpiryDate(formData.expiryDate)
          }
        : {})
    };

    this.isSaving = true;

    if (this.isEditMode && this.userId) {
      const updatePayload: UpdateUserPayload = {
        ...payload
      };

      // Blank password means keep the existing password.
      if (!formData.password) {
        delete updatePayload.password;
      }

      this.userService
        .updateUser(this.userId, updatePayload)
        .pipe(
          finalize(() => {
            this.ngZone.run(() => {
              this.isSaving = false;
              this.cdr.detectChanges();
            });
          })
        )
        .subscribe({
          next: () => {
            void this.router.navigate(['/admin/users']);
          },

          error: (error: unknown) => {
            console.error('Update user error:', error);

            this.ngZone.run(() => {
              this.errorMessage =
                this.getErrorMessage(
                  error,
                  'Unable to update user. Please try again.'
                );

              this.cdr.detectChanges();
            });
          }
        });

      return;
    }

    this.userService
      .createUser(payload)
      .pipe(
        finalize(() => {
          this.ngZone.run(() => {
            this.isSaving = false;
            this.cdr.detectChanges();
          });
        })
      )
      .subscribe({
        next: () => {
          void this.router.navigate(['/admin/users']);
        },

        error: (error: unknown) => {
          console.error('Create user error:', error);

          this.ngZone.run(() => {
            this.errorMessage =
              this.getErrorMessage(
                error,
                'Unable to create user. Please try again.'
              );

            this.cdr.detectChanges();
          });
        }
      });
  }

  // ==================================================
  // ERROR MESSAGE
  // ==================================================

  private getErrorMessage(
    error: unknown,
    fallback: string
  ): string {
    const response = error as {
      error?: {
        message?: string | string[];
      };
    };

    const message = response?.error?.message;

    if (Array.isArray(message)) {
      return message.join(', ');
    }

    if (typeof message === 'string' && message.trim()) {
      return message;
    }

    return fallback;
  }

  // ==================================================
  // CANCEL
  // ==================================================

  cancel(): void {
    void this.router.navigate(['/admin/users']);
  }
}