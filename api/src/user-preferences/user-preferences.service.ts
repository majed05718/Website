import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class UserPreferencesService {
    constructor(private readonly supabaseService: SupabaseService) { }

    async getPreferences(userId: string) {
        const { data, error } = await this.supabaseService
            .getClient()
            .from('user_preferences')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (error || !data) {
            return { dashboard_layout: [] }; // Default empty layout
        }

        return data;
    }

    async updatePreferences(userId: string, preferences: any) {
        // Extract all fields, not just specific ones
        const { dashboard_layout, theme, hidden_widgets, ...otherPrefs } = preferences;

        // Build update object
        const updateData: any = {
            user_id: userId,
            updated_at: new Date().toISOString(),
        };

        // Only include fields that are provided
        if (dashboard_layout !== undefined) updateData.dashboard_layout = dashboard_layout;
        if (theme !== undefined) updateData.theme = theme;
        if (hidden_widgets !== undefined) updateData.hidden_widgets = hidden_widgets;

        // Upsert preferences
        const { data, error } = await this.supabaseService
            .getClient()
            .from('user_preferences')
            .upsert(updateData, { onConflict: 'user_id' })
            .select()
            .single();

        if (error) {
            console.error('Preferences update error:', error);
            throw new Error(`Failed to update preferences: ${error.message}`);
        }

        return data;
    }
}
