import React, { createContext, useContext, useReducer, useCallback } from 'react';

const SettingsContext = createContext();

const initialState = {
  printers: [],
  departments: [
    { id: 'kitchen', name: 'Kitchen', color: '#ef4444' },
    { id: 'bakery', name: 'Bakery', color: '#f59e0b' },
    { id: 'packaging', name: 'Packaging', color: '#3b82f6' },
    { id: 'delivery', name: 'Delivery', color: '#22c55e' }
  ],
  printerAssignments: {},
  loading: false,
  error: null
};

function settingsReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_PRINTERS':
      return { ...state, printers: action.payload, loading: false };
    case 'ADD_PRINTER':
      return { ...state, printers: [...state.printers, action.payload] };
    case 'UPDATE_PRINTER':
      return {
        ...state,
        printers: state.printers.map(printer =>
          printer.id === action.payload.id ? { ...printer, ...action.payload } : printer
        )
      };
    case 'REMOVE_PRINTER':
      return {
        ...state,
        printers: state.printers.filter(printer => printer.id !== action.payload)
      };
    case 'SET_PRINTER_ASSIGNMENT':
      return {
        ...state,
        printerAssignments: {
          ...state.printerAssignments,
          [action.payload.departmentId]: action.payload.printerId
        }
      };
    case 'SET_DEPARTMENTS':
      return { ...state, departments: action.payload };
    default:
      return state;
  }
}

export function SettingsProvider({ children }) {
  const [state, dispatch] = useReducer(settingsReducer, initialState);

  const setLoading = useCallback((loading) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const setPrinters = useCallback((printers) => {
    dispatch({ type: 'SET_PRINTERS', payload: printers });
  }, []);

  const addPrinter = useCallback((printer) => {
    dispatch({ type: 'ADD_PRINTER', payload: printer });
  }, []);

  const updatePrinter = useCallback((printer) => {
    dispatch({ type: 'UPDATE_PRINTER', payload: printer });
  }, []);

  const removePrinter = useCallback((printerId) => {
    dispatch({ type: 'REMOVE_PRINTER', payload: printerId });
  }, []);

  const setPrinterAssignment = useCallback((departmentId, printerId) => {
    dispatch({ type: 'SET_PRINTER_ASSIGNMENT', payload: { departmentId, printerId } });
  }, []);

  const setDepartments = useCallback((departments) => {
    dispatch({ type: 'SET_DEPARTMENTS', payload: departments });
  }, []);

  const value = {
    ...state,
    setLoading,
    setError,
    setPrinters,
    addPrinter,
    updatePrinter,
    removePrinter,
    setPrinterAssignment,
    setDepartments
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}

export default SettingsContext;
