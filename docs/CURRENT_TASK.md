# Current Task — Phase 11 Operational Bookkeeping

**Updated:** 26 December 2026  
**Repository:** `mohsinquraishi/TIME-TO-TIME`  
**Branch:** `docs/phase-11-operational-bookkeeping-scope`  
**Current phase:** Phase 11 — Finance and reporting  
**Status:** Documentation scope clarification in progress; no finance implementation yet.

## Objective

Replace the blanket accountant dependency for ordinary internal bookkeeping with the owner-directed operational cashbook/order-payment scope in [PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md](PHASE_11_OPERATIONAL_BOOKKEEPING_SCOPE.md), while keeping GST, statutory documents, tax rules and formal accounting treatment out of scope.

## Verified baseline

- Canonical main at start of this task: `1b6974bd3f02382f08bfcb23baa328302bfb47ca`.
- Main CI run #51765681702 passed on that exact SHA.
- Phases 0–10 are documented accepted; Phase 11 has planning only and no finance source/API/screens/tests/indexes/collections.
- Open PR #33 is a stale-base accountant handoff duplicate; PR #8 is a historical Phase 1 candidate. Neither is to be merged blindly.
- Fresh start is 1 January 2027; zero opening balances; no 2026 ledger import.
- The owner states the business is not GST-registered and has no accountant. This is a scope fact, not a legal/tax conclusion.

## Immediate scope

1. Update Phase 11 architecture, acceptance, readiness, owner decision pack, README, roadmap, status, backlog, decisions, ownership and freeze records.
2. Add a current task record and keep the historical accountant-gated material clearly superseded for current operational scope.
3. Ask only for the currency/precision decision required before monetary implementation.
4. After documentation review, implement in dependency order on a dedicated feature branch; preserve Phase 0–10 frozen implementation.
5. Run actual repository checks/CI and record exact evidence; no false completion.

## Acceptance for this documentation batch

- One authoritative operational bookkeeping scope exists.
- All linked Phase 11 documents consistently distinguish current scope from future statutory/tax work.
- Owner facts are recorded without claiming legal compliance or exemption.
- Ownership/freeze reopening and current task are recorded.
- Documentation links and formatting are checked; CI is run on PR head and after merge.
- Phase 11 remains unaccepted until implementation and tests pass.

## Blockers

- Operating currency and minor-unit exponent are not owner-confirmed; INR/2 decimals remains a proposal.
- Operational payment methods and reporting timezone/date boundaries need confirmation or a clearly recorded owner-approved default.
- Production Firebase configuration, real admin identities, backup/restore and release authorization remain owner-controlled later gates.
