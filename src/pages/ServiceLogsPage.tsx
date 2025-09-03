import DraftForm from "../features/drafts/DraftForm";
import LogsTable from "../features/logs/LogsTable";

export default function ServiceLogsPage() {
  return (
    <div className="container mx-auto space-y-6">
      <section>
        <h1 className="text-2xl font-bold mb-3">Service Logs</h1>
        <p className="opacity-70 text-sm">
          Форма с автосохранением черновика и таблица логов ниже.
        </p>
      </section>
      <DraftForm />
      <LogsTable />
    </div>
  );
}
