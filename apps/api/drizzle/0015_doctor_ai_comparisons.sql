CREATE TYPE "public"."doctor_ai_comparison_status" AS ENUM('generating', 'ready', 'failed');--> statement-breakpoint
ALTER TYPE "public"."ai_usage_source" ADD VALUE 'doctor_ai_comparison';--> statement-breakpoint
CREATE TABLE "doctor_ai_comparisons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"diagnosis_id" uuid NOT NULL,
	"ai_image_interpretation_id" uuid NOT NULL,
	"status" "doctor_ai_comparison_status" DEFAULT 'generating' NOT NULL,
	"content" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "doctor_ai_comparisons_aiImageInterpretationId_unique" UNIQUE("ai_image_interpretation_id")
);
--> statement-breakpoint
ALTER TABLE "doctor_ai_comparisons" ADD CONSTRAINT "doctor_ai_comparisons_diagnosis_id_diagnoses_id_fk" FOREIGN KEY ("diagnosis_id") REFERENCES "public"."diagnoses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_ai_comparisons" ADD CONSTRAINT "doctor_ai_comparisons_interpretation_fk" FOREIGN KEY ("ai_image_interpretation_id") REFERENCES "public"."ai_image_interpretations"("id") ON DELETE cascade ON UPDATE no action;