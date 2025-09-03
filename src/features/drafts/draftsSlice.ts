import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Draft } from "../logs/types";

export type DraftsState = {
  items: Record<string, Draft>; // id -> draft
  order: string[]; // для списка/таблицы
};

const initialState: DraftsState = { items: {}, order: [] };

const draftsSlice = createSlice({
  name: "drafts",
  initialState,
  reducers: {
    upsertDraft(state, action: PayloadAction<Draft>) {
      const d = action.payload;
      state.items[d.id] = d;
      if (!state.order.includes(d.id)) state.order.unshift(d.id);
    },
    markSaving(
      state,
      action: PayloadAction<{ id: string; isSaving: boolean }>
    ) {
      const d = state.items[action.payload.id];
      if (d) d.isSaving = action.payload.isSaving;
    },
    markSaved(state, action: PayloadAction<{ id: string; savedAt: string }>) {
      const d = state.items[action.payload.id];
      if (d) {
        d.isSaving = false;
        d.isSaved = true;
        d.savedAt = action.payload.savedAt;
      }
    },
    deleteDraft(state, action: PayloadAction<string>) {
      const id = action.payload;
      delete state.items[id];
      state.order = state.order.filter((x) => x !== id);
    },
    clearDrafts(state) {
      state.items = {};
      state.order = [];
    },
  },
});

export const { upsertDraft, markSaving, markSaved, deleteDraft, clearDrafts } =
  draftsSlice.actions;
export default draftsSlice.reducer;
