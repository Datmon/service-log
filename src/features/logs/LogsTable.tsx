import * as React from "react";
import { useAppDispatch, useAppSelector } from "../../hooks";
import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import { deleteLog, updateLog } from "./logsSlice";
import type { ServiceLog } from "./types";

type TypeValue = "all" | "planned" | "unplanned" | "emergency";

const typeOptions = [
  { value: "all", label: "All types" },
  { value: "planned", label: "Planned" },
  { value: "unplanned", label: "Unplanned" },
  { value: "emergency", label: "Emergency" },
] as const satisfies ReadonlyArray<{ value: TypeValue; label: string }>;

export default function LogsTable() {
  const dispatch = useAppDispatch();
  const order = useAppSelector((s) => s.logs.order);
  const items = useAppSelector((s) => s.logs.items);

  const [q, setQ] = React.useState("");
  const [type, setType] =
    React.useState<(typeof typeOptions)[number]["value"]>("all");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");

  const list = order
    .map((id: string) => items[id])
    .filter(Boolean)
    .filter((l: ServiceLog) => {
      const text = (
        l.providerId +
        " " +
        l.serviceOrder +
        " " +
        l.carId +
        " " +
        l.serviceDescription
      ).toLowerCase();
      if (q && !text.includes(q.toLowerCase())) return false;
      if (type !== "all" && l.type !== type) return false;
      if (from && l.startDate < from) return false;
      if (to && l.startDate > to) return false;
      return true;
    });

  return (
    <div className="card space-y-3">
      <div className="flex flex-wrap gap-2 items-end">
        <div className="grow">
          <div className="text-sm">Search</div>
          <input
            className="w-full border rounded-xl px-3 py-2"
            placeholder="provider, order, car, description"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div>
          <div className="text-sm">Type</div>
          <Select.Root
            value={type}
            onValueChange={(v) => setType(v as TypeValue)}
          >
            <Select.Trigger className="w-40 border rounded-xl px-3 py-2 text-left">
              <Select.Value />
            </Select.Trigger>
            <Select.Portal>
              <Select.Content className="bg-white border rounded-xl shadow-md overflow-hidden">
                <Select.Viewport>
                  {typeOptions.map((o) => (
                    <Select.Item
                      key={o.value}
                      value={o.value}
                      className="px-3 py-2 cursor-pointer hover:bg-gray-100"
                    >
                      <Select.ItemText>{o.label}</Select.ItemText>
                    </Select.Item>
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        </div>
        <div>
          <div className="text-sm">From</div>
          <input
            type="date"
            className="border rounded-xl px-3 py-2"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div>
          <div className="text-sm">To</div>
          <input
            type="date"
            className="border rounded-xl px-3 py-2"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2 pr-3">Start</th>
              <th className="text-left py-2 pr-3">Type</th>
              <th className="text-left py-2 pr-3">Provider</th>
              <th className="text-left py-2 pr-3">Order</th>
              <th className="text-left py-2 pr-3">Car</th>
              <th className="text-left py-2 pr-3">Odometer</th>
              <th className="text-left py-2 pr-3">Engine Hrs</th>
              <th className="text-left py-2 pr-3">Description</th>
              <th className="text-left py-2 pr-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={9} className="py-6 text-center opacity-70">
                  Нет записей
                </td>
              </tr>
            )}
            {list.map((l: ServiceLog) => (
              <tr key={l.id} className="border-b align-top">
                <td className="py-2 pr-3 whitespace-nowrap">{l.startDate}</td>
                <td className="py-2 pr-3 whitespace-nowrap">{l.type}</td>
                <td className="py-2 pr-3">{l.providerId}</td>
                <td className="py-2 pr-3">{l.serviceOrder}</td>
                <td className="py-2 pr-3">{l.carId}</td>
                <td className="py-2 pr-3">{l.odometer}</td>
                <td className="py-2 pr-3">{l.engineHours}</td>
                <td
                  className="py-2 pr-3 max-w-[28ch] truncate"
                  title={l.serviceDescription}
                >
                  {l.serviceDescription}
                </td>
                <td className="py-2 pr-3">
                  <EditLogDialog
                    log={l}
                    onSave={(log) => dispatch(updateLog(log))}
                  />
                  <button
                    className="btn ml-2"
                    onClick={() => dispatch(deleteLog(l.id))}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EditLogDialog({
  log,
  onSave,
}: {
  log: ServiceLog;
  onSave: (l: ServiceLog) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [state, setState] = React.useState<ServiceLog>(log);
  React.useEffect(() => setState(log), [log]);

  const set = (k: keyof ServiceLog, v: any) => setState({ ...state, [k]: v });

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="btn">Edit</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[90vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-4 shadow-xl dark:bg-gray-900 space-y-3">
          <Dialog.Title className="text-lg font-semibold">
            Edit Service Log
          </Dialog.Title>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              className="border rounded-xl px-3 py-2"
              value={state.providerId}
              onChange={(e) => set("providerId", e.target.value)}
            />
            <input
              className="border rounded-xl px-3 py-2"
              value={state.serviceOrder}
              onChange={(e) => set("serviceOrder", e.target.value)}
            />
            <input
              className="border rounded-xl px-3 py-2"
              value={state.carId}
              onChange={(e) => set("carId", e.target.value)}
            />
            <input
              className="border rounded-xl px-3 py-2"
              type="number"
              value={state.odometer}
              onChange={(e) => set("odometer", Number(e.target.value))}
            />
            <input
              className="border rounded-xl px-3 py-2"
              type="number"
              value={state.engineHours}
              onChange={(e) => set("engineHours", Number(e.target.value))}
            />
            <input
              className="border rounded-xl px-3 py-2"
              type="date"
              value={state.startDate}
              onChange={(e) => set("startDate", e.target.value)}
            />
            <input
              className="border rounded-xl px-3 py-2"
              type="date"
              value={state.endDate}
              onChange={(e) => set("endDate", e.target.value)}
            />
            <input
              className="border rounded-xl px-3 py-2 md:col-span-2"
              value={state.serviceDescription}
              onChange={(e) => set("serviceDescription", e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Dialog.Close className="btn">Cancel</Dialog.Close>
            <button
              className="btn btn-primary"
              onClick={() => {
                onSave(state);
                setOpen(false);
              }}
            >
              Save
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
