CREATE TYPE "public"."study_format" AS ENUM('image/jpeg', 'image/png', 'application/pdf');--> statement-breakpoint
ALTER TYPE "public"."study_type" ADD VALUE 'other_xray';--> statement-breakpoint
ALTER TYPE "public"."study_type" ADD VALUE 'lab_analysis';--> statement-breakpoint
ALTER TYPE "public"."study_type" ADD VALUE 'other_report';--> statement-breakpoint
ALTER TABLE "attached_studies" ALTER COLUMN "mime_type" SET DATA TYPE "public"."study_format" USING "mime_type"::"public"."study_format";