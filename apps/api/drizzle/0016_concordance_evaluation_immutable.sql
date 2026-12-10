CREATE FUNCTION "reject_concordance_evaluation_change"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'concordance evaluation % cannot change', OLD."id" USING ERRCODE = 'restrict_violation';
END;
$$;--> statement-breakpoint
CREATE TRIGGER "concordance_evaluations_immutable" BEFORE UPDATE ON "concordance_evaluations" FOR EACH ROW EXECUTE FUNCTION "reject_concordance_evaluation_change"();
