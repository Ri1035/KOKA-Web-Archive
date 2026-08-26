PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_stock_movements` (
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
	`created_at` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_stock_movements`("id", "type", "tag_series_id", "code", "quantity", "from_location", "to_location", "operator", "operator_id", "remark", "created_at") SELECT "id", "type", "tag_series_id", "code", "quantity", "from_location", "to_location", "operator", "operator_id", "remark", "created_at" FROM `stock_movements`;--> statement-breakpoint
DROP TABLE `stock_movements`;--> statement-breakpoint
ALTER TABLE `__new_stock_movements` RENAME TO `stock_movements`;--> statement-breakpoint
PRAGMA foreign_keys=ON;