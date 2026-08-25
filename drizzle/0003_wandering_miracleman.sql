CREATE TABLE `rack_shops` (
	`id` text PRIMARY KEY NOT NULL,
	`rack_id` text NOT NULL,
	`shop_id` text NOT NULL,
	`created_at` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`rack_id`) REFERENCES `racks`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`shop_id`) REFERENCES `shops`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
ALTER TABLE `racks` ADD `levels` integer DEFAULT 5 NOT NULL;