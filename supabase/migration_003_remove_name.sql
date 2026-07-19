-- Run this in the Supabase SQL editor. "Name" is dropped -- Model is now
-- the primary human-readable identifier alongside the asset tag.

alter table equipment drop column name;
