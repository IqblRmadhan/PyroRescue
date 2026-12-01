-- Jalankan sekali melalui phpMyAdmin pada database produksi InfinityFree.
ALTER TABLE `user_level_progress`
    ADD COLUMN IF NOT EXISTS `play_seconds` INT UNSIGNED NOT NULL DEFAULT 0 AFTER `score`,
    ADD COLUMN IF NOT EXISTS `run_attempts` INT UNSIGNED NOT NULL DEFAULT 0 AFTER `play_seconds`,
    ADD COLUMN IF NOT EXISTS `mistake_count` INT UNSIGNED NOT NULL DEFAULT 0 AFTER `run_attempts`,
    ADD COLUMN IF NOT EXISTS `hints_used` INT UNSIGNED NOT NULL DEFAULT 0 AFTER `mistake_count`,
    ADD COLUMN IF NOT EXISTS `last_played_at` TIMESTAMP NULL DEFAULT NULL AFTER `hints_used`;

SET @research_metrics_batch := (SELECT COALESCE(MAX(`batch`), 0) + 1 FROM `migrations`);

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_11_24_000001_add_research_metrics_to_user_level_progress', @research_metrics_batch
WHERE NOT EXISTS (
    SELECT 1
    FROM `migrations`
    WHERE `migration` = '2026_11_24_000001_add_research_metrics_to_user_level_progress'
);
