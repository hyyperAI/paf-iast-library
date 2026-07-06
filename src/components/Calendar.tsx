import { useState } from 'react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, isBefore, addDays, startOfWeek, endOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent } from './ui/Card';
import Button from './ui/Button';
import { clsx } from 'clsx';

interface CalendarProps {
  selectedDate: Date | null;
  onDateSelect: (date: Date) => void;
}

const Calendar = ({ selectedDate, onDateSelect }: CalendarProps) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getNextWorkingDays = (count: number): Date[] => {
    const workingDays: Date[] = [];
    let current = new Date();

    while (workingDays.length < count) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        workingDays.push(new Date(current));
      }
      current = addDays(current, 1);
    }

    return workingDays;
  };

  const allowedDates = getNextWorkingDays(3);

  const isDateClickable = (date: Date): boolean => {
    return allowedDates.some(d => isSameDay(d, date));
  };

  const isWeekend = (date: Date): boolean => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const isPastDate = (date: Date): boolean => {
    return isBefore(date, new Date()) && !isToday(date);
  };

  const getDateClassName = (date: Date) => {
    const baseClasses = 'p-2 text-sm cursor-pointer hover:bg-primary-100/50 transition-colors rounded-md';

    if (!isSameMonth(date, currentMonth)) {
      return clsx(baseClasses, 'text-secondary-100/40 cursor-not-allowed');
    }

    if (isPastDate(date)) {
      return clsx(baseClasses, 'text-secondary-100/40 cursor-not-allowed');
    }

    if (isWeekend(date)) {
      return clsx(baseClasses, 'text-red-600 cursor-not-allowed bg-red-50/50');
    }

    if (isDateClickable(date)) {
      if (selectedDate && isSameDay(date, selectedDate)) {
        return clsx(baseClasses, 'bg-secondary-100 text-white font-medium');
      }
      if (isToday(date)) {
        return clsx(baseClasses, 'bg-secondary-100/20 text-secondary-100 font-medium');
      }
      return clsx(baseClasses, 'text-secondary-100');
    }

    return clsx(baseClasses, 'text-secondary-100/40 cursor-not-allowed');
  };

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <Card role="region" aria-label="Calendar">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={prevMonth}
            className="h-9 w-9 p-0"
            aria-label={`Previous month, ${format(currentMonth, 'MMMM yyyy')}`}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <h2 className="text-lg font-semibold text-secondary-100" aria-live="polite">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>

          <Button
            variant="ghost"
            size="sm"
            onClick={nextMonth}
            className="h-9 w-9 p-0"
            aria-label={`Next month, ${format(currentMonth, 'MMMM yyyy')}`}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2" role="row" aria-hidden="true">
          {weekdays.map((day) => (
            <div key={day} className="text-center text-xs font-medium text-secondary-100/70 py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1" role="grid" aria-label={`Calendar for ${format(currentMonth, 'MMMM yyyy')}`}>
          {days.map((day) => {
            const isClickableDate = isDateClickable(day) && !isWeekend(day) && !isPastDate(day);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isCurrentDay = isToday(day);
            const dayNumber = format(day, 'd');

            return (
              <div
                key={day.toString()}
                className={getDateClassName(day)}
                onClick={() => isClickableDate && onDateSelect(day)}
                role="gridcell"
                aria-label={`${format(day, 'EEEE, MMMM d, yyyy')}${isSelected ? ', selected' : ''}${isCurrentDay ? ', today' : ''}${isWeekend(day) ? ', weekend' : ''}${isPastDate(day) ? ', past date' : ''}${isClickableDate ? ', clickable' : ', not clickable'}`}
                aria-selected={isSelected || false}
                aria-disabled={!isClickableDate}
                tabIndex={isClickableDate ? 0 : -1}
                onKeyDown={(e) => {
                  if (isClickableDate && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onDateSelect(day);
                  }
                }}
              >
                {dayNumber}
              </div>
            );
          })}
        </div>

        <div className="mt-4 text-xs text-secondary-100/70" role="note" aria-label="Calendar legend">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-secondary-100 rounded-full" aria-hidden="true"></div>
              <span>Clickable</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-secondary-100/20 rounded-full" aria-hidden="true"></div>
              <span>Today</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500/50 rounded-full" aria-hidden="true"></div>
              <span>Weekend</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default Calendar;
