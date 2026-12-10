CREATE TABLE "sample_data_sets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"seed" integer NOT NULL,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL
);
