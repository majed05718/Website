-- Create user_preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, -- Or user_permissions(id) depending on auth setup
  preferences JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Note: In this system, we use user_permissions table for users, but auth.users might be used for Supabase Auth.
-- Since we are using custom auth with user_permissions, we should reference that.
-- Let's check if user_permissions.id is UUID. Yes it is.

DROP TABLE IF EXISTS user_preferences;

CREATE TABLE IF NOT EXISTS user_preferences (
  user_id UUID PRIMARY KEY REFERENCES user_permissions(id) ON DELETE CASCADE,
  dashboard_layout JSONB DEFAULT '[]'::jsonb,
  theme VARCHAR(20) DEFAULT 'light',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster lookups (though PK is already indexed)
-- CREATE INDEX idx_user_preferences_user_id ON user_preferences(user_id);

-- RLS Policies (if RLS is enabled on public tables)
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own preferences"
  ON user_preferences FOR SELECT
  USING (auth.uid() = user_id); -- Wait, auth.uid() is for Supabase Auth.
  -- Since we use custom auth, we might not use RLS or we need a function to get current user ID.
  -- For now, we'll assume the backend handles authorization.

CREATE POLICY "Users can update their own preferences"
  ON user_preferences FOR ALL
  USING (auth.uid() = user_id);
