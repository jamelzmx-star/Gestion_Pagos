import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import { generateId, getCurrentWeekDates } from '../utils/helpers'

const AppContext = createContext(null)

function buildInitialState() {
  const now = Date.now()
  return {
    currentUser: null,
    employees: [
      { id: 'admin-1', name: 'Admin', salary: 0, role: 'admin', pin: '0000', active: true, createdAt: now },
    ],
    weeks: [],
    attendance: [],
    loans: [],
    toasts: [],
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem('empleados_v2')
    if (raw) {
      const parsed = JSON.parse(raw)
      return { ...parsed, currentUser: null, toasts: [] }
    }
  } catch {}
  return buildInitialState()
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':   return { ...state, currentUser: action.payload }
    case 'LOGOUT':     return { ...state, currentUser: null }

    case 'ADD_EMPLOYEE':
      return { ...state, employees: [...state.employees, action.payload] }
    case 'UPDATE_EMPLOYEE':
      return { ...state, employees: state.employees.map(e => e.id === action.payload.id ? { ...e, ...action.payload } : e) }
    case 'DELETE_EMPLOYEE':
      return { ...state, employees: state.employees.map(e => e.id === action.payload ? { ...e, active: false } : e) }
    case 'REACTIVATE_EMPLOYEE':
      return { ...state, employees: state.employees.map(e => e.id === action.payload ? { ...e, active: true } : e) }
    case 'REMOVE_EMPLOYEE':
      return { ...state, employees: state.employees.filter(e => e.id !== action.payload) }

    case 'ADD_WEEK':
      return { ...state, weeks: [...state.weeks, action.payload] }
    case 'UPDATE_WEEK':
      return { ...state, weeks: state.weeks.map(w => w.id === action.payload.id ? { ...w, ...action.payload } : w) }

    case 'SET_ATTENDANCE': {
      const exists = state.attendance.find(a => a.employeeId === action.payload.employeeId && a.date === action.payload.date)
      if (exists) {
        return { ...state, attendance: state.attendance.map(a => a.id === exists.id ? { ...a, ...action.payload, updatedAt: Date.now() } : a) }
      }
      return { ...state, attendance: [...state.attendance, action.payload] }
    }
    case 'UPDATE_ATTENDANCE':
      return { ...state, attendance: state.attendance.map(a => a.id === action.payload.id ? { ...a, ...action.payload, updatedAt: Date.now() } : a) }

    case 'ADD_LOAN':
      return { ...state, loans: [...state.loans, action.payload] }
    case 'DELETE_LOAN':
      return { ...state, loans: state.loans.filter(l => l.id !== action.payload) }

    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.payload] }
    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter(t => t.id !== action.payload) }

    default: return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, loadState)

  useEffect(() => {
    const { toasts, currentUser, ...persist } = state
    localStorage.setItem('empleados_v2', JSON.stringify(persist))
  }, [state])

  const login = useCallback((employeeId, pin) => {
    const emp = state.employees.find(e => e.id === employeeId && e.pin === pin && e.active)
    if (emp) { dispatch({ type: 'SET_USER', payload: emp }); return { success: true, role: emp.role } }
    return { success: false }
  }, [state.employees])

  const logout = useCallback(() => dispatch({ type: 'LOGOUT' }), [])

  const toast = useCallback((message, type = 'info') => {
    const id = generateId()
    dispatch({ type: 'ADD_TOAST', payload: { id, message, type } })
    setTimeout(() => dispatch({ type: 'REMOVE_TOAST', payload: id }), 3500)
  }, [])

  const addEmployee = useCallback((data) => {
    const emp = { id: generateId(), active: true, createdAt: Date.now(), role: 'employee', ...data }
    dispatch({ type: 'ADD_EMPLOYEE', payload: emp })
    toast(`Empleado "${emp.name}" creado`, 'success')
    return emp
  }, [toast])

  const updateEmployee = useCallback((id, data) => {
    dispatch({ type: 'UPDATE_EMPLOYEE', payload: { id, ...data } })
    toast('Empleado actualizado', 'success')
  }, [toast])

  const deleteEmployee = useCallback((id) => {
    dispatch({ type: 'DELETE_EMPLOYEE', payload: id })
    toast('Empleado desactivado', 'warning')
  }, [toast])

  const reactivateEmployee = useCallback((id) => {
    dispatch({ type: 'REACTIVATE_EMPLOYEE', payload: id })
    toast('Empleado reactivado', 'success')
  }, [toast])

  const removeEmployee = useCallback((id) => {
    dispatch({ type: 'REMOVE_EMPLOYEE', payload: id })
    toast('Empleado eliminado permanentemente', 'warning')
  }, [toast])

  const getOrCreateWeek = useCallback((startDate) => {
    const existing = state.weeks.find(w => w.startDate === startDate)
    if (existing) return existing
    const d = new Date(startDate + 'T00:00:00')
    d.setDate(d.getDate() + 6)
    const endDate = d.toISOString().split('T')[0]
    const week = { id: generateId(), startDate, endDate, status: 'open', totalPaid: 0, paidAt: null, createdAt: Date.now() }
    dispatch({ type: 'ADD_WEEK', payload: week })
    return week
  }, [state.weeks])

  const closeWeek = useCallback((weekId, totalPaid) => {
    dispatch({ type: 'UPDATE_WEEK', payload: { id: weekId, status: 'paid', totalPaid, paidAt: Date.now() } })
    toast('Semana cerrada y marcada como pagada ✓', 'success')
  }, [toast])

  // Reabre una semana pagada para permitir edición
  const openWeek = useCallback((weekId) => {
    dispatch({ type: 'UPDATE_WEEK', payload: { id: weekId, status: 'open', totalPaid: 0, paidAt: null } })
    toast('Semana reabierta — ya es editable', 'warning')
  }, [toast])

  const setAttendance = useCallback((data) => {
    const record = { id: generateId(), createdAt: Date.now(), updatedAt: Date.now(), ...data }
    dispatch({ type: 'SET_ATTENDANCE', payload: record })
    toast('Registro guardado', 'success')
  }, [toast])

  const updateAttendance = useCallback((id, data) => {
    dispatch({ type: 'UPDATE_ATTENDANCE', payload: { id, ...data } })
    toast('Registro actualizado', 'success')
  }, [toast])

  const addLoan = useCallback((data) => {
    const loan = { id: generateId(), createdAt: Date.now(), ...data }
    dispatch({ type: 'ADD_LOAN', payload: loan })
    toast('Préstamo registrado', 'success')
  }, [toast])

  const deleteLoan = useCallback((id) => {
    dispatch({ type: 'DELETE_LOAN', payload: id })
    toast('Préstamo eliminado', 'info')
  }, [toast])

  const exportData = useCallback(() => {
    const { toasts, currentUser, ...data } = state
    return JSON.stringify(data, null, 2)
  }, [state])

  const importData = useCallback((json) => {
    try {
      const data = JSON.parse(json)
      localStorage.setItem('empleados_v2', JSON.stringify(data))
      window.location.reload()
      return true
    } catch {
      toast('Error al importar: JSON inválido', 'error')
      return false
    }
  }, [toast])

  const getWeekAttendance = useCallback((weekId) =>
    state.attendance.filter(a => a.weekId === weekId),
  [state.attendance])

  const getEmployeeAttendance = useCallback((employeeId, weekId) =>
    state.attendance.filter(a => a.employeeId === employeeId && a.weekId === weekId),
  [state.attendance])

  const getAttendanceForDate = useCallback((employeeId, date) =>
    state.attendance.find(a => a.employeeId === employeeId && a.date === date),
  [state.attendance])

  const getEmployeeLoans = useCallback((employeeId) =>
    state.loans.filter(l => l.employeeId === employeeId).sort((a, b) => b.createdAt - a.createdAt),
  [state.loans])

  const getActiveEmployees = useCallback(() =>
    state.employees.filter(e => e.active && e.role === 'employee'),
  [state.employees])

  const value = {
    ...state,
    login, logout, toast,
    addEmployee, updateEmployee, deleteEmployee, reactivateEmployee, removeEmployee,
    getOrCreateWeek, closeWeek, openWeek,
    setAttendance, updateAttendance,
    addLoan, deleteLoan,
    exportData, importData,
    getWeekAttendance, getEmployeeAttendance, getAttendanceForDate,
    getEmployeeLoans, getActiveEmployees,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}