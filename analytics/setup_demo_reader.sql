-- Run in Neon SQL Editor after analytics/seed.py (owner role).
-- Replace <demo-password> before executing. Never commit a real password.

CREATE ROLE demo_reader LOGIN PASSWORD '<demo-password>';
GRANT CONNECT ON DATABASE neondb TO demo_reader;
GRANT USAGE ON SCHEMA public TO demo_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO demo_reader;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO demo_reader;

-- Reader connection string shape (direct host, not pooler):
-- postgresql://demo_reader:<demo-password>@ep-xxx.REGION.aws.neon.tech/neondb?sslmode=require
