/**
 * Training Module Page (Placeholder)
 *
 * This placeholder page will be implemented in Story 3.2: Training Session Container & Flow
 *
 * Route: /train/[moduleId]
 *
 * @see docs/sprint-artifacts/3-2-training-session-container-flow.md
 */

export default async function TrainingModulePage({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Training Module: {moduleId}</h1>
      <p className="text-muted-foreground">
        Training session interface will be implemented in Story 3.2.
      </p>
    </div>
  );
}
