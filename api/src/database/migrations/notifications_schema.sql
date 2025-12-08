-- Notifications System Schema
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  user_id UUID NULL, -- NULL = broadcast to all office users
  type VARCHAR(50) NOT NULL, -- 'appointment', 'contract', 'payment', 'task', 'system'
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  link VARCHAR(500) NULL, -- Deep link to related entity
  priority VARCHAR(20) DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_office_user ON notifications(office_id, user_id);
CREATE INDEX idx_notifications_unread ON notifications(office_id, user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- RLS Policies
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their office notifications"
  ON notifications FOR SELECT
  USING (
    office_id IN (
      SELECT office_id FROM user_permissions WHERE id = auth.uid()
    )
    AND (user_id IS NULL OR user_id = auth.uid())
  );

CREATE POLICY "Office admins can create notifications"
  ON notifications FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_permissions
      WHERE id = auth.uid()
      AND office_id = notifications.office_id
      AND role IN ('system_admin', 'office_admin', 'manager')
    )
  );

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  USING (
    office_id IN (
      SELECT office_id FROM user_permissions WHERE id = auth.uid()
    )
    AND (user_id IS NULL OR user_id = auth.uid())
  );
