ALTER TABLE last_weekly_run_time
ADD COLUMN paused_weeks INTEGER,
ADD COLUMN boats_paused_weeks INTEGER;
