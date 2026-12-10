import { sql } from '@backend/infra/db.ts';

const [fingerprint] = await sql<Record<string, string>[]>`
  select
    (select count(*) from appointments where external_id like 'ejemplo-%') as appointments,
    (select count(*) from appointments where external_id like 'ejemplo-%' and status = 'cancelled') as cancelled,
    (select count(*) from appointments where external_id like 'ejemplo-%' and status = 'attended') as attended,
    (select string_agg(status || ':' || n, ',' order by status) from (
      select pc.status, count(*) as n from pre_consultations pc
      join appointments a on a.id = pc.appointment_id
      where a.external_id like 'ejemplo-%' group by pc.status) s) as pre_consultations,
    (select string_agg(coalesce(urgency_source::text, 'none') || ':' || n, ',' order by urgency_source) from (
      select pc.urgency_source, count(*) as n from pre_consultations pc
      join appointments a on a.id = pc.appointment_id
      where a.external_id like 'ejemplo-%' group by pc.urgency_source) s) as urgency,
    (select sum(extract(epoch from attention_ended_at - attention_started_at))
      from appointments where external_id like 'ejemplo-%') as attention_seconds,
    (select count(*) from appointments a join diagnoses d on d.appointment_id = a.id
      where a.external_id like 'ejemplo-%' and a.record_first_opened_at < d.sealed_at) as opened_before_seal,
    (select string_agg(rating || ':' || n, ',' order by rating) from (
      select ce.rating, count(*) as n from concordance_evaluations ce
      join diagnoses d on d.id = ce.diagnosis_id
      join appointments a on a.id = d.appointment_id
      where a.external_id like 'ejemplo-%' group by ce.rating) s) as ratings,
    (select sum(u.cost_usd) from ai_usage u
      join pre_consultations pc on pc.id = u.pre_consultation_id
      join appointments a on a.id = pc.appointment_id
      where a.external_id like 'ejemplo-%') as ai_cost_usd,
    (select string_agg(seed::text, ',') from sample_data_sets) as sample_seeds
`;

console.log(JSON.stringify(fingerprint, null, 2));
await sql.end();
