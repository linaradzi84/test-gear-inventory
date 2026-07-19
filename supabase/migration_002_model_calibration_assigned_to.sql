-- Run this in the Supabase SQL editor for a project that already has the
-- original schema.sql applied. It brings an existing equipment table up
-- to date with: model, calibration_due, and assigned_to (renamed from
-- location).

alter table equipment rename column location to assigned_to;
alter table equipment add column model text;
alter table equipment add column calibration_due date;
