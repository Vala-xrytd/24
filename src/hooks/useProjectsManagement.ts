import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface ProjectTask {
  id: string;
  project_id: string;
  milestone_id: string;
  task_title: string;
  assigned_to: string;
  priority: string;
  task_status: string;
  due_date: string;
  progress_percentage: number;
  created_at: string;
  completed_at?: string;
}

export interface SOPEvidence {
  id: string;
  project_id: string;
  sop_name: string;
  evidence_type: string;
  evidence_url: string;
  submitted_by: string;
  verification_status: string;
  created_at: string;
}

export interface ProjectCalendarEvent {
  id: string;
  project_id: string;
  event_title: string;
  event_type: string;
  start_datetime: string;
  end_datetime?: string;
  attendees: string[];
  status: string;
  created_at: string;
}

export function useProjectsManagement() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create new task
  const createTask = useCallback(
    async (
      projectId: string,
      milestoneId: string,
      contractId: string,
      taskTitle: string,
      assignedTo: string,
      dueDate: string,
      priority: string = 'medium'
    ) => {
      try {
        setLoading(true);
        const { data, error: insertError } = await supabase
          .from('project_tasks')
          .insert({
            project_id: projectId,
            milestone_id: milestoneId,
            contract_id: contractId,
            task_title: taskTitle,
            assigned_to: assignedTo,
            due_date: dueDate,
            priority: priority,
            task_status: 'not_started',
          })
          .select()
          .single();

        if (insertError) throw insertError;

        // Send notification to assigned user
        await supabase.from('notifications').insert({
          user_id: assignedTo,
          notification_type: 'task_reminder',
          title: 'New Task Assigned',
          message: `${taskTitle} has been assigned to you`,
          related_entity_type: 'project_task',
          related_entity_id: data.id,
        });

        return data;
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Update task status
  const updateTaskStatus = useCallback(
    async (taskId: string, newStatus: string) => {
      try {
        setLoading(true);
        const updateData: any = {
          task_status: newStatus,
          updated_at: new Date().toISOString(),
        };

        if (newStatus === 'completed') {
          updateData.completed_at = new Date().toISOString();
        }

        const { data, error: updateError } = await supabase
          .from('project_tasks')
          .update(updateData)
          .eq('id', taskId)
          .select()
          .single();

        if (updateError) throw updateError;

        // Check if milestone should be completed
        const { data: taskData } = await supabase
          .from('project_tasks')
          .select('milestone_id')
          .eq('id', taskId)
          .single();

        if (taskData) {
          // Count completed tasks for this milestone
          const { data: tasks } = await supabase
            .from('project_tasks')
            .select('id')
            .eq('milestone_id', taskData.milestone_id);

          const completedCount = tasks?.filter(t => t.task_status === 'completed').length || 0;
          
          // If all tasks completed, update milestone
          if (completedCount === tasks?.length && tasks!.length > 0) {
            await supabase
              .from('contract_milestones')
              .update({ status: 'completed' })
              .eq('id', taskData.milestone_id);
          }
        }

        return data;
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Submit SOP evidence
  const submitSOPEvidence = useCallback(
    async (
      projectId: string,
      taskId: string | null,
      milestoneId: string | null,
      sopName: string,
      evidenceType: string,
      evidenceUrl: string,
      submittedBy: string,
      description?: string
    ) => {
      try {
        setLoading(true);
        const { data, error: insertError } = await supabase
          .from('project_sop_evidence')
          .insert({
            project_id: projectId,
            task_id: taskId,
            milestone_id: milestoneId,
            sop_name: sopName,
            evidence_type: evidenceType,
            evidence_url: evidenceUrl,
            evidence_description: description,
            submitted_by: submittedBy,
            verification_status: 'pending',
          })
          .select()
          .single();

        if (insertError) throw insertError;

        // Add to accountability gallery
        await supabase.from('project_accountability_gallery').insert({
          project_id: projectId,
          task_id: taskId,
          milestone_id: milestoneId,
          gallery_title: sopName,
          description: description,
          content_type: evidenceType,
          content_url: evidenceUrl,
          submitted_by: submittedBy,
          category: 'compliance',
        });

        return data;
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Verify SOP evidence
  const verifySOPEvidence = useCallback(
    async (evidenceId: string, approved: boolean, verifiedBy: string, rejectionReason?: string) => {
      try {
        setLoading(true);
        const { error } = await supabase
          .from('project_sop_evidence')
          .update({
            verification_status: approved ? 'approved' : 'rejected',
            verified_by: verifiedBy,
            verified_at: new Date().toISOString(),
            rejection_reason: rejectionReason || null,
          })
          .eq('id', evidenceId);

        if (error) throw error;
        return { success: true };
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Post team chat message
  const postChatMessage = useCallback(
    async (
      projectId: string,
      senderId: string,
      senderName: string,
      message: string,
      attachmentUrl?: string,
      attachmentType?: string
    ) => {
      try {
        const { data, error: insertError } = await supabase
          .from('project_team_chat_v2')
          .insert({
            project_id: projectId,
            sender_id: senderId,
            sender_name: senderName,
            message: message,
            attachment_url: attachmentUrl,
            attachment_type: attachmentType,
          })
          .select()
          .single();

        if (insertError) throw insertError;
        return data;
      } catch (err: any) {
        throw new Error(`Chat message failed: ${err.message}`);
      }
    },
    []
  );

  // Pin chat message to task/milestone
  const pinChatMessage = useCallback(
    async (
      messageId: string,
      taskId?: string,
      milestoneId?: string,
      pinnedBy?: string
    ) => {
      try {
        const { error } = await supabase
          .from('project_team_chat_v2')
          .update({
            is_pinned: true,
            pinned_by: pinnedBy,
            pinned_for_task_id: taskId,
            pinned_for_milestone_id: milestoneId,
          })
          .eq('id', messageId);

        if (error) throw error;
        return { success: true };
      } catch (err: any) {
        throw new Error(`Pin message failed: ${err.message}`);
      }
    },
    []
  );

  // Create calendar event
  const createCalendarEvent = useCallback(
    async (
      projectId: string,
      eventTitle: string,
      eventType: string,
      startDateTime: string,
      endDateTime?: string,
      attendees?: string[],
      taskIds?: string[],
      milestoneId?: string,
      createdBy?: string
    ) => {
      try {
        setLoading(true);
        const { data, error: insertError } = await supabase
          .from('project_calendar_events')
          .insert({
            project_id: projectId,
            event_title: eventTitle,
            event_type: eventType,
            start_datetime: startDateTime,
            end_datetime: endDateTime,
            attendees: attendees || [],
            task_ids: taskIds || [],
            milestone_id: milestoneId,
            status: 'scheduled',
            created_by: createdBy || '',
          })
          .select()
          .single();

        if (insertError) throw insertError;

        // Send reminders to attendees
        if (attendees && attendees.length > 0) {
          const reminderTime = new Date(startDateTime);
          reminderTime.setHours(reminderTime.getHours() - 24);

          for (const attendeeId of attendees) {
            await supabase.from('notifications').insert({
              user_id: attendeeId,
              notification_type: 'task_reminder',
              title: `Upcoming Event: ${eventTitle}`,
              message: `Event scheduled for ${new Date(startDateTime).toLocaleString()}`,
              related_entity_type: 'calendar_event',
              related_entity_id: data.id,
            });
          }
        }

        return data;
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Complete calendar event
  const completeCalendarEvent = useCallback(
    async (eventId: string, completionNotes?: string) => {
      try {
        const { error } = await supabase
          .from('project_calendar_events')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
            completion_notes: completionNotes,
          })
          .eq('id', eventId);

        if (error) throw error;
        return { success: true };
      } catch (err: any) {
        throw new Error(`Event completion failed: ${err.message}`);
      }
    },
    []
  );

  return {
    loading,
    error,
    createTask,
    updateTaskStatus,
    submitSOPEvidence,
    verifySOPEvidence,
    postChatMessage,
    pinChatMessage,
    createCalendarEvent,
    completeCalendarEvent,
  };
}
