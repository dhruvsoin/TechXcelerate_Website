-- The server writes to these tables with the service role key, but service_role
-- only had SELECT on them. Without UPDATE:
--   * the Google Sheets sync appended rows but could not set sheets_synced = true,
--     so every registration stayed "unsynced" and the retry endpoint would
--     re-append them as duplicates;
--   * admins could not approve or reject International student IDs.
GRANT UPDATE ON public.registrations TO service_role;
GRANT UPDATE ON public.team_members TO service_role;
