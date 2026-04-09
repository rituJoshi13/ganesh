'use client';

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setActiveYearState, setGradesState } from '@/store/slices/academicSlice';

export function StoreInitializer({ activeYear, grades }: { activeYear?: any, grades?: any[] }) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (activeYear !== undefined) dispatch(setActiveYearState(activeYear));
    if (grades !== undefined) dispatch(setGradesState(grades));
  }, [activeYear, grades, dispatch]);

  return null;
}
