PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_transactions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`payer` integer,
	`receiver` integer,
	`amount` integer NOT NULL,
	`description` text,
	`type` text DEFAULT 'due' NOT NULL,
	`createdAt` text DEFAULT '2025-07-26T14:29:14.260Z' NOT NULL,
	`settled` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`payer`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`receiver`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_transactions`("id", "payer", "receiver", "amount", "description", "type", "createdAt", "settled") SELECT "id", "payer", "receiver", "amount", "description", "type", "createdAt", "settled" FROM `transactions`;--> statement-breakpoint
DROP TABLE `transactions`;--> statement-breakpoint
ALTER TABLE `__new_transactions` RENAME TO `transactions`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
ALTER TABLE `users` ADD `isDeleted` integer DEFAULT 0 NOT NULL;