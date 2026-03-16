import { useMemo, useState } from 'react';

import type { ShipmentDocument } from '@docflow/shared';

import { ApprovalCenter } from './components/approval-center';
import { DocumentInbox } from './components/document-inbox';
import { MismatchQueue } from './components/mismatch-queue';
import { ReviewWorkbench } from './components/review-workbench';
import { useDocflowData } from './lib/use-docflow-data';
import './styles.css';

type ViewKey = 'dashboard' | 'inbox' | 'review' | 'mismatch' | 'approval';

const navigation: Array<{ key: ViewKey; label: string }> = [
  { key: 'dashboard', label: 'Overview' },
  { key: 'inbox', label: 'Document Inbox' },
  { key: 'review', label: 'Review Workbench' },
  { key: 'mismatch', label: 'Mismatch Queue' },
  { key: 'approval', label: 'Approval Center' },
];

function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`;
}

function StatusStrip({ documents }: { documents: ShipmentDocument[] }) {
  const summary = useMemo(() => {
    const needsReview = documents.filter((document) => document.status === 'needs_review').length;
    const approved = documents.filter((document) => document.status === 'approved').length;
    const highPriority = documents.filter(
      (document) => document.priority === 'critical' || document.priority === 'high',
    ).length;

    return { needsReview, approved, highPriority };
  }, [documents]);

  return (
    <div className="status-strip">
      <div>
        <span>Needs Review</span>
        <strong>{summary.needsReview}</strong>
      </div>
      <div>
        <span>Approved Today</span>
        <strong>{summary.approved}</strong>
      </div>
      <div>
        <span>Priority Lane</span>
        <strong>{summary.highPriority}</strong>
      </div>
    </div>
  );
}

function DashboardView({
  analytics,
  documents,
  exceptions,
}: ReturnType<typeof useDocflowData>) {
  return (
    <section className="panel-grid">
      <article className="hero-card">
        <p className="eyebrow">CXTMS DocFlow AI</p>
        <h1>AI shipment document intelligence and exception operations workbench</h1>
        <p className="lede">
          Touchless extraction, shipment-aware validation, and human review queues for B/L, AWB,
          invoices, customs docs, POD, and carrier paperwork.
        </p>
        <StatusStrip documents={documents} />
      </article>

      <article className="metric-card">
        <span>Auto-Approval Rate</span>
        <strong>{formatPercent(analytics.autoApprovalRate)}</strong>
        <p>High-confidence docs that cleared validation without a manual touch.</p>
      </article>

      <article className="metric-card">
        <span>Extraction Accuracy</span>
        <strong>{formatPercent(analytics.extractionAccuracy)}</strong>
        <p>Average confidence across OCR + field extraction runs.</p>
      </article>

      <article className="metric-card">
        <span>Exception Rate</span>
        <strong>{formatPercent(analytics.exceptionRate)}</strong>
        <p>Documents that produced a blocking or warning mismatch.</p>
      </article>

      <article className="metric-card accent">
        <span>Touchless Published</span>
        <strong>{analytics.touchlessPublished}</strong>
        <p>Documents pushed downstream into jobs, orders, or shipment records.</p>
      </article>

      <article className="chart-card">
        <div className="card-heading">
          <h2>Document Mix</h2>
          <span>{analytics.documentsToday} processed today</span>
        </div>
        <div className="bar-list">
          {analytics.byType.map((item) => (
            <div key={item.type} className="bar-row">
              <span>{item.type.replaceAll('_', ' ')}</span>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${(item.count / analytics.documentsToday) * 100}%` }}
                />
              </div>
              <strong>{item.count}</strong>
            </div>
          ))}
        </div>
      </article>

      <article className="chart-card">
        <div className="card-heading">
          <h2>Mismatch Categories</h2>
          <span>{exceptions.length} active exceptions</span>
        </div>
        <div className="chip-grid">
          {analytics.mismatchCategories.map((item) => (
            <div key={item.label} className="chip-card">
              <strong>{item.count}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}

function PlaceholderView({ title, body }: { title: string; body: string }) {
  return (
    <section className="placeholder-card">
      <h2>{title}</h2>
      <p>{body}</p>
    </section>
  );
}

export function App() {
  const [view, setView] = useState<ViewKey>('dashboard');
  const docflow = useDocflowData();
  const { documents, shipments } = docflow;
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | undefined>(
    documents[0]?.id,
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const selectedDocument = documents.find((document) => document.id === selectedDocumentId);
  const selectedShipment = shipments.find(
    (shipment) => shipment.id === selectedDocument?.linkedShipmentId,
  );

  function toggleSelected(documentId: string) {
    setSelectedIds((current) =>
      current.includes(documentId)
        ? current.filter((item) => item !== documentId)
        : [...current, documentId],
    );
  }

  async function runBulkAction(action: 'approve' | 'reprocess' | 'escalate') {
    await docflow.bulkReviewAction(selectedIds, action);
    setSelectedIds([]);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Operations Console</p>
          <h2>DocFlow AI</h2>
        </div>
        <nav>
          {navigation.map((item) => (
            <button
              key={item.key}
              className={item.key === view ? 'nav-button active' : 'nav-button'}
              onClick={() => setView(item.key)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        {view === 'dashboard' && <DashboardView {...docflow} />}
        {view === 'inbox' && (
          <DocumentInbox
            documents={documents}
            selectedDocumentId={selectedDocumentId}
            selectedIds={selectedIds}
            onSelect={setSelectedDocumentId}
            onToggle={toggleSelected}
            onBulkAction={runBulkAction}
          />
        )}
        {view === 'review' && <ReviewWorkbench document={selectedDocument} shipment={selectedShipment} />}
        {view === 'mismatch' && (
          <MismatchQueue
            documents={documents}
            exceptions={docflow.exceptions}
            onEscalate={docflow.escalateDocument}
            onReprocess={docflow.reprocessDocument}
          />
        )}
        {view === 'approval' && (
          <ApprovalCenter documents={documents} onApprove={docflow.approveDocument} />
        )}
      </main>
    </div>
  );
}
