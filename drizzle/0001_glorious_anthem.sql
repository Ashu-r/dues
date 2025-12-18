CREATE TABLE `transactions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`payer` integer,
	`receiver` integer,
	`amount` integer NOT NULL,
	`description` text,
	`type` text DEFAULT 'due' NOT NULL,
	`createdAt` text DEFAULT '2025-03-19T18:47:01.941Z' NOT NULL,
	`settled` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`payer`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`receiver`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
