-- Require authentication for inserting reports (in-house app only)
drop policy if exists "Anyone can insert expense reports" on public.expense_reports;

create policy "Authenticated users can insert reports"
  on public.expense_reports for insert
  to authenticated
  with check (true);
