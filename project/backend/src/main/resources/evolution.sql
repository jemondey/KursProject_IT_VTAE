-- Дополнения к существующей базе без удаления таблиц и данных.
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS title_at_purchase varchar(200);
UPDATE order_items oi SET title_at_purchase=g.title FROM games g WHERE g.game_id=oi.game_id AND oi.title_at_purchase IS NULL;
CREATE TABLE IF NOT EXISTS media_files (
    id varchar(36) PRIMARY KEY,
    content bytea NOT NULL
);
