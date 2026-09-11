CREATE TABLE `platform_auth` (
	`id` text PRIMARY KEY NOT NULL,
	`platform` text NOT NULL,
	`shop_id` text,
	`shop_name` text,
	`app_key` text,
	`app_secret` text,
	`access_token` text,
	`refresh_token` text,
	`expires_at` integer,
	`status` text DEFAULT 'unauthorized' NOT NULL,
	`last_refresh_at` integer,
	`created_at` integer DEFAULT 0 NOT NULL,
	`updated_at` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uniq_auth_platform_shop` ON `platform_auth` (`platform`,`shop_id`);--> statement-breakpoint
CREATE TABLE `sync_batches` (
	`id` text PRIMARY KEY NOT NULL,
	`platform` text NOT NULL,
	`action` text NOT NULL,
	`total_count` integer DEFAULT 0 NOT NULL,
	`success_count` integer DEFAULT 0 NOT NULL,
	`failed_count` integer DEFAULT 0 NOT NULL,
	`detail` text,
	`operator` text,
	`operator_id` text,
	`created_at` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sync_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`platform` text NOT NULL,
	`job_type` text NOT NULL,
	`tag_id` text,
	`platform_code` text,
	`payload` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`max_attempts` integer DEFAULT 5 NOT NULL,
	`last_error` text,
	`next_retry_at` integer,
	`created_at` integer DEFAULT 0 NOT NULL,
	`updated_at` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_sync_jobs_status` ON `sync_jobs` (`status`);--> statement-breakpoint
CREATE INDEX `idx_sync_jobs_platform` ON `sync_jobs` (`platform`);--> statement-breakpoint
CREATE TABLE `tag_platform_stock` (
	`id` text PRIMARY KEY NOT NULL,
	`tag_id` text NOT NULL,
	`platform` text NOT NULL,
	`shop_id` text,
	`platform_code` text,
	`qty` integer DEFAULT 0 NOT NULL,
	`buffer` integer DEFAULT 0 NOT NULL,
	`sync_status` text DEFAULT '',
	`last_synced_at` integer,
	`last_error` text,
	`created_at` integer DEFAULT 0 NOT NULL,
	`updated_at` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`tag_id`) REFERENCES `tag_series`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uniq_tag_platform_shop` ON `tag_platform_stock` (`tag_id`,`platform`,`shop_id`);