# Contributing to DomainPortal

## Local development

Run `npm ci`, create a local `.env` from the example, set a unique JWT secret and run `npm run dev`. Use an empty development database.

Read the project [README](README.md) for platform-specific instructions and current limitations.

## Validate a change

`npm run build`; `npm test` requires a disposable test database and a synthetic administrator fixture.

Review tenant isolation and role-specific views with fictional records. Never point the tests at a live Supabase project or customer data.

Run the relevant checks before submitting a change. Do not claim an untested platform, deployment or integration is verified.

## Change guidelines

- Keep changes focused and explain the user-facing behavior.
- Preserve existing functionality, accessibility and supported platforms.
- Include relevant tests or manual verification steps.
- Update the README when setup, interfaces, or configuration changes.
- Submit small, descriptive commits. Review the diff for unrelated generated files and confidential information.

## Privacy and security

Do not commit client submissions, database exports, personal records, Google/Firebase server credentials, Supabase service-role keys or `.env` files.

Use synthetic test fixtures and never test against a production account or data store without explicit authorization. See [SECURITY.md](SECURITY.md) for how to report security issues.

## Licensing

Review any license and asset credits included with the repository before contributing or redistributing work. If a license has not been supplied, seek the maintainer's permission instead of assuming an open-source license.
