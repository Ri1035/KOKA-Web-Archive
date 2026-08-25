CREATE TABLE `racks` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`capacity` integer DEFAULT 4 NOT NULL,
	`created_at` integer DEFAULT 0 NOT NULL,
	`updated_at` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `racks_name_unique` ON `racks` (`name`);--> statement-breakpoint
CREATE TABLE `tag_series` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL,
	`card_count` integer DEFAULT 2 NOT NULL,
	`rack_id` text NOT NULL,
	`level` integer NOT NULL,
	`slot` integer NOT NULL,
	`emoji` text DEFAULT '🏷️',
	`image_url` text,
	`created_at` integer DEFAULT 0 NOT NULL,
	`updated_at` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`rack_id`) REFERENCES `racks`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tag_series_code_unique` ON `tag_series` (`code`);