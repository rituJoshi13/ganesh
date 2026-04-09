import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AcademicYear {
  id: number;
  name: string;
  isActive: boolean;
}

interface Section {
  id: number;
  name: string;
  capacity: number | null;
}

interface Grade {
  id: number;
  name: string;
  description: string | null;
  sections: Section[];
}

interface AcademicState {
  activeYear: AcademicYear | null;
  grades: Grade[];
}

const initialState: AcademicState = {
  activeYear: null,
  grades: [],
};

const academicSlice = createSlice({
  name: 'academic',
  initialState,
  reducers: {
    setActiveYearState: (state, action: PayloadAction<AcademicYear | null>) => {
      state.activeYear = action.payload;
    },
    setGradesState: (state, action: PayloadAction<Grade[]>) => {
      state.grades = action.payload;
    },
  },
});

export const { setActiveYearState, setGradesState } = academicSlice.actions;
export default academicSlice.reducer;
