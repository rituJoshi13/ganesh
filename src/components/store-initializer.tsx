'use client';

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setActiveYearState } from '@/store/slices/academicSlice';

export function StoreInitializer({ activeYear }: { activeYear: any }) {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setActiveYearState(activeYear));
  }, [activeYear, dispatch]);

  return null;
}
