-- ============================================================================
-- CONTRACT & PROJECT LIFECYCLE MANAGEMENT (CPLM) DATABASE SCHEMA
-- ============================================================================
-- This comprehensive schema supports integrated contract and project management
-- with milestones, invoicing, amendments, and project task tracking.
-- ============================================================================

-- ============================================================================
-- 1. CONTRACT TEMPLATES
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."contract_templates" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "name" "text" NOT NULL,
    "industry" "text" NOT NULL,
    "template_type" "text" NOT NULL,
    "content" "jsonb" NOT NULL,
    "key_fields" "jsonb" DEFAULT '[]'::"jsonb",
    "is_active" boolean DEFAULT true,
    "created_by" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id")
);

ALTER TABLE "public"."contract_templates" OWNER TO "postgres";

-- ============================================================================
-- 2. CONTRACT DOCUMENTS (Document Storage & Extraction)
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."contract_documents" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "contract_id" "uuid" NOT NULL,
    "document_name" "text" NOT NULL,
    "document_url" "text" NOT NULL,
    "document_type" "text" DEFAULT 'contract'::"text",
    "extracted_key_points" "jsonb",
    "extracted_dates" "jsonb",
    "extracted_parties" "jsonb",
    "extracted_financial_terms" "jsonb",
    "verified_by" "uuid",
    "verified_at" timestamp with time zone,
    "verification_status" "text" DEFAULT 'pending'::"text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id"),
    CONSTRAINT "contract_documents_verification_status_check" CHECK (("verification_status" = ANY (ARRAY['pending'::"text", 'verified'::"text", 'rejected'::"text"])))
);

ALTER TABLE "public"."contract_documents" OWNER TO "postgres";

-- ============================================================================
-- 3. CONTRACT AMENDMENTS (Secure Amendment Workflow)
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."contract_amendments" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "contract_id" "uuid" NOT NULL,
    "proposed_by" "uuid" NOT NULL,
    "amendment_title" "text" NOT NULL,
    "description" "text",
    "changes_requested" "jsonb" NOT NULL,
    "status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "approval_trail" "jsonb" DEFAULT '[]'::"jsonb",
    "requires_approval_from" "uuid"[],
    "all_approvals_received_at" timestamp with time zone,
    "final_document_url" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id"),
    CONSTRAINT "contract_amendments_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'approved'::"text", 'rejected'::"text", 'finalized'::"text"])))
);

ALTER TABLE "public"."contract_amendments" OWNER TO "postgres";

-- ============================================================================
-- 4. AMENDMENT COMMUNICATIONS (Communication Trail)
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."amendment_communications" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "amendment_id" "uuid" NOT NULL,
    "from_user_id" "uuid" NOT NULL,
    "message" "text" NOT NULL,
    "attachment_url" "text",
    "approval_decision" "text",
    "decision_timestamp" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id")
);

ALTER TABLE "public"."amendment_communications" OWNER TO "postgres";

-- ============================================================================
-- 5. INVOICES (Automated Invoice Management)
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."contract_invoices" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "contract_id" "uuid" NOT NULL,
    "milestone_id" "uuid",
    "invoice_number" "text" NOT NULL,
    "amount" numeric(15,2) NOT NULL,
    "currency" "text" DEFAULT 'UGX'::"text",
    "invoice_status" "text" DEFAULT 'draft'::"text",
    "invoice_date" timestamp with time zone DEFAULT "now"() NOT NULL,
    "due_date" date,
    "sent_date" timestamp with time zone,
    "paid_date" timestamp with time zone,
    "client_notification_sent_at" timestamp with time zone,
    "auto_generation_scheduled_for" timestamp with time zone,
    "client_objection_received_at" timestamp with time zone,
    "objection_reason" "text",
    "invoice_document_url" "text",
    "payment_reference" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id"),
    CONSTRAINT "contract_invoices_invoice_status_check" CHECK (("invoice_status" = ANY (ARRAY['draft'::"text", 'sent'::"text", 'viewed'::"text", 'objected'::"text", 'paid'::"text", 'overdue'::"text"])))
);

ALTER TABLE "public"."contract_invoices" OWNER TO "postgres";

-- ============================================================================
-- 6. LEGAL CASES (Legal Support & Case Management)
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."legal_cases" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "contract_id" "uuid",
    "case_number" "text",
    "filed_by" "uuid" NOT NULL,
    "case_title" "text" NOT NULL,
    "description" "text",
    "case_type" "text" NOT NULL,
    "priority" "text" DEFAULT 'medium'::"text",
    "status" "text" DEFAULT 'open'::"text",
    "assigned_to" "uuid",
    "relevant_documents" "jsonb" DEFAULT '[]'::"jsonb",
    "notes" "jsonb" DEFAULT '[]'::"jsonb",
    "filed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "resolved_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id"),
    CONSTRAINT "legal_cases_priority_check" CHECK (("priority" = ANY (ARRAY['low'::"text", 'medium'::"text", 'high'::"text", 'critical'::"text"]))),
    CONSTRAINT "legal_cases_status_check" CHECK (("status" = ANY (ARRAY['open'::"text", 'in_progress'::"text", 'resolved'::"text", 'closed'::"text"])))
);

ALTER TABLE "public"."legal_cases" OWNER TO "postgres";

-- ============================================================================
-- 7. CONTRACT RENEWAL TRACKING
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."contract_renewals" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "contract_id" "uuid" NOT NULL,
    "renewal_type" "text" NOT NULL,
    "renewal_date" date NOT NULL,
    "days_before_expiry" integer,
    "status" "text" DEFAULT 'pending'::"text",
    "renewed_contract_id" "uuid",
    "notification_sent_at" timestamp with time zone,
    "reminder_sent_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id")
);

ALTER TABLE "public"."contract_renewals" OWNER TO "postgres";

-- ============================================================================
-- 8. PROJECT TASKS (In-house Task Management)
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."project_tasks" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "milestone_id" "uuid" NOT NULL,
    "contract_id" "uuid" NOT NULL,
    "task_title" "text" NOT NULL,
    "task_description" "text",
    "assigned_to" "uuid" NOT NULL,
    "priority" "text" DEFAULT 'medium'::"text",
    "task_status" "text" DEFAULT 'not_started'::"text",
    "due_date" date,
    "estimated_hours" integer,
    "actual_hours" integer,
    "progress_percentage" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "started_at" timestamp with time zone,
    "completed_at" timestamp with time zone,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id"),
    CONSTRAINT "project_tasks_priority_check" CHECK (("priority" = ANY (ARRAY['low'::"text", 'medium'::"text", 'high'::"text", 'critical'::"text"]))),
    CONSTRAINT "project_tasks_status_check" CHECK (("task_status" = ANY (ARRAY['not_started'::"text", 'in_progress'::"text", 'completed'::"text", 'blocked'::"text", 'on_hold'::"text"])))
);

ALTER TABLE "public"."project_tasks" OWNER TO "postgres";

-- ============================================================================
-- 9. SOP EVIDENCE (Standard Operating Procedure Compliance)
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."project_sop_evidence" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "task_id" "uuid",
    "milestone_id" "uuid",
    "sop_name" "text" NOT NULL,
    "evidence_type" "text" NOT NULL,
    "evidence_url" "text" NOT NULL,
    "evidence_description" "text",
    "submitted_by" "uuid" NOT NULL,
    "verification_status" "text" DEFAULT 'pending'::"text",
    "verified_by" "uuid",
    "verified_at" timestamp with time zone,
    "rejection_reason" "text",
    "metadata" "jsonb" DEFAULT '{}'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id"),
    CONSTRAINT "project_sop_evidence_evidence_type_check" CHECK (("evidence_type" = ANY (ARRAY['photo'::"text", 'video'::"text", 'document'::"text", 'measurement'::"text", 'drawing'::"text"]))),
    CONSTRAINT "project_sop_evidence_verification_status_check" CHECK (("verification_status" = ANY (ARRAY['pending'::"text", 'approved'::"text", 'rejected'::"text"])))
);

ALTER TABLE "public"."project_sop_evidence" OWNER TO "postgres";

-- ============================================================================
-- 10. ACCOUNTABILITY GALLERY (Visual Progress Records)
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."project_accountability_gallery" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "milestone_id" "uuid",
    "task_id" "uuid",
    "gallery_title" "text" NOT NULL,
    "description" "text",
    "content_type" "text" NOT NULL,
    "content_url" "text" NOT NULL,
    "thumbnail_url" "text",
    "submitted_by" "uuid" NOT NULL,
    "category" "text" DEFAULT 'progress'::"text",
    "tagged_users" "uuid"[] DEFAULT ARRAY[]::"uuid"[],
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id"),
    CONSTRAINT "project_accountability_gallery_category_check" CHECK (("category" = ANY (ARRAY['progress'::"text", 'compliance'::"text", 'completion'::"text", 'issue'::"text", 'resolution'::"text"])))
);

ALTER TABLE "public"."project_accountability_gallery" OWNER TO "postgres";

-- ============================================================================
-- 11. PROJECT CHAT (Team Communication)
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."project_team_chat_v2" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "sender_id" "uuid" NOT NULL,
    "sender_name" "text" NOT NULL,
    "message" "text" NOT NULL,
    "attachment_url" "text",
    "attachment_type" "text",
    "is_pinned" boolean DEFAULT false,
    "pinned_by" "uuid",
    "pinned_for_task_id" "uuid",
    "pinned_for_milestone_id" "uuid",
    "is_edited" boolean DEFAULT false,
    "edited_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id")
);

ALTER TABLE "public"."project_team_chat_v2" OWNER TO "postgres";

-- ============================================================================
-- 12. PROJECT CALENDAR & EVENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."project_calendar_events" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "event_title" "text" NOT NULL,
    "event_description" "text",
    "event_type" "text" NOT NULL,
    "start_datetime" timestamp with time zone NOT NULL,
    "end_datetime" timestamp with time zone,
    "location" "text",
    "attendees" "uuid"[] DEFAULT ARRAY[]::"uuid"[],
    "task_ids" "uuid"[] DEFAULT ARRAY[]::"uuid"[],
    "milestone_id" "uuid",
    "status" "text" DEFAULT 'scheduled'::"text",
    "reminder_sent_at" timestamp with time zone,
    "completed_at" timestamp with time zone,
    "completion_notes" "text",
    "created_by" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id"),
    CONSTRAINT "project_calendar_events_event_type_check" CHECK (("event_type" = ANY (ARRAY['meeting'::"text", 'appointment'::"text", 'site_visit'::"text", 'deadline'::"text", 'milestone'::"text"])))
);

ALTER TABLE "public"."project_calendar_events" OWNER TO "postgres";

-- ============================================================================
-- 13. NOTIFICATIONS SYSTEM
-- ============================================================================
CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "notification_type" "text" NOT NULL,
    "title" "text" NOT NULL,
    "message" "text",
    "related_entity_type" "text",
    "related_entity_id" "uuid",
    "action_url" "text",
    "is_read" boolean DEFAULT false,
    "read_at" timestamp with time zone,
    "email_sent" boolean DEFAULT false,
    "email_sent_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("id"),
    CONSTRAINT "notifications_notification_type_check" CHECK (("notification_type" = ANY (ARRAY['milestone_complete'::"text", 'invoice_generated'::"text", 'contract_expiring'::"text", 'amendment_pending'::"text", 'task_reminder'::"text", 'sop_verification'::"text", 'legal_case_filed'::"text", 'payment_received'::"text"])))
);

ALTER TABLE "public"."notifications" OWNER TO "postgres";

-- ============================================================================
-- 14. ENABLE ROW LEVEL SECURITY
-- ============================================================================
ALTER TABLE "public"."contract_templates" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."contract_documents" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."contract_amendments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."amendment_communications" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."contract_invoices" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."legal_cases" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."contract_renewals" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."project_tasks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."project_sop_evidence" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."project_accountability_gallery" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."project_team_chat_v2" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."project_calendar_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 15. GRANT PERMISSIONS
-- ============================================================================
GRANT ALL ON TABLE "public"."contract_templates" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."contract_documents" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."contract_amendments" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."amendment_communications" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."contract_invoices" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."legal_cases" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."contract_renewals" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."project_tasks" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."project_sop_evidence" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."project_accountability_gallery" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."project_team_chat_v2" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."project_calendar_events" TO "anon", "authenticated", "service_role";
GRANT ALL ON TABLE "public"."notifications" TO "anon", "authenticated", "service_role";
