# Current Task — Phase 11 Operational Bookkeeping

**Updated:** 26 December 2026  
**Repository:** `mohsinquraishi/TIME-TO-TIME`  
**Branch:** `docs/phase-11-operational-bookkeeping-scope`  
**Current phase:** Phase 11 — Finance and reporting  
**Status:** PR #42 documentation scope clarification is open as a draft; latest observed PR-head CI run #621 passed both required jobs. No finance implementation yet.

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

1. Complete the Phase 11 operational scope and reconcile the Phase 11 architecture, acceptance, readiness, owner setup pack, README, roadmap, status, backlog, decisions, ownership and freeze records.
2. Add current-task continuity and current operational traceability rows; retain older formal-accounting designs as deferred context.
3. Create a documentation-only PR and verify its CI; do not merge until checks and diff review pass.
4. Record owner-confirmed currency: INR only, whole rupees, precision 0; reject paise/fractional rupee inputs. PR #42 is documentation-only and its two required CI jobs passed on the latest observed run; complete final diff review and post-merge CI after merge.
5. Reconcile D-322 with Phase 10 quote/order currency implementation and Phase 6 `amountMinor` schema semantics through documented minimal reopening; preserve unrelated accepted behaviour and run full regression checks.

## Acceptance for this documentation batch

- One authoritative operational bookkeeping scope exists.
- Current operational requirements FIN-11–FIN-18 are traceable.
- All linked Phase 11 documents consistently distinguish current scope from future statutory/tax work.
- Owner facts are recorded without claiming legal compliance or exemption.
- D-322 records INR whole rupees project-wide and identifies Phase 10/Phase 6 compatibility work without prematurely editing implementation.
- Ownership/freeze reopening and current task are recorded.
- Documentation links and formatting are reviewed; PR-head CI is required before merge and post-merge CI after merge.
- Phase 11 remains unaccepted until implementation and tests pass.

## Blockers

- Currency is confirmed project-wide: INR only, whole rupees, precision 0; no paise/fractional rupees. Payment methods and reporting timezone/date boundaries remain to be confirmed.
- Phase 10 currency-dependent code/tests and Phase 6 amount-field semantics need a controlled compatibility review before dependent finance implementation.
- Production Firebase configuration, real admin identities, backup/restore and release authorization remain owner-controlled later gates.
