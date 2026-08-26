ALTER TABLE `racks` ADD `x` real DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `racks` ADD `z` real DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `racks` ADD `width` real;--> statement-breakpoint
ALTER TABLE `racks` ADD `depth` real;--> statement-breakpoint
ALTER TABLE `tag_series` ADD `stock` integer DEFAULT 0 NOT NULL;