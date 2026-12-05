CREATE TABLE IF NOT EXISTS sig_usuario (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 username text NOT NULL UNIQUE,
 password_hash text NOT NULL,
 role text NOT NULL DEFAULT 'editor' CHECK (role IN ('editor','visitor')),
 active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE sig_usuario ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'admin';
ALTER TABLE sig_usuario DROP CONSTRAINT IF EXISTS sig_usuario_role_check;
UPDATE sig_usuario SET role='editor' WHERE role='admin';
ALTER TABLE sig_usuario ALTER COLUMN role SET DEFAULT 'visitor';
ALTER TABLE sig_usuario ADD CONSTRAINT sig_usuario_role_check CHECK (role IN ('editor','visitor'));
CREATE UNIQUE INDEX IF NOT EXISTS sig_usuario_username_lower_idx ON sig_usuario(lower(username));
CREATE TABLE IF NOT EXISTS sig_sesion (
 token_hash text PRIMARY KEY,
 usuario_id uuid NOT NULL REFERENCES sig_usuario(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sig_sesion_expires_idx ON sig_sesion(expires_at);
CREATE TABLE IF NOT EXISTS sig_favorito (
 usuario_id uuid NOT NULL REFERENCES sig_usuario(id) ON DELETE CASCADE,
 codigo text NOT NULL REFERENCES sig_oficina(codigo) ON DELETE CASCADE,
 creado_en timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (usuario_id,codigo)
);
