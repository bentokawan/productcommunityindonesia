-- T-11 faqs: optional scope to one event or one template (home FAQ = both null)

alter table public.faqs
  add column event_id uuid
    references public.events (id) on delete cascade,
  add column template_id uuid
    references public.templates (id) on delete cascade,
  add constraint faqs_single_scope_check check (num_nonnulls(event_id, template_id) <= 1);

create index faqs_event_id_idx on public.faqs (event_id);
create index faqs_template_id_idx on public.faqs (template_id);
