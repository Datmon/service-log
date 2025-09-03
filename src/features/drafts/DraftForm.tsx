import * as React from "react";
import { useDispatch } from "react-redux";
import { nanoid } from "@reduxjs/toolkit";
import { serviceLogSchema } from "../logs/schema";
import { useAppSelector } from "../../hooks";
import {
  upsertDraft,
  markSaved,
  deleteDraft,
  clearDrafts,
} from "./draftsSlice";
import type { Draft } from "../logs/types";
import * as Select from "@radix-ui/react-select";
import * as Label from "@radix-ui/react-label";
import { createLog } from "../logs/logsSlice";
import { nextDayISO, plusOneDayISO, todayISO } from "../lib/date";

const typeOptions = [
  { value: "planned", label: "Planned" },
  { value: "unplanned", label: "Unplanned" },
  { value: "emergency", label: "Emergency" },
] as const;

function useAutosave(id: string) {
  const dispatch = useDispatch();
  const timeout = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timeout.current) window.clearTimeout(timeout.current);
    };
  }, []);

  return React.useCallback(
    (draft: Draft) => {
      // 1) Сразу обновляем стор, чтобы value в инпутах обновился мгновенно
      dispatch(
        upsertDraft({
          ...draft,
          isSaving: true,
          isSaved: false,
        })
      );

      // 2) Дебаунсим только "подтверждение" сохранения
      if (timeout.current) window.clearTimeout(timeout.current);
      timeout.current = window.setTimeout(() => {
        const savedAt = new Date().toISOString();
        dispatch(
          upsertDraft({
            ...draft,
            isSaving: false,
            isSaved: true,
            savedAt,
          })
        );
        dispatch(markSaved({ id, savedAt }));
      }, 400);
    },
    [dispatch, id]
  );
}

export default function DraftForm() {
  const dispatch = useDispatch();
  const [draftId, setDraftId] = React.useState<string>(() => nanoid());
  const draft = useAppSelector((s) => s.drafts.items[draftId]);
  const draftsOrder = useAppSelector((s) => s.drafts.order);
  const drafts = useAppSelector((s) => s.drafts.items);
  const scheduleSave = useAutosave(draftId);

  // Инициализация первого драфта
  React.useEffect(() => {
    if (!draft) {
      const initial: Draft = {
        id: draftId,
        providerId: "",
        serviceOrder: "",
        carId: "",
        odometer: 0,
        engineHours: 0,
        startDate: todayISO(),
        endDate: nextDayISO(),
        type: "planned",
        serviceDescription: "",
        isSaved: false,
      };
      dispatch(upsertDraft(initial));
    }
  }, [dispatch, draftId, draft]);

  if (!draft) return null;

  const setField = (key: keyof Draft, value: any) => {
    const next: Draft = { ...draft, [key]: value, isSaved: false };
    if (key === "startDate") next.endDate = plusOneDayISO(value);
    scheduleSave(next);
  };

  const validate = () => {
    const toCheck = {
      providerId: draft.providerId,
      serviceOrder: draft.serviceOrder,
      carId: draft.carId,
      odometer: draft.odometer,
      engineHours: draft.engineHours,
      startDate: draft.startDate,
      endDate: draft.endDate,
      type: draft.type,
      serviceDescription: draft.serviceDescription,
    };
    const parse = serviceLogSchema.safeParse(toCheck);
    return parse;
  };

  const onCreateLog = () => {
    const parsed = validate();
    if (!parsed.success) {
      alert(
        "Validation error: " +
          parsed.error.issues.map((i) => i.message).join(", ")
      );
      return;
    }
    dispatch(createLog(parsed.data));
    dispatch(deleteDraft(draftId));
    const nextId = nanoid();
    setDraftId(nextId);
  };

  const onCreateDraft = () => {
    const nextId = nanoid();
    setDraftId(nextId);
  };

  const onDeleteDraft = () => {
    dispatch(deleteDraft(draftId));
    const nextId = nanoid();
    setDraftId(nextId);
  };

  const onClearAll = () => {
    dispatch(clearDrafts());
    const nextId = nanoid();
    setDraftId(nextId);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="card lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Draft Form</h2>
          <div className="text-sm">
            {draft.isSaving
              ? "Saving…"
              : draft.isSaved
              ? "Draft saved ✓"
              : "Not saved"}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label.Root htmlFor="providerId" className="text-sm">
              Provider ID
            </Label.Root>
            <input
              id="providerId"
              className="w-full border rounded-xl px-3 py-2"
              value={draft.providerId}
              onChange={(e) => setField("providerId", e.target.value)}
            />
          </div>
          <div>
            <Label.Root htmlFor="serviceOrder" className="text-sm">
              Service Order
            </Label.Root>
            <input
              id="serviceOrder"
              className="w-full border rounded-xl px-3 py-2"
              value={draft.serviceOrder}
              onChange={(e) => setField("serviceOrder", e.target.value)}
            />
          </div>
          <div>
            <Label.Root htmlFor="carId" className="text-sm">
              Car ID
            </Label.Root>
            <input
              id="carId"
              className="w-full border rounded-xl px-3 py-2"
              value={draft.carId}
              onChange={(e) => setField("carId", e.target.value)}
            />
          </div>
          <div>
            <Label.Root htmlFor="odometer" className="text-sm">
              Odometer (mi)
            </Label.Root>
            <input
              id="odometer"
              type="number"
              className="w-full border rounded-xl px-3 py-2"
              value={draft.odometer}
              onChange={(e) => setField("odometer", Number(e.target.value))}
            />
          </div>
          <div>
            <Label.Root htmlFor="engineHours" className="text-sm">
              Engine Hours
            </Label.Root>
            <input
              id="engineHours"
              type="number"
              className="w-full border rounded-xl px-3 py-2"
              value={draft.engineHours}
              onChange={(e) => setField("engineHours", Number(e.target.value))}
            />
          </div>
          <div>
            <Label.Root htmlFor="type" className="text-sm">
              Type
            </Label.Root>
            <Select.Root
              value={draft.type}
              onValueChange={(v) => setField("type", v)}
            >
              <Select.Trigger className="w-full border rounded-xl px-3 py-2 text-left">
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
            <Label.Root htmlFor="startDate" className="text-sm">
              Start Date
            </Label.Root>
            <input
              id="startDate"
              type="date"
              className="w-full border rounded-xl px-3 py-2"
              value={draft.startDate}
              onChange={(e) => setField("startDate", e.target.value)}
            />
          </div>
          <div>
            <Label.Root htmlFor="endDate" className="text-sm">
              End Date
            </Label.Root>
            <input
              id="endDate"
              type="date"
              className="w-full border rounded-xl px-3 py-2"
              value={draft.endDate}
              onChange={(e) => setField("endDate", e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label.Root htmlFor="serviceDescription" className="text-sm">
            Service Description
          </Label.Root>
          <textarea
            id="serviceDescription"
            className="w-full border rounded-xl px-3 py-2 min-h-[100px]"
            value={draft.serviceDescription}
            onChange={(e) => setField("serviceDescription", e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <button className="btn" onClick={onCreateDraft}>
            Create Draft
          </button>
          <button className="btn" onClick={onDeleteDraft}>
            Delete Draft
          </button>
          <button className="btn" onClick={onClearAll}>
            Clear All Drafts
          </button>
          <button className="btn btn-primary" onClick={onCreateLog}>
            Create Service Log
          </button>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-3">Drafts</h3>
        <ul className="space-y-2">
          {draftsOrder.length === 0 && (
            <li className="text-sm opacity-70">Нет черновиков</li>
          )}
          {draftsOrder.map((id: string) => (
            <li key={id}>
              <button
                onClick={() => setDraftId(id)}
                className={`w-full text-left px-3 py-2 rounded-xl border ${
                  id === draftId ? "bg-gray-100" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium">Draft {id.slice(0, 6)}</div>
                  <div className="text-xs opacity-70">
                    {drafts[id]?.isSaved ? "✓ saved" : "• editing"}
                  </div>
                </div>
                <div className="text-xs opacity-70 truncate">
                  {drafts[id]?.serviceDescription || "No description"}
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
