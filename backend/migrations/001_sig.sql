CREATE SCHEMA IF NOT EXISTS extensions;
SET search_path TO public, extensions;
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE TABLE IF NOT EXISTS sig_oficina (
 codigo text PRIMARY KEY,
 propiedades jsonb NOT NULL CHECK (jsonb_typeof(propiedades)='object'),
 geom geometry(Point,4326),
 version bigint NOT NULL DEFAULT 1,
 actualizado_en timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sig_oficina_geom_idx ON sig_oficina USING gist(geom);
CREATE TABLE IF NOT EXISTS sig_capa (
 nombre text PRIMARY KEY,
 contenido jsonb NOT NULL CHECK (contenido->>'type'='FeatureCollection')
);
CREATE TABLE IF NOT EXISTS sig_historial (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 codigo text NOT NULL REFERENCES sig_oficina(codigo),
 anterior jsonb NOT NULL,
 nuevo jsonb NOT NULL,
 creado_en timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE sig_historial ADD COLUMN IF NOT EXISTS actor text;
