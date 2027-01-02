UPDATE "Profile"
SET "profileCode" = 'VM-' || upper(substr(replace("id"::text, '-', ''), 1, 10))
WHERE "profileCode" LIKE 'VM-%';
