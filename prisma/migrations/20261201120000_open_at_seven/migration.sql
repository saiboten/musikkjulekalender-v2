-- Days now open at 07:00 Oslo time (06:00 UTC) instead of 09:00 (08:00 UTC).
UPDATE "Day"
SET "date" = "date" - INTERVAL '2 hours'
WHERE "date"::time = '08:00:00';
