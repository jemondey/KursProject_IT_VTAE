-- Демонстрационные данные, без пользователей с открытыми паролями.
SET client_encoding = 'UTF8';
INSERT INTO genres (name) VALUES ('Strategy'), ('Action'), ('Indie'), ('Horror'), ('RPG') ON CONFLICT DO NOTHING;
INSERT INTO games (title, description, price, date_of_release, developer, publisher, published, discount_percent, minimum_requirements, recommended_requirements)
SELECT v.title, v.description, v.price, v.release_date, v.developer, v.publisher, true, v.discount, v.minimum, v.recommended
FROM (VALUES
 ('Cyberpunk 2077', 'An open-world role-playing game.', 1999.00, DATE '2020-12-10', 'CD Projekt RED', 'CD Projekt', 0, 'Not specified (demo)', 'Not specified (demo)'),
 ('Northern Lights', 'Explore the northern lands and discover new territories.', 899.00, DATE '2025-03-12', 'Demo Studio', 'Demo Studio', 20, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Orbit Station', 'Build a space station and manage resources.', 1299.00, DATE '2025-09-01', 'Demo Studio', 'Demo Studio', 0, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Silent Forest', 'An atmospheric adventure in a mysterious forest.', 599.00, DATE '2026-01-15', 'Demo Studio', 'Demo Studio', 15, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('City Builder', 'Build a city and manage its development.', 749.00, DATE '2025-11-20', 'Demo Studio', 'Demo Studio', 10, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Starfall Odyssey', 'A space RPG about traveling between star systems.', 1599.00, DATE '2025-05-08', 'Demo Studio', 'Demo Studio', 10, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Dark Depths', 'Horror survival in flooded dungeons.', 699.00, DATE '2024-10-31', 'Demo Studio', 'Demo Studio', 25, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Kingdom Tactics', 'A turn-based strategy game about medieval battles.', 1099.00, DATE '2025-02-14', 'Demo Studio', 'Demo Studio', 0, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Neon Runner', 'A dynamic action platformer in a neon cyberpunk world.', 499.00, DATE '2025-07-22', 'Demo Studio', 'Demo Studio', 30, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Mystic Grove', 'A cozy indie game about gardening and magic.', 349.00, DATE '2026-03-03', 'Demo Studio', 'Demo Studio', 15, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Iron Legion', 'A tactical action game about combat robots.', 1399.00, DATE '2025-08-19', 'Demo Studio', 'Demo Studio', 20, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Frostbound', 'Horror in snowy mountains with survival elements.', 799.00, DATE '2024-12-05', 'Demo Studio', 'Demo Studio', 10, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Trade Empire', 'An economic strategy game about maritime trade.', 949.00, DATE '2025-04-11', 'Demo Studio', 'Demo Studio', 5, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Pixel Quest', 'A retro indie RPG with procedural dungeons.', 299.00, DATE '2026-02-01', 'Demo Studio', 'Demo Studio', 0, '8 GB RAM (demo)', '16 GB RAM (demo)'),
 ('Shadow Protocol', 'A stealth action game about spies and corporate conspiracies.', 1299.00, DATE '2025-10-07', 'Demo Studio', 'Demo Studio', 15, '8 GB RAM (demo)', '16 GB RAM (demo)')
) AS v(title, description, price, release_date, developer, publisher, discount, minimum, recommended)
WHERE NOT EXISTS (SELECT 1 FROM games g WHERE g.title = v.title);
INSERT INTO game_genres (game_id, genre_id)
SELECT g.game_id, ge.genre_id FROM games g JOIN genres ge ON (g.title, ge.name) IN (('Cyberpunk 2077','RPG'), ('Northern Lights','Indie'), ('Orbit Station','Strategy'), ('Silent Forest','Horror'), ('City Builder','Strategy')) ON CONFLICT DO NOTHING;
INSERT INTO game_genres (game_id, genre_id)
SELECT g.game_id, ge.genre_id FROM games g JOIN genres ge ON (g.title, ge.name) IN (
 ('Starfall Odyssey','RPG'), ('Starfall Odyssey','Indie'),
 ('Dark Depths','Horror'), ('Dark Depths','Indie'),
 ('Kingdom Tactics','Strategy'),
 ('Neon Runner','Action'), ('Neon Runner','Indie'),
 ('Mystic Grove','Indie'),
 ('Iron Legion','Action'), ('Iron Legion','Strategy'),
 ('Frostbound','Horror'), ('Frostbound','Action'),
 ('Trade Empire','Strategy'),
 ('Pixel Quest','RPG'), ('Pixel Quest','Indie'),
 ('Shadow Protocol','Action')
) ON CONFLICT DO NOTHING;


UPDATE games SET cover_url='/covers/cyberpunk-2077.png' WHERE title='Cyberpunk 2077' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/cyberpunk-2077-scene.png' FROM games g WHERE g.title='Cyberpunk 2077' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/northern-lights.png' WHERE title='Northern Lights' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/northern-lights-scene.png' FROM games g WHERE g.title='Northern Lights' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/orbit-station.png' WHERE title='Orbit Station' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/orbit-station-scene.png' FROM games g WHERE g.title='Orbit Station' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/silent-forest.png' WHERE title='Silent Forest' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/silent-forest-scene.png' FROM games g WHERE g.title='Silent Forest' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/city-builder.png' WHERE title='City Builder' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/city-builder-scene.png' FROM games g WHERE g.title='City Builder' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/starfall-odyssey.png' WHERE title='Starfall Odyssey' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/starfall-odyssey-scene.png' FROM games g WHERE g.title='Starfall Odyssey' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/dark-depths.png' WHERE title='Dark Depths' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/dark-depths-scene.png' FROM games g WHERE g.title='Dark Depths' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/kingdom-tactics.png' WHERE title='Kingdom Tactics' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/kingdom-tactics-scene.png' FROM games g WHERE g.title='Kingdom Tactics' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/neon-runner.png' WHERE title='Neon Runner' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/neon-runner-scene.png' FROM games g WHERE g.title='Neon Runner' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/mystic-grove.png' WHERE title='Mystic Grove' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/mystic-grove-scene.png' FROM games g WHERE g.title='Mystic Grove' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/iron-legion.png' WHERE title='Iron Legion' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/iron-legion-scene.png' FROM games g WHERE g.title='Iron Legion' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/frostbound.png' WHERE title='Frostbound' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/frostbound-scene.png' FROM games g WHERE g.title='Frostbound' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/trade-empire.png' WHERE title='Trade Empire' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/trade-empire-scene.png' FROM games g WHERE g.title='Trade Empire' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/pixel-quest.png' WHERE title='Pixel Quest' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/pixel-quest-scene.png' FROM games g WHERE g.title='Pixel Quest' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);

UPDATE games SET cover_url='/covers/shadow-protocol.png' WHERE title='Shadow Protocol' AND (cover_url IS NULL OR cover_url='' OR cover_url LIKE 'https://example.com/%');
INSERT INTO screenshots(game_id,image_url) SELECT g.game_id,'/covers/shadow-protocol-scene.png' FROM games g WHERE g.title='Shadow Protocol' AND NOT EXISTS (SELECT 1 FROM screenshots sc WHERE sc.game_id=g.game_id);
