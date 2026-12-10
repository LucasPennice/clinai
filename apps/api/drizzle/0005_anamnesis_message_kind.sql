CREATE TYPE "public"."anamnesis_message_kind" AS ENUM('question', 'answer', 'urgent_care_notice', 'closing_notice');--> statement-breakpoint
ALTER TABLE "anamnesis_messages" ADD COLUMN "kind" "anamnesis_message_kind";--> statement-breakpoint
UPDATE "anamnesis_messages" SET "kind" = CASE
  WHEN "sender" = 'patient' THEN 'answer'::"anamnesis_message_kind"
  WHEN "question_node_id" IS NULL THEN 'urgent_care_notice'::"anamnesis_message_kind"
  ELSE 'question'::"anamnesis_message_kind"
END;--> statement-breakpoint
ALTER TABLE "anamnesis_messages" ALTER COLUMN "kind" SET NOT NULL;
