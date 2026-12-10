CREATE TYPE "public"."appointment_event_outcome" AS ENUM('applied', 'ignored', 'unknown_reference');--> statement-breakpoint
CREATE TYPE "public"."external_appointment_status" AS ENUM('scheduled', 'cancelled');--> statement-breakpoint
CREATE TABLE "appointment_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" text NOT NULL,
	"type" text NOT NULL,
	"appointment_external_id" text NOT NULL,
	"patient_hce_id" text NOT NULL,
	"doctor_external_id" text NOT NULL,
	"specialty_slug" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"external_status" "external_appointment_status" NOT NULL,
	"external_updated_at" timestamp with time zone NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone,
	"outcome" "appointment_event_outcome",
	CONSTRAINT "appointment_events_eventId_unique" UNIQUE("event_id")
);
