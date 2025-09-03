import { configureStore } from "@reduxjs/toolkit";
import drafts from "../features/drafts/draftsSlice";
import logs from "../features/logs/logsSlice";
import { debounce, loadState, saveState } from "../features/lib/persist";
// import { debounce, loadState, saveState } from "../lib/persist";

const preloadedState =
  loadState<ReturnType<typeof rootReducer> extends never ? any : any>();

function rootReducer(state: any, action: any) {
  return {
    drafts: drafts(state?.drafts, action),
    logs: logs(state?.logs, action),
  };
}

export const store = configureStore({
  reducer: rootReducer as any,
  preloadedState,
  middleware: (gDM) => gDM({ serializableCheck: false }),
});

// Дебаунс-подписка для автосохранения в LocalStorage
const persist = debounce(() => {
  const state = store.getState();
  // Можно сохранять выборочно: { drafts, logs }
  saveState({ drafts: state.drafts, logs: state.logs });
}, 500);

store.subscribe(persist);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
