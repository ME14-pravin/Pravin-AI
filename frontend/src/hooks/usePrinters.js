import { useState, useEffect, useCallback } from 'react';
import { printersApi } from '../services/api';
import { subscribeToEvent } from '../services/socket';

export function usePrinters() {
  const [printers, setPrinters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPrinters = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await printersApi.getAll();
      setPrinters(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrinters();
  }, [fetchPrinters]);

  useEffect(() => {
    const unsubscribe = subscribeToEvent('printers_updated', () => {
      fetchPrinters();
    });

    return unsubscribe;
  }, [fetchPrinters]);

  const assignDepartment = async (printerId, department) => {
    try {
      await printersApi.assignDepartment(printerId, department);
      await fetchPrinters();
    } catch (err) {
      throw err;
    }
  };

  const toggleActive = async (printerId, isActive) => {
    try {
      await printersApi.toggleActive(printerId, isActive);
      await fetchPrinters();
    } catch (err) {
      throw err;
    }
  };

  const getDepartmentPrinter = (department) => {
    return printers.find(p => p.assigned_department === department);
  };

  return {
    printers,
    loading,
    error,
    refresh: fetchPrinters,
    assignDepartment,
    toggleActive,
    getDepartmentPrinter
  };
}
