-- Дополнения к исходной схеме (требования №1, №5, №6).
ALTER TABLE users ADD COLUMN IF NOT EXISTS nickname varchar(50);
UPDATE users SET nickname = 'user' || user_id WHERE nickname IS NULL;
ALTER TABLE users ALTER COLUMN nickname SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS users_nickname_unique ON users (lower(nickname));
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique ON users (lower(email));
ALTER TABLE games ADD COLUMN IF NOT EXISTS discount_percent integer NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 100);
ALTER TABLE games ADD COLUMN IF NOT EXISTS minimum_requirements text;
ALTER TABLE games ADD COLUMN IF NOT EXISTS recommended_requirements text;
