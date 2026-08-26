ALTER TABLE `tag_series` ADD `platform_code` text;--> statement-breakpoint
ALTER TABLE `tag_series` ADD `stock_status` text DEFAULT '';--> statement-breakpoint
ALTER TABLE `tag_series` ADD `stock_qty` integer;--> statement-breakpoint
ALTER TABLE `tag_series` ADD `sync_status` text DEFAULT '';--> statement-breakpoint
ALTER TABLE `tag_series` ADD `last_sync_at` integer;