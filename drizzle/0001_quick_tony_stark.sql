CREATE TABLE `attendanceEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`courseId` varchar(128) NOT NULL,
	`studentId` varchar(128) NOT NULL,
	`date` varchar(32) NOT NULL,
	`source` varchar(32) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `attendanceEvents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `componentRules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`courseRuleId` int NOT NULL,
	`componentId` varchar(128) NOT NULL,
	`name` text NOT NULL,
	`weight` int NOT NULL,
	`dropLowest` int,
	`minRequiredRatio` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `componentRules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `courseRules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`courseId` varchar(128) NOT NULL,
	`title` text NOT NULL,
	`version` varchar(32) NOT NULL DEFAULT 'v1',
	`passThreshold` int NOT NULL,
	`letterBoundaries` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `courseRules_id` PRIMARY KEY(`id`),
	CONSTRAINT `courseRules_courseId_unique` UNIQUE(`courseId`)
);
--> statement-breakpoint
CREATE TABLE `finalGradeRecords` (
	`id` int AUTO_INCREMENT NOT NULL,
	`courseId` varchar(128) NOT NULL,
	`studentId` varchar(128) NOT NULL,
	`finalNumeric` int,
	`finalLetter` varchar(2),
	`gradedBy` varchar(128) NOT NULL,
	`gradedAt` varchar(32) NOT NULL,
	`ruleVersion` varchar(32),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `finalGradeRecords_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scoreEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`courseId` varchar(128) NOT NULL,
	`studentId` varchar(128) NOT NULL,
	`componentId` varchar(128) NOT NULL,
	`itemId` varchar(128) NOT NULL,
	`rawScore` int NOT NULL,
	`maxScore` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `scoreEvents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `componentRules` ADD CONSTRAINT `componentRules_courseRuleId_courseRules_id_fk` FOREIGN KEY (`courseRuleId`) REFERENCES `courseRules`(`id`) ON DELETE no action ON UPDATE no action;