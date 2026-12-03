CREATE TABLE `backups` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`data` text NOT NULL,
	`revision` integer NOT NULL,
	`created_at` text NOT NULL
);
