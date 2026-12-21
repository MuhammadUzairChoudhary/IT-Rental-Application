import { camelizeKeys } from '../utils/camelize';
import { db, defined, toProfile, unwrap } from './supabase/shared';
import type { Profile, ProfileUpdateInput, ShopProfile, ShopProfileInput } from '../types/profile';
import { mockProfile, mockProfiles, mockShopProfiles } from '../mocks/data';

export interface ProfilesRepository {
  getProfile(userId: string): Promise<Profile | null>;
  updateProfile(userId: string, input: ProfileUpdateInput): Promise<Profile>;
  getShopProfile(userId: string): Promise<ShopProfile | null>;
  /** Creates or updates the shop details and marks the user as a shop owner. */
  saveShopProfile(userId: string, input: ShopProfileInput): Promise<ShopProfile>;
}

export class MockProfilesRepository implements ProfilesRepository {
  private profile: Profile = { ...mockProfile };
  private shops: Record<string, ShopProfile> = { ...mockShopProfiles };

  async getProfile(userId: string): Promise<Profile | null> {
    // The signed-in user's profile is the mutable instance (updates apply to
    // it). Any other id resolves against the mock directory so public profile
    // pages show the right person — never the signed-in user's data.
    if (userId === this.profile.id) return this.profile;
    return mockProfiles.find((p) => p.id === userId) ?? null;
  }

  async updateProfile(_userId: string, input: ProfileUpdateInput): Promise<Profile> {
    this.profile = { ...this.profile, ...input, updatedAt: new Date().toISOString() };
    return this.profile;
  }

  async getShopProfile(userId: string): Promise<ShopProfile | null> {
    return this.shops[userId] ?? null;
  }

  async saveShopProfile(userId: string, input: ShopProfileInput): Promise<ShopProfile> {
    const saved: ShopProfile = { ...input, verified: this.shops[userId]?.verified ?? false };
    this.shops[userId] = saved;
    if (userId === this.profile.id) this.profile = { ...this.profile, isOwner: true };
    return saved;
  }
}

export class SupabaseProfilesRepository implements ProfilesRepository {
  async getProfile(userId: string): Promise<Profile | null> {
    const row = unwrap(await db().from('profiles').select('*').eq('id', userId).maybeSingle());
    return row ? toProfile(row) : null;
  }

  async updateProfile(userId: string, input: ProfileUpdateInput): Promise<Profile> {
    const row = unwrap(
      await db()
        .from('profiles')
        .update(
          defined({
            full_name: input.fullName,
            avatar_url: input.avatarUrl,
            location: input.location,
            bio: input.bio,
          }),
        )
        .eq('id', userId)
        .select('*')
        .single(),
    );
    return toProfile(row);
  }

  async getShopProfile(userId: string): Promise<ShopProfile | null> {
    const row = unwrap(
      await db().from('shop_profiles').select('*').eq('owner_id', userId).maybeSingle(),
    );
    return row ? camelizeKeys<ShopProfile>(row) : null;
  }

  async saveShopProfile(userId: string, input: ShopProfileInput): Promise<ShopProfile> {
    unwrap(await db().from('profiles').update({ is_owner: true }).eq('id', userId));
    const columns = {
      shop_name: input.shopName,
      area: input.area ?? null,
      address: input.address ?? null,
      contact_phone: input.contactPhone ?? null,
      whatsapp_number: input.whatsappNumber ?? null,
      opening_hours: input.openingHours ?? null,
    };
    const existing = await this.getShopProfile(userId);
    if (existing) {
      unwrap(await db().from('shop_profiles').update(columns).eq('owner_id', userId));
    } else {
      unwrap(await db().from('shop_profiles').insert({ owner_id: userId, ...columns }));
    }
    const saved = await this.getShopProfile(userId);
    if (!saved) throw new Error('The shop was saved but could not be loaded');
    return saved;
  }
}
