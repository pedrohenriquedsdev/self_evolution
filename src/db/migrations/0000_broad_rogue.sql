CREATE TABLE `book_highlights` (
	`id` text PRIMARY KEY NOT NULL,
	`book_id` text NOT NULL,
	`page_number` integer,
	`chapter` text,
	`quote` text NOT NULL,
	`personal_thought` text,
	`tags` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE TABLE `books` (
	`id` text PRIMARY KEY NOT NULL,
	`isbn` text,
	`title` text NOT NULL,
	`subtitle` text,
	`authors` text NOT NULL,
	`publisher` text,
	`published_year` integer,
	`genre` text NOT NULL,
	`cover_url` text,
	`format` text NOT NULL,
	`status` text NOT NULL,
	`total_pages` integer NOT NULL,
	`current_page` integer DEFAULT 0 NOT NULL,
	`started_at` text,
	`finished_at` text,
	`target_finish_date` text,
	`rating` integer,
	`review` text,
	`created_at` integer NOT NULL,
	CONSTRAINT "books_total_pages_check" CHECK("books"."total_pages" > 0),
	CONSTRAINT "books_current_page_check" CHECK("books"."current_page" between 0 and "books"."total_pages"),
	CONSTRAINT "books_rating_check" CHECK("books"."rating" between 1 and 5)
);
--> statement-breakpoint
CREATE INDEX `books_isbn_idx` ON `books` (`isbn`);--> statement-breakpoint
CREATE TABLE `habit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`habit_id` text NOT NULL,
	`date` text NOT NULL,
	`value` integer NOT NULL,
	`completed` integer NOT NULL,
	`note` text,
	FOREIGN KEY (`habit_id`) REFERENCES `habits`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `habit_logs_habit_date_unique` ON `habit_logs` (`habit_id`,`date`);--> statement-breakpoint
CREATE TABLE `habits` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`category` text NOT NULL,
	`icon` text NOT NULL,
	`color` text NOT NULL,
	`goal_type` text NOT NULL,
	`target_value` integer DEFAULT 1 NOT NULL,
	`unit` text,
	`frequency_type` text NOT NULL,
	`frequency_days` text,
	`frequency_target` integer,
	`is_reading_linked` integer DEFAULT false NOT NULL,
	`archived_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `reading_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`book_id` text NOT NULL,
	`date` text NOT NULL,
	`start_page` integer NOT NULL,
	`end_page` integer NOT NULL,
	`pages_read` integer NOT NULL,
	`duration_minutes` integer,
	`notes` text,
	FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON UPDATE no action ON DELETE restrict
);
