CREATE UNIQUE INDEX IF NOT EXISTS sig_usuario_single_admin_idx ON sig_usuario ((role)) WHERE role='admin';
