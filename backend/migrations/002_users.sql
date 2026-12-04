CREATE TABLE IF NOT EXISTS sig_usuario (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 username text NOT NULL UNIQUE,
 password_hash text NOT NULL,
 active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS sig_usuario_username_lower_idx ON sig_usuario(lower(username));
CREATE TABLE IF NOT EXISTS sig_sesion (
 token_hash text PRIMARY KEY,
 usuario_id uuid NOT NULL REFERENCES sig_usuario(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sig_sesion_expires_idx ON sig_sesion(expires_at);
