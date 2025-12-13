# Novara Grade Ledger - TODO

## Backend Implementation
- [x] Design database schema (courses, rules, students, scores, attendance, final grades)
- [x] Implement tRPC procedures for grade computation
- [x] Implement grade recomputation engine
- [x] Create API endpoints for data ingestion and retrieval
- [x] Write unit tests for grade calculation logic

## Teacher UI
- [x] Create course selection page
- [x] Implement course detail page with grade rule display
- [x] Build grade diff comparison table
- [x] Add mismatch highlighting and filtering
- [ ] Implement data upload/import functionality
- [ ] Write vitest tests for teacher UI components

## Student UI
- [x] Create course and student ID input page
- [x] Implement student grade status page
- [x] Display current score vs pass threshold
- [x] Show risk indicators (pass/fail status)
- [x] Display component breakdown
- [ ] Write vitest tests for student UI components

## Integration & Testing
- [ ] Test backend API endpoints
- [ ] Test grade calculation accuracy
- [ ] Verify CORS configuration
- [ ] Test data persistence
- [ ] End-to-end testing of full workflow

## Deployment
- [ ] Create checkpoint for initial implementation
- [ ] Prepare for deployment
