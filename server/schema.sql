-- A executer dans pgAdmin (Query Tool) sur la base museum2046
CREATE TABLE IF NOT EXISTS ideas (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(80)  NOT NULL,
  domain      VARCHAR(30)  NOT NULL,
  year        INTEGER      NOT NULL CHECK (year BETWEEN 2026 AND 2046),
  problem     VARCHAR(500) NOT NULL,
  solution    VARCHAR(500) NOT NULL,
  impact      VARCHAR(500) NOT NULL,
  validated   BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ideas_validated_idx ON ideas (validated, created_at DESC);
