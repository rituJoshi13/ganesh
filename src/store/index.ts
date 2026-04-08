import { configureStore } from '@reduxjs/toolkit';
import counterReducer from './slices/counterSlice';
import academicReducer from './slices/academicSlice';

export const store = configureStore({
  reducer: {
    counter: counterReducer,
    academic: academicReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
