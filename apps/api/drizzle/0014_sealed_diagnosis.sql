ALTER TABLE "diagnoses" ALTER COLUMN "icd10_code" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "diagnoses" DROP COLUMN "text";--> statement-breakpoint
ALTER TABLE "diagnoses" ADD COLUMN "note" text;--> statement-breakpoint
CREATE FUNCTION "reject_sealed_diagnosis_change"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD."status" = 'sealed' THEN
    RAISE EXCEPTION 'diagnosis % is sealed', OLD."id" USING ERRCODE = 'restrict_violation';
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE TRIGGER "diagnoses_sealed_immutable" BEFORE UPDATE OR DELETE ON "diagnoses" FOR EACH ROW EXECUTE FUNCTION "reject_sealed_diagnosis_change"();--> statement-breakpoint
CREATE FUNCTION "reject_sealed_study_finding_change"() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  "target_diagnosis_id" uuid;
BEGIN
  IF TG_OP = 'DELETE' THEN
    "target_diagnosis_id" := OLD."diagnosis_id";
  ELSE
    "target_diagnosis_id" := NEW."diagnosis_id";
  END IF;
  IF EXISTS (SELECT 1 FROM "diagnoses" WHERE "id" = "target_diagnosis_id" AND "status" = 'sealed')
    OR (TG_OP = 'UPDATE' AND EXISTS (SELECT 1 FROM "diagnoses" WHERE "id" = OLD."diagnosis_id" AND "status" = 'sealed')) THEN
    RAISE EXCEPTION 'diagnosis % is sealed', "target_diagnosis_id" USING ERRCODE = 'restrict_violation';
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE TRIGGER "study_findings_sealed_immutable" BEFORE INSERT OR UPDATE OR DELETE ON "study_findings" FOR EACH ROW EXECUTE FUNCTION "reject_sealed_study_finding_change"();
