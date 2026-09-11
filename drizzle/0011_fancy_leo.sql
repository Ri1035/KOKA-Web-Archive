CREATE TABLE `platform_order_items` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`sku` text NOT NULL,
	`title` text,
	`qty` integer DEFAULT 1 NOT NULL,
	`alloc_qty` integer DEFAULT 0 NOT NULL,
	`alloc_status` text DEFAULT 'pending' NOT NULL,
	`alloc_detail` text,
	`created_at` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `platform_orders`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_order_items_order` ON `platform_order_items` (`order_id`);--> statement-breakpoint
CREATE TABLE `platform_orders` (
	`id` text PRIMARY KEY NOT NULL,
	`platform` text NOT NULL,
	`shop_id` text,
	`platform_order_no` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`buyer_nick` text,
	`buyer_remark` text,
	`total_qty` integer DEFAULT 0 NOT NULL,
	`allocated_qty` integer DEFAULT 0 NOT NULL,
	`pay_amount` real,
	`paid_at` integer,
	`raw_payload` text,
	`received_at` integer DEFAULT 0 NOT NULL,
	`allocated_at` integer,
	`picked_at` integer,
	`operator` text,
	`created_at` integer DEFAULT 0 NOT NULL,
	`updated_at` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uniq_platform_order` ON `platform_orders` (`platform`,`platform_order_no`);--> statement-breakpoint
CREATE INDEX `idx_orders_status` ON `platform_orders` (`status`);