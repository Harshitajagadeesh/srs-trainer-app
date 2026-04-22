-- Seed data for SRS Trainer
-- Run with: sqlite3 srs.db < seed_data.sql

INSERT INTO words (word, definition, language, created_at) VALUES
  ('Ephemeral',  'Lasting for a very short time',                              'English',  datetime('now', '-10 days')),
  ('Serendipity','The occurrence of events by chance in a happy way',          'English',  datetime('now', '-9 days')),
  ('Ubiquitous', 'Present, appearing, or found everywhere',                    'English',  datetime('now', '-8 days')),
  ('Mellifluous','Having a pleasant, smooth, rich, flowing sound',             'English',  datetime('now', '-7 days')),
  ('Schadenfreude','Pleasure derived from another person''s misfortune',       'German',   datetime('now', '-6 days')),
  ('Wanderlust', 'A strong desire to travel and explore the world',            'German',   datetime('now', '-5 days')),
  ('Saudade',    'A deep longing for something or someone you love but lost',  'Portuguese', datetime('now', '-4 days')),
  ('Resilience', 'The capacity to recover quickly from difficulties',          'English',  datetime('now', '-3 days'));

-- Reviews for word 1 (Ephemeral) — scored well, should have larger interval
INSERT INTO reviews (word_id, review_date, score, interval, easiness_factor, repetition, next_review) VALUES
  (1, datetime('now', '-10 days'), 4, 1,  2.5,  1, datetime('now', '-3 days')),
  (1, datetime('now', '-3 days'),  5, 6,  2.6,  2, datetime('now', '+3 days'));

-- Reviews for word 2 (Serendipity) — struggled, reset interval
INSERT INTO reviews (word_id, review_date, score, interval, easiness_factor, repetition, next_review) VALUES
  (2, datetime('now', '-9 days'), 2, 1, 2.18, 0, datetime('now', '-8 days')),
  (2, datetime('now', '-8 days'), 1, 1, 1.86, 0, datetime('now', '-7 days')),
  (2, datetime('now', '-7 days'), 3, 1, 1.86, 1, datetime('now', '-6 days')),
  (2, datetime('now', '-6 days'), 4, 6, 1.96, 2, datetime('now'));

-- Reviews for word 3 (Ubiquitous) — due today (next_review in the past)
INSERT INTO reviews (word_id, review_date, score, interval, easiness_factor, repetition, next_review) VALUES
  (3, datetime('now', '-8 days'), 3, 1, 2.36, 1, datetime('now', '-7 days'));

-- Word 4 (Mellifluous) — never reviewed yet (due immediately)

-- Reviews for word 5 (Schadenfreude) — consistently high scores
INSERT INTO reviews (word_id, review_date, score, interval, easiness_factor, repetition, next_review) VALUES
  (5, datetime('now', '-6 days'), 5, 1,  2.6,  1, datetime('now', '-5 days')),
  (5, datetime('now', '-5 days'), 5, 6,  2.7,  2, datetime('now', '+1 days'));

-- Reviews for word 6 (Wanderlust) — due today
INSERT INTO reviews (word_id, review_date, score, interval, easiness_factor, repetition, next_review) VALUES
  (6, datetime('now', '-5 days'), 2, 1, 2.18, 0, datetime('now', '-4 days'));

-- Word 7 (Saudade) and 8 (Resilience) — never reviewed yet (both due)
