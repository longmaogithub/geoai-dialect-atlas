-- 方言地图后台数据库结构（SQLite）
-- 语料部分覆盖仓库里的四个语料文件：data/survey-supplement.json、
-- data/lexicon-records.json、data/survey-corpus-ext.json 与 data/historical-lexicon.json；
-- 历史图层按 data/atlas-data.js 设计。
--
-- dataset 列记录这一行来自哪个数据文件，库内编号统一写成「数据集:文件内编号」，
-- 这样不同文件里同名的调查点、来源不会互相覆盖。
-- raw 列保存导入时的原始文件行（JSON），导出时作为底稿，只覆盖被改动的字段，
-- 因此写回仓库时字段顺序、空值与数值类型都与原文件一致。

CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admins (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL,
  last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  jti        TEXT PRIMARY KEY,
  admin_id   INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked    INTEGER NOT NULL DEFAULT 0,
  ip         TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS audit_log (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  ts        TEXT NOT NULL,
  actor     TEXT NOT NULL DEFAULT '',
  action    TEXT NOT NULL,
  entity    TEXT NOT NULL,
  entity_id TEXT NOT NULL DEFAULT '',
  summary   TEXT NOT NULL DEFAULT '',
  diff      TEXT NOT NULL DEFAULT '{}',
  ip        TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS sources (
  id            TEXT PRIMARY KEY,
  original_id   TEXT NOT NULL DEFAULT '',
  scope         TEXT NOT NULL DEFAULT 'modern',
  name          TEXT NOT NULL DEFAULT '',
  authors       TEXT NOT NULL DEFAULT '',
  year          INTEGER,
  publisher     TEXT NOT NULL DEFAULT '',
  locator       TEXT NOT NULL DEFAULT '',
  url           TEXT NOT NULL DEFAULT '',
  doi           TEXT NOT NULL DEFAULT '',
  license       TEXT NOT NULL DEFAULT '',
  kind          TEXT NOT NULL DEFAULT '',
  survey_period TEXT NOT NULL DEFAULT '',
  edition       TEXT NOT NULL DEFAULT '',
  detail        TEXT NOT NULL DEFAULT '',
  short         TEXT NOT NULL DEFAULT '',
  origin        TEXT NOT NULL DEFAULT '',
  confidence    TEXT NOT NULL DEFAULT '',
  notes         TEXT NOT NULL DEFAULT '',
  parallels     TEXT NOT NULL DEFAULT '[]',
  extra         TEXT NOT NULL DEFAULT '{}',
  dataset       TEXT NOT NULL DEFAULT '',
  entry_kind    TEXT NOT NULL DEFAULT 'lexeme',
  sort_order    INTEGER NOT NULL DEFAULT 0,
  raw           TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS places (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL DEFAULT '',
  name_upstream TEXT NOT NULL DEFAULT '',
  kind          TEXT NOT NULL DEFAULT 'survey',
  admin_path    TEXT NOT NULL DEFAULT '',
  province      TEXT NOT NULL DEFAULT '',
  city          TEXT NOT NULL DEFAULT '',
  county        TEXT NOT NULL DEFAULT '',
  town          TEXT NOT NULL DEFAULT '',
  village       TEXT NOT NULL DEFAULT '',
  latitude      REAL,
  longitude     REAL,
  precision     TEXT NOT NULL DEFAULT '',
  coord_source  TEXT NOT NULL DEFAULT '',
  "group"       TEXT NOT NULL DEFAULT '',
  region        TEXT NOT NULL DEFAULT '',
  subregion     TEXT NOT NULL DEFAULT '',
  glottocode    TEXT NOT NULL DEFAULT '',
  survey_year   INTEGER,
  notes         TEXT NOT NULL DEFAULT '',
  source_ids    TEXT NOT NULL DEFAULT '[]',
  extra         TEXT NOT NULL DEFAULT '{}',
  dataset       TEXT NOT NULL DEFAULT '',
  sort_order    INTEGER NOT NULL DEFAULT 0,
  raw           TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS concepts (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL DEFAULT '',
  number          INTEGER,
  parameter_id    TEXT NOT NULL DEFAULT '',
  english         TEXT NOT NULL DEFAULT '',
  gloss           TEXT NOT NULL DEFAULT '',
  original_gloss  TEXT NOT NULL DEFAULT '',
  concepticon     TEXT NOT NULL DEFAULT '',
  notes           TEXT NOT NULL DEFAULT '',
  extra           TEXT NOT NULL DEFAULT '{}',
  dataset         TEXT NOT NULL DEFAULT '',
  sort_order      INTEGER NOT NULL DEFAULT 0,
  raw             TEXT NOT NULL DEFAULT '',
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS records (
  id                  TEXT PRIMARY KEY,
  place_id            TEXT REFERENCES places(id) ON DELETE RESTRICT,
  place_ref           TEXT NOT NULL DEFAULT '',
  concept_id          TEXT NOT NULL DEFAULT '',
  concept             TEXT NOT NULL DEFAULT '',
  word                TEXT NOT NULL DEFAULT '',
  form_key            TEXT NOT NULL DEFAULT '',
  phonetic            TEXT NOT NULL DEFAULT '',
  gloss               TEXT NOT NULL DEFAULT '',
  source_id           TEXT REFERENCES sources(id) ON DELETE RESTRICT,
  source_ref          TEXT NOT NULL DEFAULT '',
  locator             TEXT NOT NULL DEFAULT '',
  confidence          TEXT NOT NULL DEFAULT '',
  era                 TEXT NOT NULL DEFAULT '近现代',
  type                TEXT NOT NULL DEFAULT 'survey',
  original_id         TEXT NOT NULL DEFAULT '',
  source_line         INTEGER,
  original_characters TEXT NOT NULL DEFAULT '',
  written             INTEGER NOT NULL DEFAULT 1,
  note                TEXT NOT NULL DEFAULT '',
  extra               TEXT NOT NULL DEFAULT '{}',
  dataset             TEXT NOT NULL DEFAULT '',
  entry_kind          TEXT NOT NULL DEFAULT 'lexeme',
  sort_order          INTEGER NOT NULL DEFAULT 0,
  raw                 TEXT NOT NULL DEFAULT '',
  created_at          TEXT NOT NULL,
  updated_at          TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS historical_features (
  id          TEXT PRIMARY KEY,
  era_id      TEXT NOT NULL DEFAULT '',
  era_name    TEXT NOT NULL DEFAULT '',
  era_years   TEXT NOT NULL DEFAULT '',
  era_summary TEXT NOT NULL DEFAULT '',
  kind        TEXT NOT NULL DEFAULT '',
  name        TEXT NOT NULL DEFAULT '',
  original    TEXT NOT NULL DEFAULT '',
  place_ref   TEXT NOT NULL DEFAULT '',
  date        TEXT NOT NULL DEFAULT '',
  precision   TEXT NOT NULL DEFAULT '',
  basis       TEXT NOT NULL DEFAULT '',
  direction   TEXT NOT NULL DEFAULT '',
  coordinates TEXT NOT NULL DEFAULT '[]',
  sources     TEXT NOT NULL DEFAULT '[]',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  extra       TEXT NOT NULL DEFAULT '{}',
  dataset     TEXT NOT NULL DEFAULT '',
  raw         TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS historical_words (
  id            TEXT PRIMARY KEY,
  source_id     TEXT REFERENCES sources(id) ON DELETE RESTRICT,
  source_ref    TEXT NOT NULL DEFAULT '',
  era           TEXT NOT NULL DEFAULT '',
  date          TEXT NOT NULL DEFAULT '',
  quote         TEXT NOT NULL DEFAULT '',
  concept       TEXT NOT NULL DEFAULT '',
  form          TEXT NOT NULL DEFAULT '',
  history_id    TEXT NOT NULL DEFAULT '',
  note          TEXT NOT NULL DEFAULT '',
  scope         TEXT NOT NULL DEFAULT '',
  anchor        TEXT NOT NULL DEFAULT '',
  aliases       TEXT NOT NULL DEFAULT '[]',
  form_aliases  TEXT NOT NULL DEFAULT '[]',
  passage_index INTEGER NOT NULL DEFAULT 0,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  extra         TEXT NOT NULL DEFAULT '{}',
  dataset       TEXT NOT NULL DEFAULT '',
  passage_anchor TEXT NOT NULL DEFAULT '',
  raw           TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS copy_entries (
  key         TEXT PRIMARY KEY,
  section     TEXT NOT NULL DEFAULT '',
  value       TEXT NOT NULL DEFAULT '""',
  value_type  TEXT NOT NULL DEFAULT 'string',
  description TEXT NOT NULL DEFAULT '',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  updated_at  TEXT NOT NULL,
  updated_by  TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_sources_scope      ON sources(scope);
CREATE INDEX IF NOT EXISTS idx_sources_dataset    ON sources(dataset, sort_order);
CREATE INDEX IF NOT EXISTS idx_places_kind        ON places(kind);
CREATE INDEX IF NOT EXISTS idx_places_group       ON places("group");
CREATE INDEX IF NOT EXISTS idx_places_dataset     ON places(dataset, sort_order);
CREATE INDEX IF NOT EXISTS idx_concepts_dataset   ON concepts(dataset, sort_order);
CREATE INDEX IF NOT EXISTS idx_records_place      ON records(place_id);
CREATE INDEX IF NOT EXISTS idx_records_source     ON records(source_id);
CREATE INDEX IF NOT EXISTS idx_records_concept    ON records(concept);
CREATE INDEX IF NOT EXISTS idx_records_word       ON records(word);
CREATE INDEX IF NOT EXISTS idx_records_dataset    ON records(dataset, sort_order);
CREATE INDEX IF NOT EXISTS idx_records_entry_kind ON records(entry_kind);
CREATE INDEX IF NOT EXISTS idx_histfeat_era       ON historical_features(era_id);
CREATE INDEX IF NOT EXISTS idx_histfeat_dataset   ON historical_features(dataset, sort_order);
CREATE INDEX IF NOT EXISTS idx_histword_history   ON historical_words(history_id);
CREATE INDEX IF NOT EXISTS idx_histword_passage   ON historical_words(passage_index);
CREATE INDEX IF NOT EXISTS idx_histword_dataset   ON historical_words(dataset, passage_index, sort_order);
CREATE INDEX IF NOT EXISTS idx_audit_ts           ON audit_log(ts DESC);
CREATE INDEX IF NOT EXISTS idx_audit_entity       ON audit_log(entity, entity_id);
CREATE INDEX IF NOT EXISTS idx_copy_section       ON copy_entries(section, sort_order);
