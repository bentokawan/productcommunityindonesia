-- CMS staff policies + audit triggers for T-20 .. T-25, scoped FAQ visibility for T-11

-- T-20 event_speakers: staff full CRUD
create policy event_speakers_select_staff on public.event_speakers
  for select to authenticated
  using ((select private.is_staff()));

create policy event_speakers_write_staff on public.event_speakers
  for all to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

-- T-21 event_agenda_items: staff full CRUD
create policy event_agenda_items_select_staff on public.event_agenda_items
  for select to authenticated
  using ((select private.is_staff()));

create policy event_agenda_items_write_staff on public.event_agenda_items
  for all to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

-- T-22 event_sessions: staff full CRUD
create policy event_sessions_select_staff on public.event_sessions
  for select to authenticated
  using ((select private.is_staff()));

create policy event_sessions_write_staff on public.event_sessions
  for all to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

-- T-23 templates: staff full CRUD (including unpublished)
create policy templates_select_staff on public.templates
  for select to authenticated
  using ((select private.is_staff()));

create policy templates_write_staff on public.templates
  for all to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

-- T-24 template_sections: staff full CRUD
create policy template_sections_select_staff on public.template_sections
  for select to authenticated
  using ((select private.is_staff()));

create policy template_sections_write_staff on public.template_sections
  for all to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

-- T-25 template_bundles: staff full CRUD (including unpublished)
create policy template_bundles_select_staff on public.template_bundles
  for select to authenticated
  using ((select private.is_staff()));

create policy template_bundles_write_staff on public.template_bundles
  for all to authenticated
  using ((select private.is_staff()))
  with check ((select private.is_staff()));

-- T-11 faqs: a FAQ scoped to an event/template is public only while its parent is published
-- (events/templates RLS filters the subqueries for anon). Home FAQs (both FKs null) keep `is_published`.
drop policy faqs_select_public on public.faqs;

create policy faqs_select_public on public.faqs
  for select to anon
  using (
    is_published
    and (event_id is null or exists (select 1 from public.events e where e.id = event_id))
    and (template_id is null or exists (select 1 from public.templates t where t.id = template_id))
  );

-- T-15 audit: change log for the new tables
create trigger event_speakers_audit after insert or update or delete on public.event_speakers
  for each row execute function private.log_change();
create trigger event_agenda_items_audit after insert or update or delete on public.event_agenda_items
  for each row execute function private.log_change();
create trigger event_sessions_audit after insert or update or delete on public.event_sessions
  for each row execute function private.log_change();
create trigger templates_audit after insert or update or delete on public.templates
  for each row execute function private.log_change();
create trigger template_sections_audit after insert or update or delete on public.template_sections
  for each row execute function private.log_change();
create trigger template_bundles_audit after insert or update or delete on public.template_bundles
  for each row execute function private.log_change();
