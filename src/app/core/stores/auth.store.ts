import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { AuthService } from '../services/auth.service';
import { MentorService } from '../services/mentor.service';
import { UserService } from '../services/user.service';
import { LoginRequest, RegisterRequest, User } from '../models';

export interface AuthState {
  user: User | null;
  token: string | null;
  mentorStatus: string | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  mentorStatus: null,
  isLoading: false,
  error: null,
};

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState<AuthState>(initialState),
  withComputed(({ user, token, mentorStatus }) => ({
    isAuthenticated: computed(() => !!token()),
    isAdmin: computed(() => user()?.role === 'ADMIN'),
    isMentor: computed(() => user()?.role === 'MENTOR'),
    isLearner: computed(() => user()?.role === 'USER'),
    userName: computed(() => user()?.name ?? ''),
    userEmail: computed(() => user()?.email ?? ''),
    userRole: computed(() => user()?.role ?? null),
    hasApplied: computed(() => mentorStatus() === 'PENDING' || mentorStatus() === 'APPROVED'),
  })),
  withMethods((store, mentorService = inject(MentorService)) => ({
    async fetchMentorStatus() {
      try {
        const res = await mentorService.getApplicationStatus();
        patchState(store, { mentorStatus: res.data });
      } catch {
        patchState(store, { mentorStatus: 'NOT_APPLIED' });
      }
    }
  })),
  withMethods((store, authService = inject(AuthService), userService = inject(UserService)) => ({
    async login(credentials: LoginRequest) {
      patchState(store, { isLoading: true, error: null });
      try {
        const res = await authService.login(credentials);
        // Decode role from JWT payload
        const user = decodeUserFromToken(res.token, credentials.email);
        patchState(store, { user, token: res.token, isLoading: false });
        await store.fetchMentorStatus();
        return true;
      } catch (err: any) {
        patchState(store, {
          error: err?.error?.message ?? 'Login failed',
          isLoading: false,
        });
        return false;
      }
    },

    async register(data: RegisterRequest) {
      patchState(store, { isLoading: true, error: null });
      try {
        await authService.register(data);
        patchState(store, { isLoading: false });
        return true;
      } catch (err: any) {
        patchState(store, {
          error: err?.error?.message ?? 'Registration failed',
          isLoading: false,
        });
        return false;
      }
    },

    /** Fetches the live role from user-service and updates the store — fixes stale JWT role after mentor approval */
    async refreshRole() {
      try {
        const profile = await userService.getMyProfile();
        const liveRole = (profile as any).role as 'USER' | 'MENTOR' | 'ADMIN';
        const current = store.user();
        if (current && liveRole && liveRole !== current.role) {
          patchState(store, { user: { ...current, role: liveRole } });
        }
      } catch { /* silently ignore */ }
    },

    logout() {
      patchState(store, { user: null, token: null, mentorStatus: null, error: null });
    },

    clearError() {
      patchState(store, { error: null });
    }
  }))
);

/** Decodes the JWT payload to extract role and construct User object */
function decodeUserFromToken(token: string, email: string): User {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    console.log('Decoded JWT Payload:', payload);
    const role = (payload.role ?? payload.roles?.[0] ?? 'USER')
      .replace('ROLE_', '') as 'USER' | 'MENTOR' | 'ADMIN';
    return {
      id: payload.id,
      name: payload.name ?? email.split('@')[0],
      email: payload.sub ?? email,
      role,
    };
  } catch {
    return { name: email.split('@')[0], email, role: 'USER' };
  }
}
