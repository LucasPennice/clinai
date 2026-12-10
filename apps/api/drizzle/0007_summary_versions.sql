CREATE TYPE "public"."plain_language_summary_section" AS ENUM('reason_for_visit', 'since', 'other_symptoms', 'medication', 'allergies');--> statement-breakpoint
ALTER TYPE "public"."ai_usage_source" ADD VALUE 'summary_regeneration';--> statement-breakpoint
CREATE TABLE "pre_consultation_summary_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"summary_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"doctor_content" text NOT NULL,
	"plain_language_content" text NOT NULL,
	"includes_hce_history" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "summary_versions_summary_number_unique" UNIQUE("summary_id","number")
);
--> statement-breakpoint
CREATE TABLE "summary_corrections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"summary_id" uuid NOT NULL,
	"batch_request_id" uuid NOT NULL,
	"section" "plain_language_summary_section" NOT NULL,
	"text" text NOT NULL,
	"incorporated_in_version" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "summary_corrections_batch_section_unique" UNIQUE("batch_request_id","section")
);
--> statement-breakpoint
ALTER TABLE "pre_consultation_summaries" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pre_consultation_summaries" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."pre_consultation_summary_status";--> statement-breakpoint
CREATE TYPE "public"."pre_consultation_summary_status" AS ENUM('generating', 'ready', 'updating', 'not_generated');--> statement-breakpoint
UPDATE "pre_consultation_summaries" SET "status" = CASE "status" WHEN 'pending' THEN 'generating' WHEN 'failed' THEN 'not_generated' ELSE "status" END;--> statement-breakpoint
ALTER TABLE "pre_consultation_summaries" ALTER COLUMN "status" SET DATA TYPE "public"."pre_consultation_summary_status" USING "status"::"public"."pre_consultation_summary_status";--> statement-breakpoint
ALTER TABLE "pre_consultation_summaries" ALTER COLUMN "status" SET DEFAULT 'generating';--> statement-breakpoint
ALTER TABLE "pre_consultation_summary_versions" ADD CONSTRAINT "summary_versions_summary_fk" FOREIGN KEY ("summary_id") REFERENCES "public"."pre_consultation_summaries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "summary_corrections" ADD CONSTRAINT "summary_corrections_summary_fk" FOREIGN KEY ("summary_id") REFERENCES "public"."pre_consultation_summaries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pre_consultation_summaries" DROP COLUMN "content";--> statement-breakpoint
ALTER TABLE "pre_consultation_summaries" DROP COLUMN "plain_language_content";--> statement-breakpoint
ALTER TABLE "pre_consultation_summaries" DROP COLUMN "includes_hce_history";--> statement-breakpoint
ALTER TABLE "pre_consultation_summaries" ADD COLUMN "confirm_request_id" uuid;--> statement-breakpoint
ALTER TABLE "pre_consultation_summaries" ADD CONSTRAINT "pre_consultation_summaries_confirmRequestId_unique" UNIQUE("confirm_request_id");