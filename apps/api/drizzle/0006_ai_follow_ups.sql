CREATE TYPE "public"."ai_follow_up_status" AS ENUM('generating', 'failed', 'asked', 'answered', 'skipped');--> statement-breakpoint
ALTER TYPE "public"."anamnesis_message_kind" ADD VALUE 'follow_up_question';--> statement-breakpoint
ALTER TYPE "public"."anamnesis_message_kind" ADD VALUE 'follow_up_answer';--> statement-breakpoint
CREATE TABLE "ai_follow_ups" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pre_consultation_id" uuid NOT NULL,
	"question_node_id" uuid NOT NULL,
	"trigger_message_id" uuid NOT NULL,
	"resume_node_id" uuid,
	"status" "ai_follow_up_status" DEFAULT 'generating' NOT NULL,
	"question" text,
	"options" text,
	"is_possible_alarm" boolean DEFAULT false NOT NULL,
	"question_message_id" uuid,
	"action_request_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ai_follow_ups_triggerMessageId_unique" UNIQUE("trigger_message_id"),
	CONSTRAINT "ai_follow_ups_actionRequestId_unique" UNIQUE("action_request_id")
);
--> statement-breakpoint
ALTER TABLE "ai_follow_ups" ADD CONSTRAINT "ai_follow_ups_pre_consultation_id_pre_consultations_id_fk" FOREIGN KEY ("pre_consultation_id") REFERENCES "public"."pre_consultations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_follow_ups" ADD CONSTRAINT "ai_follow_ups_question_node_id_question_nodes_id_fk" FOREIGN KEY ("question_node_id") REFERENCES "public"."question_nodes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_follow_ups" ADD CONSTRAINT "ai_follow_ups_trigger_message_id_anamnesis_messages_id_fk" FOREIGN KEY ("trigger_message_id") REFERENCES "public"."anamnesis_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_follow_ups" ADD CONSTRAINT "ai_follow_ups_resume_node_id_question_nodes_id_fk" FOREIGN KEY ("resume_node_id") REFERENCES "public"."question_nodes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_follow_ups" ADD CONSTRAINT "ai_follow_ups_question_message_id_anamnesis_messages_id_fk" FOREIGN KEY ("question_message_id") REFERENCES "public"."anamnesis_messages"("id") ON DELETE set null ON UPDATE no action;