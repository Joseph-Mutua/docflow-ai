import type { DocumentException, ShipmentDocument, TimelineEvent } from '@docflow/shared';

export interface NotificationMessage {
  channel: 'email' | 'slack';
  recipient: string;
  subject: string;
  body: string;
}

export function buildExceptionNotifications(
  document: ShipmentDocument,
  exceptions: DocumentException[],
): { messages: NotificationMessage[]; timelineEvent: TimelineEvent | null } {
  if (exceptions.length === 0) {
    return { messages: [], timelineEvent: null };
  }

  const summary = `${exceptions.length} exception${exceptions.length === 1 ? '' : 's'} created for ${document.fileName}`;

  return {
    messages: [
      {
        channel: 'email',
        recipient: 'ops-alerts@docflow.local',
        subject: `[DocFlow AI] ${summary}`,
        body: summary,
      },
      {
        channel: 'slack',
        recipient: '#docflow-exceptions',
        subject: summary,
        body: `Review queue updated for ${document.id}`,
      },
    ],
    timelineEvent: {
      id: `evt_${crypto.randomUUID()}`,
      type: 'notification_sent',
      actor: 'system',
      timestamp: new Date().toISOString(),
      note: 'Slack and email notifications sent for review queue',
    },
  };
}

