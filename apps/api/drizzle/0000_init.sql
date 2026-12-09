CREATE TYPE "public"."ai_image_interpretation_status" AS ENUM('pending', 'completed', 'failed', 'unsupported');--> statement-breakpoint
CREATE TYPE "public"."ai_usage_source" AS ENUM('follow_up_question', 'clinical_summary');--> statement-breakpoint
CREATE TYPE "public"."anamnesis_message_sender" AS ENUM('patient', 'tree', 'ai');--> statement-breakpoint
CREATE TYPE "public"."appointment_status" AS ENUM('scheduled', 'cancelled', 'in_progress', 'attended');--> statement-breakpoint
CREATE TYPE "public"."concordance_rating" AS ENUM('matches', 'partial', 'does_not_match');--> statement-breakpoint
CREATE TYPE "public"."diagnosis_status" AS ENUM('draft', 'sealed');--> statement-breakpoint
CREATE TYPE "public"."pre_consultation_status" AS ENUM('not_started', 'in_progress', 'completed', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."question_node_type" AS ENUM('open', 'single_choice', 'multiple_selection', 'scale');--> statement-breakpoint
CREATE TYPE "public"."question_tree_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."study_type" AS ENUM('chest_xray');--> statement-breakpoint
CREATE TYPE "public"."pre_consultation_summary_status" AS ENUM('pending', 'ready', 'failed');--> statement-breakpoint
CREATE TYPE "public"."urgency_source" AS ENUM('tree', 'ai');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('patient', 'doctor', 'admin');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('active', 'blocked', 'inactive');--> statement-breakpoint
CREATE TABLE "doctor_specialties" (
	"doctor_id" uuid NOT NULL,
	"specialty_id" uuid NOT NULL,
	CONSTRAINT "doctor_specialties_doctor_id_specialty_id_pk" PRIMARY KEY("doctor_id","specialty_id")
);
--> statement-breakpoint
CREATE TABLE "doctors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"license_number" text NOT NULL,
	"external_id" text NOT NULL,
	CONSTRAINT "doctors_userId_unique" UNIQUE("user_id"),
	CONSTRAINT "doctors_licenseNumber_unique" UNIQUE("license_number"),
	CONSTRAINT "doctors_externalId_unique" UNIQUE("external_id")
);
--> statement-breakpoint
CREATE TABLE "patients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"dni" text NOT NULL,
	"dni_index" text NOT NULL,
	"birth_date" text NOT NULL,
	"sex" text NOT NULL,
	"phone" text,
	"hce_id" text,
	CONSTRAINT "patients_userId_unique" UNIQUE("user_id"),
	CONSTRAINT "patients_dniIndex_unique" UNIQUE("dni_index"),
	CONSTRAINT "patients_hceId_unique" UNIQUE("hce_id")
);
--> statement-breakpoint
CREATE TABLE "specialties" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "specialties_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"role" "user_role" NOT NULL,
	"status" "user_status" DEFAULT 'active' NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"email_index" text NOT NULL,
	"password_hash" text NOT NULL,
	"failed_login_attempts" integer DEFAULT 0 NOT NULL,
	"blocked_until" timestamp with time zone,
	"last_access_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_emailIndex_unique" UNIQUE("email_index")
);
--> statement-breakpoint
CREATE TABLE "question_node_options" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"node_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"text" text NOT NULL,
	"next_node_id" uuid,
	"is_alarm_symptom" boolean DEFAULT false NOT NULL,
	"is_exclusive" boolean DEFAULT false NOT NULL,
	"is_other" boolean DEFAULT false NOT NULL,
	CONSTRAINT "question_node_options_nodeId_position_unique" UNIQUE("node_id","position")
);
--> statement-breakpoint
CREATE TABLE "question_nodes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tree_id" uuid NOT NULL,
	"key" text NOT NULL,
	"text" text NOT NULL,
	"type" "question_node_type" NOT NULL,
	"is_initial" boolean DEFAULT false NOT NULL,
	"next_node_id" uuid,
	CONSTRAINT "question_nodes_treeId_key_unique" UNIQUE("tree_id","key")
);
--> statement-breakpoint
CREATE TABLE "question_trees" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"specialty_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"status" "question_tree_status" NOT NULL,
	"author_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_trees_specialtyId_version_unique" UNIQUE("specialty_id","version")
);
--> statement-breakpoint
CREATE TABLE "appointments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"external_id" text NOT NULL,
	"patient_id" uuid NOT NULL,
	"doctor_id" uuid NOT NULL,
	"specialty_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"status" "appointment_status" DEFAULT 'scheduled' NOT NULL,
	"attention_started_at" timestamp with time zone,
	"attention_ended_at" timestamp with time zone,
	"external_updated_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "appointments_externalId_unique" UNIQUE("external_id")
);
--> statement-breakpoint
CREATE TABLE "pre_consultations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"appointment_id" uuid NOT NULL,
	"question_tree_id" uuid,
	"status" "pre_consultation_status" DEFAULT 'not_started' NOT NULL,
	"is_urgent" boolean DEFAULT false NOT NULL,
	"urgency_source" "urgency_source",
	"ai_consent_accepted" boolean,
	"ai_consent_decided_at" timestamp with time zone,
	"ai_consent_text_version" text,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pre_consultations_appointmentId_unique" UNIQUE("appointment_id")
);
--> statement-breakpoint
CREATE TABLE "anamnesis_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pre_consultation_id" uuid NOT NULL,
	"order" integer NOT NULL,
	"sender" "anamnesis_message_sender" NOT NULL,
	"question_node_id" uuid,
	"text" text NOT NULL,
	"client_message_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "anamnesis_messages_preConsultationId_order_unique" UNIQUE("pre_consultation_id","order"),
	CONSTRAINT "anamnesis_messages_preConsultationId_clientMessageId_unique" UNIQUE("pre_consultation_id","client_message_id")
);
--> statement-breakpoint
CREATE TABLE "pre_consultation_summaries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pre_consultation_id" uuid NOT NULL,
	"status" "pre_consultation_summary_status" DEFAULT 'pending' NOT NULL,
	"content" text,
	"plain_language_content" text,
	"includes_hce_history" boolean DEFAULT false NOT NULL,
	"confirmed_by_patient_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pre_consultation_summaries_preConsultationId_unique" UNIQUE("pre_consultation_id")
);
--> statement-breakpoint
CREATE TABLE "ai_image_interpretations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"attached_study_id" uuid NOT NULL,
	"status" "ai_image_interpretation_status" DEFAULT 'pending' NOT NULL,
	"model" text NOT NULL,
	"model_version" text NOT NULL,
	"interpretation" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ai_image_interpretations_attachedStudyId_unique" UNIQUE("attached_study_id")
);
--> statement-breakpoint
CREATE TABLE "attached_studies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pre_consultation_id" uuid NOT NULL,
	"type" "study_type" NOT NULL,
	"study_date" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"storage_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "attached_studies_storageKey_unique" UNIQUE("storage_key")
);
--> statement-breakpoint
CREATE TABLE "concordance_evaluations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"diagnosis_id" uuid NOT NULL,
	"ai_image_interpretation_id" uuid NOT NULL,
	"rating" "concordance_rating" NOT NULL,
	"comment" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "concordance_evaluations_aiImageInterpretationId_unique" UNIQUE("ai_image_interpretation_id")
);
--> statement-breakpoint
CREATE TABLE "diagnoses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"appointment_id" uuid NOT NULL,
	"doctor_id" uuid NOT NULL,
	"icd10_code" text,
	"text" text NOT NULL,
	"status" "diagnosis_status" DEFAULT 'draft' NOT NULL,
	"sealed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "diagnoses_appointmentId_unique" UNIQUE("appointment_id")
);
--> statement-breakpoint
CREATE TABLE "icd10_codes" (
	"code" text PRIMARY KEY NOT NULL,
	"description" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "study_findings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"diagnosis_id" uuid NOT NULL,
	"attached_study_id" uuid NOT NULL,
	"text" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_usage" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source" "ai_usage_source" NOT NULL,
	"pre_consultation_id" uuid,
	"model" text NOT NULL,
	"input_tokens" integer NOT NULL,
	"output_tokens" integer NOT NULL,
	"cache_creation_input_tokens" integer DEFAULT 0 NOT NULL,
	"cache_read_input_tokens" integer DEFAULT 0 NOT NULL,
	"cost_usd" numeric(12, 6) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text,
	"ip_address" text,
	"device" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "doctor_specialties" ADD CONSTRAINT "doctor_specialties_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_specialties" ADD CONSTRAINT "doctor_specialties_specialty_id_specialties_id_fk" FOREIGN KEY ("specialty_id") REFERENCES "public"."specialties"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patients" ADD CONSTRAINT "patients_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_node_options" ADD CONSTRAINT "question_node_options_node_id_question_nodes_id_fk" FOREIGN KEY ("node_id") REFERENCES "public"."question_nodes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_node_options" ADD CONSTRAINT "question_node_options_next_node_id_question_nodes_id_fk" FOREIGN KEY ("next_node_id") REFERENCES "public"."question_nodes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_nodes" ADD CONSTRAINT "question_nodes_tree_id_question_trees_id_fk" FOREIGN KEY ("tree_id") REFERENCES "public"."question_trees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_nodes" ADD CONSTRAINT "question_nodes_next_node_id_question_nodes_id_fk" FOREIGN KEY ("next_node_id") REFERENCES "public"."question_nodes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_trees" ADD CONSTRAINT "question_trees_specialty_id_specialties_id_fk" FOREIGN KEY ("specialty_id") REFERENCES "public"."specialties"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_trees" ADD CONSTRAINT "question_trees_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_specialty_id_specialties_id_fk" FOREIGN KEY ("specialty_id") REFERENCES "public"."specialties"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pre_consultations" ADD CONSTRAINT "pre_consultations_appointment_id_appointments_id_fk" FOREIGN KEY ("appointment_id") REFERENCES "public"."appointments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pre_consultations" ADD CONSTRAINT "pre_consultations_question_tree_id_question_trees_id_fk" FOREIGN KEY ("question_tree_id") REFERENCES "public"."question_trees"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anamnesis_messages" ADD CONSTRAINT "anamnesis_messages_pre_consultation_id_pre_consultations_id_fk" FOREIGN KEY ("pre_consultation_id") REFERENCES "public"."pre_consultations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anamnesis_messages" ADD CONSTRAINT "anamnesis_messages_question_node_id_question_nodes_id_fk" FOREIGN KEY ("question_node_id") REFERENCES "public"."question_nodes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pre_consultation_summaries" ADD CONSTRAINT "pre_consultation_summaries_pre_consultation_fk" FOREIGN KEY ("pre_consultation_id") REFERENCES "public"."pre_consultations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_image_interpretations" ADD CONSTRAINT "ai_image_interpretations_attached_study_fk" FOREIGN KEY ("attached_study_id") REFERENCES "public"."attached_studies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attached_studies" ADD CONSTRAINT "attached_studies_pre_consultation_id_pre_consultations_id_fk" FOREIGN KEY ("pre_consultation_id") REFERENCES "public"."pre_consultations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concordance_evaluations" ADD CONSTRAINT "concordance_evaluations_diagnosis_id_diagnoses_id_fk" FOREIGN KEY ("diagnosis_id") REFERENCES "public"."diagnoses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concordance_evaluations" ADD CONSTRAINT "concordance_evaluations_interpretation_fk" FOREIGN KEY ("ai_image_interpretation_id") REFERENCES "public"."ai_image_interpretations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diagnoses" ADD CONSTRAINT "diagnoses_appointment_id_appointments_id_fk" FOREIGN KEY ("appointment_id") REFERENCES "public"."appointments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diagnoses" ADD CONSTRAINT "diagnoses_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "study_findings" ADD CONSTRAINT "study_findings_diagnosis_id_diagnoses_id_fk" FOREIGN KEY ("diagnosis_id") REFERENCES "public"."diagnoses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "study_findings" ADD CONSTRAINT "study_findings_attached_study_id_attached_studies_id_fk" FOREIGN KEY ("attached_study_id") REFERENCES "public"."attached_studies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_usage" ADD CONSTRAINT "ai_usage_pre_consultation_id_pre_consultations_id_fk" FOREIGN KEY ("pre_consultation_id") REFERENCES "public"."pre_consultations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;