import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BACKEND_SCHEMA } from '../lib/backendSchema';
import { authService } from './authService';
import type { CustomerProfile } from '../types';

export const customerService = {
  async updateProfile(profile: CustomerProfile): Promise<CustomerProfile> {
    if (profile.fullName.trim().length < 2) {
      throw new Error('Full name must contain at least 2 characters.');
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from(BACKEND_SCHEMA.tables.profiles)
        .update({
          full_name: profile.fullName.trim(),
          phone: profile.phone.trim(),
          country: profile.country.trim(),
          notifications_email: profile.notificationsEmail,
          notifications_whatsapp: profile.notificationsWhatsapp,
        })
        .eq('id', profile.id);
      if (error) throw new Error(error.message);
      return profile;
    }

    const clean: CustomerProfile = {
      ...profile,
      fullName: profile.fullName.trim(),
      phone: profile.phone.trim(),
      country: profile.country.trim(),
    };
    authService.updatePreviewProfile(clean);
    return clean;
  },
};
