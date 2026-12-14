import { format, parseISO, subDays, addDays, isSameDay, startOfWeek, endOfWeek } from 'date-fns'

export function toDateKey(date = new Date()) {
  return format(date, 'yyyy-MM-dd')
}

export function fromDateKey(dateKey) {
  return parseISO(dateKey)
}

export function formatDisplayDate(date = new Date()) {
  return format(date, 'EEEE, MMM d')
}

export function formatShortDate(date = new Date()) {
  return format(date, 'MMM d')
}

export function getYesterday(dateKey) {
  return toDateKey(subDays(fromDateKey(dateKey), 1))
}

export function getTomorrow(dateKey) {
  return toDateKey(addDays(fromDateKey(dateKey), 1))
}

export function isSameDateKey(a, b) {
  if (!a || !b) return false
  return isSameDay(fromDateKey(a), fromDateKey(b))
}

export function lastNDays(n, endDate = new Date()) {
  const out = []
  for (let i = n - 1; i >= 0; i--) {
    out.push(toDateKey(subDays(endDate, i)))
  }
  return out
}

export function getWeekRange(date = new Date()) {
  return {
    start: startOfWeek(date),
    end: endOfWeek(date),
  }
}