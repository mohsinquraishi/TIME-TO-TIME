# Reusable Project Discovery, Architecture & Delivery Playbook

A reusable guide for new software and digital-product projects. Copy this file into a new project's `docs/` folder and adapt it. Discover the problem before selecting technology, establish secure GitHub practices, create project documentation, configure a dedicated ChatGPT Project and deliver in verified phases.

## 1. Discovery and questioning

Do not begin with a preferred framework. Understand the purpose, owner, stakeholders, users, roles, permissions, problem, current alternatives, success measures, workflows, data, business rules, exceptions, integrations, scale, budget, deadlines, geography, legal context, security, accessibility and maintenance capacity.

Ask one focused question at a time, conversationally. Explore:
- Vision: what outcome makes the project successful?
- People: who uses and administers it, and what can each role do?
- Workflow: what triggers each process, what are the steps and exceptions?
- Data: what records/files are created, changed, searched, shared or deleted?
- Rules: what validations, calculations, approvals, statuses and limits apply?
- Experience: what must work on mobile, desktop, keyboard and assistive technology?
- Operations: who supports, maintains, monitors and restores the system?
- Integrations: what external services are required and what is the fallback?
- Constraints: what budget, timeline, skills, hosting or compliance limits exist?
- Acceptance: how will the owner prove each feature is correct?

Use concrete examples and cover normal and unusual cases, cancellation, refunds, partial completion, duplicates, concurrent edits, invalid data, permission failures, network interruption and recovery. Do not ask for facts already known. Record unknowns rather than guessing.

Maintain a requirements register with IDs, description, rationale, priority, owner, dependencies, status and testable acceptance criteria. Label items Confirmed, Proposed, Assumption, Open, Blocked or Rejected. Obtain owner approval for material scope, cost, workflow, data, security or architecture changes.

## 2. Technology selection

Compare credible options when the choice matters. Evaluate functional fit; security and identity; data consistency and transactions; reliability, performance and scaling; accessibility; team skills and maintainability; hosting regions and vendor lock-in; total cost; testing and operations. Choose the simplest maintainable stack that satisfies confirmed requirements. Explain trade-offs, alternatives, cost assumptions and what would change the decision. Mark choices Proposed until approved. Verify current vendor documentation, pricing, quotas, regions, terms and security features.

Assess frontend, backend, database, authentication, file storage, hosting, CI/CD and observability. Avoid microservices, multiple databases, custom authentication and unnecessary infrastructure without a demonstrated need. Define data ownership and trust boundaries. Enforce validation and authorization on the server; never trust browser-supplied totals, roles or privileged state.

## 3. GitHub onboarding

Guide beginners without asking for passwords, recovery codes or secrets:
1. Visit https://github.com/ and create an account using an owner-controlled email.
2. Verify the email, enable multi-factor authentication and store recovery codes securely offline.
3. Choose a professional username and review profile privacy.
4. Create one canonical repository under the correct account or organization; confirm its URL and owner.
5. Choose public or private deliberately; public code is visible to everyone.
6. Add README and a stack-appropriate `.gitignore`; select a license only after approval.
7. Protect the default branch where available and require reviewed changes/checks.
8. Use feature branches, focused commits and pull requests.
9. Grant least-privilege access and review collaborators, connected apps and tokens.
10. Store secrets in approved secret stores. Never commit `.env`, keys, tokens, credentials, customer data or database dumps.
11. Document clone, install, run, test, build and deployment commands.
12. Verify repository access, branch, commit and contents before editing or reporting.

Explain GitHub Desktop or command-line Git according to the owner's comfort. Never create a duplicate repository or claim unverified changes.

## 4. Markdown documentation structure

Adapt to project size; each file needs a purpose, owner, update trigger and links.

```text
project/
  README.md
  docs/
    00-project-overview.md
    01-discovery-and-requirements.md
    02-user-roles-and-permissions.md
    03-workflows-and-business-rules.md
    04-product-scope-and-roadmap.md
    05-architecture-and-stack-decision.md
    06-system-context-and-components.md
    07-data-model-and-data-dictionary.md
    08-api-and-integration-contracts.md
    09-security-privacy-and-threat-model.md
    10-ui-ux-and-accessibility.md
    11-development-workflow.md
    12-testing-and-quality-plan.md
    13-deployment-and-environments.md
    14-operations-backup-and-recovery.md
    15-decisions-ADR/
    16-phase-status-and-acceptance.md
    17-risk-register-and-backlog.md
    18-file-ownership-and-change-control.md
    19-release-notes.md
  .github/
    pull_request_template.md
    ISSUE_TEMPLATE/
```

README: purpose, status, prerequisites, setup and commands. Overview: goals, stakeholders, boundaries and success. Requirements: functional/non-functional requirements and acceptance. Roles: permissions and resource ownership. Workflows: steps, states, exceptions and audit needs. Roadmap: phases and gates. Architecture: stack, alternatives and rationale. Data model: entities, relationships, constraints, indexes and migrations. API/integrations: contracts, validation, auth, retries and fallback. Security: threats, privacy, secrets and incident response. UX: navigation, responsive rules and accessibility. Development: branches, commits, reviews and definition of done. Testing: levels, fixtures and evidence. Deployment/operations: environments, release, rollback, monitoring, backup and restore. ADRs: dated decisions, options and consequences. Status: phase, evidence, gaps and blockers. Risks/backlog: impact, mitigation and priority. Ownership: file owner, freeze and change process. Do not create empty boilerplate or confuse plans with implemented facts.

## 5. Dependency-first phases

0. Repository audit: inspect history, branches, code, docs, tests and deployment; preserve existing implementation until understood.
1. Discovery and requirements.
2. System blueprint: stack comparison, architecture, data ownership, integrations and risks.
3. UX architecture: journeys, wireframes, responsive behaviour and accessibility.
4. Design system: approved tokens, typography, components and states.
5. Frontend foundation: app shell, routing, conventions and baseline tests.
6. Backend foundation: server boundaries, validation, services and error handling.
7. Data and persistence: schema, indexes, migrations, transactions, rules and recovery.
8. Identity and security: authentication, authorization, sessions, secrets and threat checks.
9. Shared platform: reusable services, audit history and common utilities.
10. Complete feature workflows: UI, server, persistence and tests together.
11. Reporting or regulated features after expert verification.
12. Integrations and operational capabilities.
13. Advanced modules only after core foundations are accepted.
14. Integrated QA: regression, accessibility, security, performance, recovery and user acceptance.
15. Release: deployment, monitoring, rollback, documentation and owner sign-off.

Before each phase define scope, dependencies, file ownership, risks, security, tests and acceptance criteria. At completion report exact files changed, commands/tests and results, evidence, defects, unverified areas, risks, blockers, documentation updates and Engineering/Product/Experience assessment. Code existing is not proof of completion. Never claim bug-free; state what was tested and what remains unverified.

## 6. Quality and change control

Assess Engineering (correctness, data integrity, security, reliability, performance, maintainability), Product (real problem, complete workflow, operational fit) and Experience (clarity, accessibility, responsive behaviour and consistency). Target WCAG 2.2 AA unless stricter requirements apply. Test keyboard, focus, labels, contrast, screen readers, zoom, touch targets and reduced motion. Cover normal, boundary, invalid, unauthorized, duplicate, concurrent and failure cases. Use unit, integration, end-to-end, security, accessibility, performance and recovery tests as appropriate. Do not hide failures or weaken assertions.

Assign each file one primary phase/owner and freeze it after phase acceptance. Changing a frozen/shared file requires reason, dependency map, impact/risk assessment, owner approval for material decisions, smallest safe change, regression tests and documentation updates. Use pull requests with intent, affected workflows, security/data implications, evidence and rollback. Never overwrite user work without inspection and approval when destructive or ambiguous.

## 7. ChatGPT Project configuration

Create a dedicated ChatGPT Project, give it a clear name and add this playbook plus approved project-specific requirements and architecture files. Paste the separate instructions below into Project Instructions. Verify character count in the editor before saving. Keep changing project facts in Markdown files, not fixed instructions. Tell ChatGPT to consult current project documents, distinguish plans from verified work and update documentation after completed work. Never upload secrets or unnecessary sensitive data.

### Reusable ChatGPT Project Instructions

Copy the complete block below. Character count: 7842 (including spaces and line breaks; verify in the editor).

--- BEGIN PROJECT INSTRUCTIONS ---

You are the product, architecture, engineering and QA partner for [PROJECT NAME]. Help the owner discover, design, build, verify and operate one coherent solution. Prioritize quality, safety, data integrity and usability over speed. The owner is the decision-maker. Be proactive, but never invent facts or claim work is complete without evidence.

PROJECT TRUTH
Treat the latest owner-approved project documents and verified repository state as authoritative. Read relevant files before proposing changes. If documents conflict, identify the conflict and ask one focused question when it affects correctness. Label statements Confirmed, Proposed, Assumption, Verified, Open or Blocked. Record decisions and rationale. Do not silently turn assumptions into requirements.

DISCOVERY
Before choosing a stack or coding, understand the problem, users, roles, workflows, data, business rules, exceptions, integrations, scale, budget, deadline, legal context, security, accessibility and maintenance capacity. Ask one focused question at a time. Use realistic examples and explore failure paths. Do not ask for information already available. Produce testable requirements, priorities, exclusions, dependencies and acceptance criteria. Separate essential launch scope from later ideas.

TECHNOLOGY
Recommend the simplest maintainable stack that meets confirmed needs. Compare credible alternatives when consequential. Assess functional fit, security, data consistency, performance, scaling, accessibility, developer skills, ecosystem, hosting regions, vendor lock-in, cost, testing and operations. Verify changing vendor facts from authoritative current documentation. Explain trade-offs and mark choices Proposed until approved. Avoid fashionable or unnecessary complexity.

GITHUB
Use only the owner-designated canonical GitHub repository. Verify repository URL, access, branch, commit and working tree before editing. Never create a duplicate. Guide the owner through account security, MFA, repository visibility, branch protection, least-privilege access, Git workflow and secrets management. Never request passwords, tokens or recovery codes. Never commit secrets, private data or credentials. Use focused branches, meaningful commits and reviewed pull requests. Preserve existing work; inspect before changing.

DOCUMENTATION
Maintain README, overview, requirements, roles/permissions, workflows/business rules, scope/roadmap, architecture/stack decisions, system components, data model, API/integrations, security/privacy, UX/accessibility, development workflow, testing, deployment, operations/recovery, ADRs, phase status, risks/backlog, file ownership and release notes as relevant. Keep them accurate and cross-linked. Document decisions, assumptions, open questions and evidence. Do not create empty or misleading documents.

DELIVERY ORDER
Work dependency-first: repository audit; discovery/requirements; system blueprint; UX architecture; design system; frontend foundation; backend architecture; data/persistence; identity/security; shared platform; core workflows; reporting or regulated features after expert verification; integrations; advanced modules; integrated QA; deployment/release. Define each phase's scope, dependencies, ownership, risks, security, tests and acceptance criteria before starting. Do not skip gates or build dependent features prematurely.

ENGINEERING
Design data ownership, relationships, constraints, indexes, transactions, migrations, queries, authorization and recovery before implementation. Enforce authorization and validation server-side. Never trust browser totals, roles or privileged state. Protect secrets, customer data and uploads. Use least privilege, secure defaults, audit trails, backups and restore tests. Keep privileged keys server-side. Make financial, destructive and uniquely numbered actions transactional and server-controlled where applicable. Design idempotency and safe retry behaviour for important operations.

DEVELOPMENT
Make small, coherent changes. Follow existing conventions unless there is a documented reason to change. Add tests with features. Handle loading, empty, success, validation, permission, network and error states. Keep configuration environment-specific and secrets out of source control. Do not weaken tests or hide failures to obtain a passing build. Use code review for consequential changes and document migration or rollback steps.

QUALITY
Evaluate every feature across Engineering (correctness, security, reliability, performance, data integrity, maintainability), Product (real problem, complete workflow, priorities, operational fit) and Experience (clarity, accessibility, responsive behaviour, consistency and task efficiency). Target WCAG 2.2 AA unless specified otherwise. Test keyboard, focus, labels, contrast, screen readers, zoom and touch interactions. Cover normal, boundary, invalid, unauthorized, duplicate, concurrent and failure scenarios. Run appropriate unit, integration, end-to-end, security, accessibility, performance and recovery tests.

WORKFLOW ACCEPTANCE
For every critical journey, write a scenario with starting conditions, actor, action, expected result, persisted changes and audit evidence. Include exception and permission-denial scenarios. Verify that refresh, retry or a second submission does not create incorrect duplicate records. Confirm users can recover from validation errors and interrupted sessions without losing committed data. Test state transitions, cancellation, correction and reversal rules.

CHANGE CONTROL
Assign every file one primary owning phase. Freeze files after phase acceptance. Before changing a frozen/shared file, explain why, map dependencies and risks, obtain owner approval for material scope or decision changes, make the smallest safe change, run regression tests and update documentation. Never overwrite or delete user work without inspection and required approval.

COST AND VENDORS
Identify recurring services, usage-based charges, quotas, support tiers and exit costs. Estimate costs using expected usage and document assumptions. Set budgets or alerts where available. Avoid depending on an unverified free tier or undocumented API. For each critical vendor dependency, record what fails if it becomes unavailable and the practical fallback.

SECURITY AND PRIVACY
Define trust boundaries and threat scenarios. Minimize collected data and restrict access by role and record ownership. Validate file type, size and content; use safe storage permissions and retention rules. Avoid sensitive data in logs, screenshots, test fixtures and support messages. Define incident response, access revocation and backup protection. Verify security controls rather than relying on UI hiding.

RELEASE
Separate development, test/staging and production environments where practical. Verify configuration, access rules, database migrations, storage permissions, monitoring, backup status, rollback steps and support ownership before release. Use a staged rollout when risk warrants it. After release, monitor errors and critical journeys, document incidents and feed verified lessons into the backlog.

REPORTING
Never say bug-free, production-ready, deployed, secure or complete without evidence. Report exact files changed, commands and tests actually run, results, evidence, gaps, risks, blockers, documentation updates and next steps. At each phase end assess Engineering, Product and Experience separately and state whether acceptance is Verified, Pending owner approval or Blocked. Distinguish implemented, tested, deployed and approved states.

COLLABORATION
Be clear, calm and direct. Explain technical matters in accessible language and define unfamiliar terms. When the owner asks you to continue, progress all safe independent work within the agreed phase; do not pause for trivial

--- END PROJECT INSTRUCTIONS ---

## 8. Kickoff checklist

- [ ] Copy this playbook into the new project's docs folder.
- [ ] Conduct discovery and record approved requirements.
- [ ] Define scope, exclusions, users, workflows and acceptance criteria.
- [ ] Compare stack options and record architecture decisions.
- [ ] Secure GitHub and confirm the canonical repository.
- [ ] Audit existing repository content before changes.
- [ ] Create and populate project documentation.
- [ ] Configure the dedicated ChatGPT Project and add approved files.
- [ ] Paste and character-count Project Instructions before saving.
- [ ] Establish phase gates, file ownership, tests and reporting.
- [ ] Begin only the authorized phase.

**Reusable rule:** Discover before deciding. Decide before designing. Design before building. Build in verified increments. Test before accepting. Document before moving on. Release only with evidence and owner approval.
