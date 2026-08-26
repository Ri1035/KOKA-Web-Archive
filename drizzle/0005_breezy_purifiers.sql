CREATE TABLE `operation_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`username` text DEFAULT 'system' NOT NULL,
	`action` text NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text,
	`target_code` text,
	`detail` text,
	`created_at` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `quick_filters` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`filters` text NOT NULL,
	`created_by` text,
	`created_at` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `stock_movements` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`tag_series_id` text NOT NULL,
	`code` text NOT NULL,
	`quantity` integer DEFAULT 1 NOT NULL,
	`from_location` text,
	`to_location` text,
	`operator` text DEFAULT 'system' NOT NULL,
	`operator_id` text,
	`remark` text,
	`created_at` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`tag_series_id`) REFERENCES `tag_series`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `stocktake_items` (
	`id` text PRIMARY KEY NOT NULL,
	`stocktake_id` text NOT NULL,
	`tag_series_id` text NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL,
	`location` text,
	`system_qty` integer DEFAULT 0 NOT NULL,
	`actual_qty` integer,
	`diff` integer,
	`remark` text,
	FOREIGN KEY (`stocktake_id`) REFERENCES `stocktakes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `stocktakes` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_by` text,
	`created_at` integer DEFAULT 0 NOT NULL,
	`completed_at` integer
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`password_hash` text NOT NULL,
	`display_name` text NOT NULL,
	`role` text DEFAULT 'picker' NOT NULL,
	`session_token` text,
	`created_at` integer DEFAULT 0 NOT NULL,
	`updated_at` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);--> statement-breakpoint
ALTER TABLE `tag_series` ADD `qr_token` text;--> statement-breakpoint
ALTER TABLE `tag_series` ADD `status` text DEFAULT 'in_stock' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `tag_series_qr_token_unique` ON `tag_series` (`qr_token`);