import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BACKEND_SCHEMA } from '../lib/backendSchema';
import type { CustomerProfile } from '../types';

const PREVIEW_SESSION_KEY = 'noteorbit_preview_session';
const PREVIEW_USERS_KEY = 'noteorbit_preview_users';

interface StoredPreviewUser {
  id: string;
  email: string;
  passwordHash: string;
  profile: CustomerProfile;
}

function simpleLocalHash(raw: string): string {
  // Deterministic non-cryptographic marker strictly for local preview mode
  let acc = 0;
  for (let i = 0; i < raw.length; i += 1) {
    acc = (acc * 31 + raw.charCodeAt(i)) >>> 0;
  }
  return `p_${acc.toString(16)}`;
}

function loadPreviewUsers(): StoredPreviewUser[] {
  try {
    const raw = localStorage.getItem(PREVIEW_USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredPreviewUser[]) : [];
  } catch {
    return [];
  }
}

function savePreviewUsers(users: StoredPreviewUser[]): void {
  try {
    localStorage.setItem(PREVIEW_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage quota failures
  }
}

function ensureDemoAccount(): StoredPreviewUser {
  const users = loadPreviewUsers();
  const existing = users.find((u) => u.email === 'reader@noteorbit.com');
  if (existing) return existing;
  const demo: StoredPreviewUser = {
    id: 'preview-cust-001',
    email: 'reader@noteorbit.com',
    passwordHash: simpleLocalHash('noteorbit123'),
    profile: {
      id: 'preview-cust-001',
      email: 'reader@noteorbit.com',
      fullName: 'Aarav Kulkarni',
      phone: '+91 98450 11223',
      country: 'India',
      emailVerified: true,
      notificationsEmail: true,
      notificationsWhatsapp: true,
      createdAt: '2026-09-12T10:00:00Z',
    },
  };
  savePreviewUsers([...users, demo]);
  return demo;
}

export const authService = {
  async getCurrentSession(): Promise<CustomerProfile | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return null;
      const { data: profile } = await supabase
        .from(BACKEND_SCHEMA.tables.profiles)
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      return {
        id: data.user.id,
        email: data.user.email ?? '',
        fullName: profile?.full_name ?? data.user.user_metadata?.full_name ?? 'Reader',
        phone: profile?.phone ?? '',
        country: profile?.country ?? 'India',
        emailVerified: Boolean(data.user.email_confirmed_at),
        notificationsEmail: profile?.notifications_email ?? true,
        notificationsWhatsapp: profile?.notifications_whatsapp ?? false,
        createdAt: data.user.created_at,
      };
    }

    ensureDemoAccount();
    try {
      const savedId = localStorage.getItem(PREVIEW_SESSION_KEY);
      if (!savedId) return null;
      const user = loadPreviewUsers().find((u) => u.id === savedId);
      return user?.profile ?? null;
    } catch {
      return null;
    }
  },

  async login(email: string, password: string): Promise<CustomerProfile> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error('Please enter both your email address and password.');
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error('Unable to retrieve customer session.');
      const profile = await authService.getCurrentSession();
      if (!profile) throw new Error('Account loaded without profile data.');
      return profile;
    }

    ensureDemoAccount();
    const user = loadPreviewUsers().find((u) => u.email === cleanEmail);
    if (!user || user.passwordHash !== simpleLocalHash(password)) {
      throw new Error('Incorrect email or password. Try reader@noteorbit.com / noteorbit123 in preview.');
    }
    localStorage.setItem(PREVIEW_SESSION_KEY, user.id);
    return user.profile;
  },

  async register(input: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<{ profile: CustomerProfile; requiresVerification: boolean }> {
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanName = input.fullName.trim();
    if (cleanName.length < 2) throw new Error('Please enter your full name.');
    if (!cleanEmail.includes('@')) throw new Error('Please enter a valid email address.');
    if (input.password.length < 6) throw new Error('Password must be at least 6 characters.');

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: input.password,
        options: {
          data: {
            full_name: cleanName,
            phone: input.phone?.trim() ?? '',
          },
        },
      });
      if (error) throw new Error(error.message);
      if (!data.user) throw new Error('Account creation did not return a user.');
      return {
        profile: {
          id: data.user.id,
          email: cleanEmail,
          fullName: cleanName,
          phone: input.phone?.trim() ?? '',
          country: 'India',
          emailVerified: Boolean(data.user.email_confirmed_at),
          notificationsEmail: true,
          notificationsWhatsapp: Boolean(input.phone?.trim()),
          createdAt: data.user.created_at,
        },
        requiresVerification: !data.session,
      };
    }

    const users = loadPreviewUsers();
    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error('An account with this email address already exists.');
    }
    const newUser: StoredPreviewUser = {
      id: `preview-cust-${Date.now()}`,
      email: cleanEmail,
      passwordHash: simpleLocalHash(input.password),
      profile: {
        id: `preview-cust-${Date.now()}`,
        email: cleanEmail,
        fullName: cleanName,
        phone: input.phone?.trim() ?? '',
        country: 'India',
        emailVerified: true,
        notificationsEmail: true,
        notificationsWhatsapp: Boolean(input.phone?.trim()),
        createdAt: new Date().toISOString(),
      },
    };
    savePreviewUsers([...users, newUser]);
    localStorage.setItem(PREVIEW_SESSION_KEY, newUser.id);
    return { profile: newUser.profile, requiresVerification: false };
  },

  async logout(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw new Error(error.message);
      return;
    }
    localStorage.removeItem(PREVIEW_SESSION_KEY);
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    if (isSupabaseConfigured && supabase) {
      const redirectTo = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
      if (error) throw new Error(error.message);
      return {
        message: 'A password reset link has been sent to your email address.',
      };
    }
    return {
      message: 'Preview mode: connect Supabase Auth to send real password reset emails.',
    };
  },

  async updatePassword(newPassword: string): Promise<void> {
    if (newPassword.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
      return;
    }
  },

  updatePreviewProfile(profile: CustomerProfile): void {
    const users = loadPreviewUsers();
    const updated = users.map((u) => (u.id === profile.id ? { ...u, profile } : u));
    savePreviewUsers(updated);
  },
};
