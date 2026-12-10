ALTER TYPE "public"."external_appointment_status" ADD VALUE 'in_attention';--> statement-breakpoint
ALTER TYPE "public"."external_appointment_status" ADD VALUE 'attended';--> statement-breakpoint
ALTER TABLE "audit_events" ADD COLUMN "details" jsonb;--> statement-breakpoint
ALTER TABLE "appointment_events" ADD COLUMN "attention_started_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "appointment_events" ADD COLUMN "attention_ended_at" timestamp with time zone;