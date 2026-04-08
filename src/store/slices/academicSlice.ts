import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AcademicYear {
  id: number;
  name: string;
  isActive: boolean;
}

interface AcademicState {
  activeYear: AcademicYear | null;
}

const initialState: AcademicState = {
  activeYear: null,
};

const academicSlice = createSlice({
  name: 'academic',
  initialState,
  reducers: {
    setActiveYearState: (state, action: PayloadAction<AcademicYear | null>) => {
      state.activeYear = action.payload;
    },
  },
});

export const { setActiveYearState } = academicSlice.actions;
export default academicSlice.reducer;
