# CPLM Platform - 5 Minute Quick Start

## Phase 1: Database Setup (2 minutes)

### Step 1: Create Schema
1. Go to [Supabase Dashboard](https://supabase.com) → Your Project
2. Click **SQL Editor** (left sidebar)
3. Click **New Query**
4. Copy entire content from: `database_migrations/001_contracts_projects_schema.sql`
5. Paste into editor
6. Click **Run**
7. ✅ Wait for success message

### Step 2: Create Triggers & Automation
1. Click **New Query** again
2. Copy entire content from: `database_migrations/002_contracts_projects_triggers.sql`
3. Paste into editor
4. Click **Run**
5. ✅ Wait for success message

**Verify:** Go to Database → Triggers, you should see:
- ✅ `on_milestone_completed_trigger`
- ✅ `check_milestone_task_completion_trigger`
- ✅ `check_amendment_all_approvals_trigger`

---

## Phase 2: Frontend Setup (3 minutes)

### Step 1: Copy Hook Files
Copy these files to your project:
```
src/hooks/useContractsManagement.ts
src/hooks/useProjectsManagement.ts
```

### Step 2: Copy Page Components
Copy these files to your project:
```
src/pages/ContractsModule.tsx
src/pages/ProjectsModule.tsx
```

### Step 3: Update Router
Add to your main router/navigation:

```typescript
// In your main App.tsx or router config
import ContractsModule from './pages/ContractsModule';
import ProjectsModule from './pages/ProjectsModule';

// Add these routes:
<Route path="/contracts" element={<ContractsModule />} />
<Route path="/projects" element={<ProjectsModule />} />
```

### Step 4: Update Navigation
Add to your Navbar component:

```typescript
<a href="/contracts" className="nav-link">Contracts</a>
<a href="/projects" className="nav-link">Projects</a>
```

### Step 5: Install Dependencies (if needed)
```bash
npm install lucide-react@latest
```

---

## Phase 3: Quick Test (5 minutes)

### Test Contracts Module
1. Navigate to `/contracts`
2. Click **"New Contract"**
3. Fill in test data:
   - Client Name: "Test Client"
   - Contract #: "TEST-001"
   - Amount: 1,000,000
   - Start Date: Today
   - End Date: 30 days from today
4. Click Create
5. ✅ Contract appears in list

### Test Projects Module
1. Navigate to `/projects`
2. You should see a sample project card
3. Click on a project to view details
4. Switch between tabs (Overview, Tasks, Chat, etc.)
5. ✅ Interface loads without errors

---

## Key Workflows

### Workflow 1: Complete a Contract Milestone

```
1. Create Contract with Milestones
   ↓
2. Go to Projects Module
   ↓
3. Assign Tasks to Team Members
   ↓
4. Complete All Tasks (mark as "completed")
   ↓ [Trigger fires]
5. Milestone auto-completes
   ↓ [Trigger fires]
6. Invoice Draft Created
   ↓
7. Client Notified (24 hours to dispute)
   ↓ [If no dispute after 24 hrs]
8. Invoice Auto-Generates
```

### Workflow 2: Propose Contract Amendment

```
1. Go to Contracts Module
   ↓
2. Select Contract
   ↓
3. Click "Propose Amendment"
   ↓
4. Fill in changes requested
   ↓
5. Select parties who must approve
   ↓
6. Submit
   ↓
7. Other parties notified
   ↓
8. They respond (approve/reject)
   ↓ [When all approve]
9. Amendment auto-finalizes
```

### Workflow 3: Submit & Verify SOP Evidence

```
1. Go to Projects Module
   ↓
2. Select Project → SOPs Tab
   ↓
3. Click "Upload Evidence"
   ↓
4. Choose photo/video of SOP compliance
   ↓
5. Add description (e.g., "Safety gear verified")
   ↓
6. Submit
   ↓
7. Appears in Accountability Gallery
   ↓
8. Manager reviews and approves
```

---

## Data Structure Overview

```
CONTRACTS                    PROJECTS
├── Client Info            ├── Team Chat
├── Milestones            ├── Tasks
│   └─→ Payment/Delivery  │   └─→ Links to Milestones
├── Documents             ├── SOP Evidence
├── Amendments            ├── Accountability Gallery
├── Invoices              ├── Calendar Events
│   └─→ Auto-generated    └── Progress Tracking
└── Legal Cases               └─→ Links back to Contracts
```

---

## Important Tables & What They Do

| Table | Purpose |
|-------|---------|
| `contracts` | Master contract records |
| `contract_milestones` | Deliverables and payment milestones |
| `contract_invoices` | Auto-generated invoices |
| `project_tasks` | Individual work items |
| `project_sop_evidence` | Compliance photo/video proof |
| `project_accountability_gallery` | Visual progress record |
| `project_calendar_events` | Meetings and deadlines |
| `contract_amendments` | Change requests |
| `notifications` | System alerts |

---

## Triggers That Power Automation

### Trigger 1: Task Completion → Milestone Completion
**When:** All tasks in a milestone are marked "completed"
**Then:** Milestone auto-marked "completed"

### Trigger 2: Milestone Completion → Invoice Creation
**When:** Milestone is marked "completed"
**Then:** Invoice draft created, client notified

### Trigger 3: 24-Hour Invoice Auto-Generation
**When:** 24 hours pass with no client objection
**Then:** Invoice auto-generated and sent

### Trigger 4: Amendment Approval → Finalization
**When:** All required parties approve amendment
**Then:** Amendment status changes to "finalized"

---

## Common Issues & Fixes

### "Module not found" error
**Fix:** Make sure files are in correct paths:
- `src/hooks/useContractsManagement.ts`
- `src/hooks/useProjectsManagement.ts`
- `src/pages/ContractsModule.tsx`
- `src/pages/ProjectsModule.tsx`

### Routes not working
**Fix:** Verify router config includes both routes:
```typescript
<Route path="/contracts" element={<ContractsModule />} />
<Route path="/projects" element={<ProjectsModule />} />
```

### Database query errors
**Fix:** 
1. Check Supabase connection is working
2. Verify all migrations ran successfully
3. Check table names match in hooks (case-sensitive!)

### Milestone not completing
**Fix:**
1. Make sure ALL tasks in milestone are marked "completed"
2. Check trigger exists in Supabase
3. Manually complete milestone if needed (see full guide)

---

## Next Steps

1. ✅ Database schema applied
2. ✅ Triggers created
3. ✅ Components installed
4. ✅ Routes configured
5. ⏭️ **Customize for your industry**
   - Update contract templates
   - Add custom SOP checklists
   - Configure invoice settings
6. ⏭️ **Connect to payment gateway**
   - Stripe, Flutterwave, or custom
7. ⏭️ **Add user roles & permissions**
   - Admin, Manager, Contractor, Client
8. ⏭️ **Email integration**
   - SendGrid or built-in Supabase

---

## Resources

- 📖 Full Guide: `CPLM_IMPLEMENTATION_GUIDE.md`
- 🗄️ Database Schema: `database_migrations/001_contracts_projects_schema.sql`
- ⚙️ Automation Rules: `database_migrations/002_contracts_projects_triggers.sql`
- 🎨 Component Code: `src/pages/ContractsModule.tsx` & `ProjectsModule.tsx`
- 🔧 Hooks: `src/hooks/useContractsManagement.ts` & `useProjectsManagement.ts`

---

## Support

If something breaks:
1. Check the browser console (F12) for error messages
2. Check Supabase logs for database errors
3. Verify all files are in correct directories
4. See "Troubleshooting" section in full guide

**You're ready to go! 🚀**
