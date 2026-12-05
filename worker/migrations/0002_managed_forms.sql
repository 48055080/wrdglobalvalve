ALTER TABLE messages ADD COLUMN form_slug TEXT;
ALTER TABLE messages ADD COLUMN data_json TEXT;
CREATE INDEX IF NOT EXISTS messages_form_status ON messages(tenant_id,site_id,form_slug,status,created_at);
