# Contract & Project Lifecycle Management (CPLM) Platform
## Complete Implementation Guide

---

## Overview

The CPLM platform integrates contract management with project execution, ensuring legal obligations directly drive operational tasks. The system provides a "Single Source of Truth" that bridges contracts and projects through automated milestones, invoicing, and task management.

---

## Architecture Summary

### Two Core Modules

**1. Contracts Module**
- Client and contract information management
- Financial tracking (spent/receivable/payable)
- Milestone deadlines and deliverables
- Smart invoicing with client approval window
- Contract amendments with approval trails
- Document verification
- Legal case filing
- Renewal reminders

**2. Projects Module**
- Team chat and communication
- SOP (Standard Operating Procedure) evidence collection
- Task management with accountability
- Accountability gallery for visual progress
- Project calendar and event scheduling
- Automatic milestone completion when all tasks done
- Real-time progress tracking

### Integration Bridge

The **Milestone** is the anchor that connects both modules:
- When a project task is completed → milestone completes
- When milestone completes → invoice is triggered
- Client has 24 hours to review/dispute → auto-generates if no objection

---

## Database Setup

### Step 1: Apply Database Schema

**File**: `database_migrations/001_contracts_projects_schema.sql`

**Tables Created:**
1. `contract_templates` - Industry-specific templates
2. `contract_documents` - Upload and verification
3. `contract_amendments` - Secure amendment workflow
4. `amendment_communications` - Communication trail
5. `contract_invoices` - Automated invoicing
6. `legal_cases` - Legal support tracking
7. `contract_renewals` - Renewal nudges
8. `project_tasks` - Task management
9. `project_sop_evidence` - Compliance evidence
10. `project_accountability_gallery` - Visual progress
11. `project_team_chat_v2` - Team communication
12. `project_calendar_events` - Events and scheduling
13. `notifications` - System notifications

**To Apply:**
1. Open Supabase Dashboard → SQL Editor
2. Create new query
3. Copy entire contents of `001_contracts_projects_schema.sql`
4. Execute
5. Verify all tables appear in Database → Tables

### Step 2: Apply Automation Triggers

**File**: `database_migrations/002_contracts_projects_triggers.sql`

**Triggers Created:**
1. `on_milestone_completed_trigger` - Creates invoice draft when milestone completes
2. `on_milestone_task_completion_trigger` - Marks milestone complete when all tasks done
3. `on_contract_expiry_trigger` - Sends renewal nudges
4. `on_amendment_approval_trigger` - Finalizes amendments when all parties approve
5. Timestamp update triggers for automatic `updated_at` fields

**To Apply:**
1. Open Supabase Dashboard → SQL Editor
2. Create new query
3. Copy entire contents of `002_contracts_projects_triggers.sql`
4. Execute
5. Verify triggers appear in Database → Triggers

---

## Frontend Setup

### Installation

1. **Install dependencies** (if not already done):
```bash
npm install lucide-react @supabase/supabase-js
```

2. **Copy files to your project:**
   - `src/hooks/useContractsManagement.ts`
   - `src/hooks/useProjectsManagement.ts`
   - `src/pages/ContractsModule.tsx`
   - `src/pages/ProjectsModule.tsx`

3. **Update your router** to include new pages:
```typescript
// In your main router/app config
import ContractsModule from './pages/ContractsModule';
import ProjectsModule from './pages/ProjectsModule';

// Add routes
<Route path="/contracts" element={<ContractsModule />} />
<Route path="/projects" element={<ProjectsModule />} />
```

4. **Update Navbar** to include navigation links:
```typescript
<a href="/contracts" className="nav-link">Contracts</a>
<a href="/projects" className="nav-link">Projects</a>
```

---

## Key Features & Workflows

### 1. Contract Creation

**Flow:**
1. User clicks "New Contract"
2. Choose from industry template OR upload custom contract
3. System extracts key points (dates, financial terms, obligations)
4. Contact person verifies document
5. Contract becomes active

**Code Reference:**
- Hook: `useContractsManagement`
- Function: `createContractFromTemplate()`
- Page: `ContractsModule.tsx`

### 2. Milestone & Invoice Automation

**Flow:**
1. Contract created with milestones
2. Project tasks created and assigned
3. As tasks complete → milestone updates progress
4. When all tasks complete → milestone marked "completed"
5. Trigger automatically creates invoice draft
6. Client notified in-platform and via email
7. Client has 24 hours to dispute
8. If no dispute → invoice auto-generates
9. Invoice sent for payment

**Database Flow:**
```
project_tasks (completed)
    ↓ (all tasks done trigger)
contract_milestones (mark completed)
    ↓ (on_milestone_completed trigger)
contract_invoices (create draft)
    ↓ (24 hour wait)
contract_invoices (auto-generate)
    ↓
notifications (send to client)
```

### 3. Task Assignment & Tracking

**Create Task:**
```typescript
const task = await createTask(
  projectId,
  milestoneId,
  contractId,
  "Complete site inspection",
  assignedUserId,
  "2024-03-15",
  "high"
);
```

**Update Status:**
```typescript
await updateTaskStatus(taskId, "in_progress");
await updateTaskStatus(taskId, "completed");
```

### 4. SOP Evidence & Compliance

**Submit Evidence:**
```typescript
const evidence = await submitSOPEvidence(
  projectId,
  taskId,
  milestoneId,
  "Safety Equipment Check",
  "photo", // or "video", "document", "drawing"
  "https://url-to-uploaded-image.jpg",
  userId,
  "Safety equipment verified on site"
);
```

**Verify Evidence:**
```typescript
// After manager review
await verifySOPEvidence(
  evidenceId,
  true, // approved
  managerId,
  null // no rejection reason
);
```

### 5. Contract Amendments

**Propose Amendment:**
```typescript
const amendment = await proposeAmendment(
  contractId,
  proposingUserId,
  "Change project scope",
  {
    milestone_3_description: "Updated scope",
    extended_deadline: "2024-04-15"
  },
  [clientRepId, internalContactId]
);
```

**Respond to Amendment:**
```typescript
await respondToAmendment(
  amendmentId,
  userId,
  "approved", // or "rejected"
  "Scope changes approved"
);
```

### 6. Calendar & Scheduling

**Create Event:**
```typescript
const event = await createCalendarEvent(
  projectId,
  "Site Inspection Meeting",
  "meeting",
  "2024-03-15T10:00:00",
  "2024-03-15T11:00:00",
  [attendeeId1, attendeeId2],
  [taskId1, taskId2],
  milestoneId,
  userId
);
```

**Complete Event:**
```typescript
await completeCalendarEvent(
  eventId,
  "Inspection completed successfully"
);
```

### 7. Legal Case Filing

**File Case:**
```typescript
const legalCase = await fileLegalCase(
  contractId,
  userId,
  "Payment Dispute",
  "Client refusing to pay milestone 2 despite completion",
  "payment_dispute",
  "high"
);
```

---

## Notification System

### Automatic Notifications Sent

| Trigger | Notification Type | Recipient |
|---------|------------------|-----------|
| Milestone completed | Invoice pending review | Client |
| Invoice auto-generates | Invoice generated | Contractor |
| Task assigned | Task reminder | Team member |
| Task due soon | Task reminder | Team member |
| Contract expiring | Contract expiring | Internal contact |
| Amendment proposed | Amendment pending | Both parties |
| Amendment approved | Amendment finalized | All parties |
| Calendar event approaching | Task reminder | Attendees |
| SOP evidence submitted | Verification needed | Approver |

### Email Notifications

All in-platform notifications are also sent via email (configured in `notifications` table with `email_sent` flag).

---

## Data Privacy & Security

### Row Level Security (RLS)

All tables have RLS enabled. Implement policies:

```sql
-- Example: Users can only see their own contracts
CREATE POLICY "Users can view own contracts"
ON public.contracts
FOR SELECT
USING (auth.uid() = contractor_id);

-- Users can only view project chats they're participating in
CREATE POLICY "Users can view project chat"
ON public.project_team_chat_v2
FOR SELECT
USING (auth.uid() IN (
  SELECT assigned_to FROM project_tasks WHERE project_id = project_team_chat_v2.project_id
));
```

### Data Encryption

- All document URLs stored securely
- Sensitive financial data restricted by RLS
- Audit trails maintained in amendment communications

---

## Testing Checklist

### Contract Module
- [ ] Create contract from template
- [ ] Upload custom contract
- [ ] Verify document as contact person
- [ ] Propose amendment
- [ ] Other party approves amendment
- [ ] Amendment finalizes
- [ ] Contract approaching expiry notification sent
- [ ] File legal case

### Project Module
- [ ] Create project tasks
- [ ] Assign tasks to team members
- [ ] Update task status
- [ ] Complete task (all tasks marked done)
- [ ] Verify milestone auto-completes
- [ ] Submit SOP evidence (photo/video)
- [ ] Verify SOP evidence
- [ ] Post chat message
- [ ] Pin chat message to task
- [ ] Create calendar event
- [ ] Receive calendar reminder
- [ ] Mark event as completed

### Integration
- [ ] Complete all project tasks
- [ ] Milestone auto-completes
- [ ] Invoice draft auto-creates
- [ ] Client notification sent
- [ ] Wait 24 hours OR manually approve/dispute
- [ ] Invoice auto-generates
- [ ] Notifications sent to all parties

---

## Customization Guide

### Adding Custom Fields to Contracts

1. Add column to `contracts` table:
```sql
ALTER TABLE public.contracts 
ADD COLUMN custom_field_name TEXT;
```

2. Update TypeScript interface in `useContractsManagement.ts`:
```typescript
export interface Contract {
  // ... existing fields
  custom_field_name?: string;
}
```

3. Update form component to display and save the field

### Custom Invoice Workflow

Modify `auto_generate_invoice()` function to:
- Add custom approval logic
- Integrate with payment gateway
- Send custom invoice templates
- Add line items for services

### Adding Project Types

Update `event_type` constraint in `project_calendar_events`:
```sql
ALTER TABLE public.project_calendar_events
DROP CONSTRAINT project_calendar_events_event_type_check,
ADD CONSTRAINT project_calendar_events_event_type_check
CHECK (event_type = ANY(ARRAY['meeting','appointment','site_visit','deadline','milestone','custom_type']));
```

---

## Performance Optimization

### Indexes to Create

```sql
CREATE INDEX idx_contracts_contractor_id ON public.contracts(contractor_id);
CREATE INDEX idx_contract_milestones_contract_id ON public.contract_milestones(contract_id);
CREATE INDEX idx_project_tasks_milestone_id ON public.project_tasks(milestone_id);
CREATE INDEX idx_project_tasks_status ON public.project_tasks(task_status);
CREATE INDEX idx_project_sop_evidence_project_id ON public.project_sop_evidence(project_id);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_contract_invoices_status ON public.contract_invoices(invoice_status);
```

### Query Optimization Tips

1. Use `.select()` with specific columns instead of `*`
2. Add `.limit()` to prevent loading massive datasets
3. Implement pagination for long lists
4. Cache frequently accessed data (templates, configurations)
5. Use real-time subscriptions only for active views

---

## Troubleshooting

### Milestone not completing when tasks done

**Check:**
1. All tasks in milestone have `task_status = 'completed'`
2. Trigger exists: `check_milestone_task_completion_trigger`
3. No errors in database function logs

**Solution:**
```sql
-- Manually trigger completion if needed
UPDATE public.contract_milestones
SET status = 'completed'
WHERE id = 'milestone-uuid'
AND status != 'completed';
```

### Invoice not auto-generating

**Check:**
1. `client_notification_sent_at` is set
2. Current time > `auto_generation_scheduled_for`
3. `client_objection_received_at` is NULL

**Solution:**
```sql
-- Run auto-generation function manually
SELECT public.auto_generate_invoice();
```

### Notifications not sending

**Check:**
1. Notification record created in `notifications` table
2. `email_sent = false` (if should send email)
3. Background job service is running

**View:**
```sql
SELECT * FROM public.notifications 
WHERE user_id = 'user-uuid' 
ORDER BY created_at DESC LIMIT 20;
```

---

## Future Enhancements

1. **AI Document Parsing**: Use OpenAI API to extract contract key points
2. **Zoho Integration**: Automatic invoice creation in Zoho Books
3. **E-Signature**: Integrate DocuSign or similar for amendment signing
4. **Mobile App**: React Native version for field teams
5. **Analytics Dashboard**: Contract profitability, project health metrics
6. **Audit Reports**: Auto-generated compliance reports
7. **Budget Tracking**: Real-time budget vs actual spend
8. **Resource Planning**: Team capacity and availability planning

---

## Support & Documentation

- **Database Schema**: See `database_migrations/` folder
- **API Reference**: TypeScript hooks in `src/hooks/`
- **Component Examples**: React components in `src/pages/`
- **Supabase Docs**: https://supabase.com/docs
- **React Docs**: https://react.dev

---

## Version History

**v1.0** (Current)
- Core contract management
- Project task tracking
- SOP evidence collection
- Automated invoicing
- Amendment workflow
- Calendar scheduling
- Notification system

---

## License & Attribution

This CPLM platform was designed to be comprehensive, intuitive, and production-ready. All components follow React and TypeScript best practices.
