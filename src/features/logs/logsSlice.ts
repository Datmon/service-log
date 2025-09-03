import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

import type { ServiceLog } from "./types";

export type LogsState = {
  items: Record<string, ServiceLog>;
  order: string[];
};

const initialState: LogsState = { items: {}, order: [] };

const logsSlice = createSlice({
  name: "logs",
  initialState,
  reducers: {
    createLog: {
      reducer(state, action: PayloadAction<ServiceLog>) {
        const log = action.payload;
        state.items[log.id] = log;
        state.order.unshift(log.id);
      },
      prepare(input: Omit<ServiceLog, "id" | "createdAt" | "updatedAt">) {
        const now = new Date().toISOString();
        return {
          payload: { ...input, id: nanoid(), createdAt: now, updatedAt: now },
        };
      },
    },
    updateLog(state, action: PayloadAction<ServiceLog>) {
      const log = action.payload;
      state.items[log.id] = { ...log, updatedAt: new Date().toISOString() };
    },
    deleteLog(state, action: PayloadAction<string>) {
      const id = action.payload;
      delete state.items[id];
      state.order = state.order.filter((x) => x !== id);
    },
  },
});

export const { createLog, updateLog, deleteLog } = logsSlice.actions;
export default logsSlice.reducer;
