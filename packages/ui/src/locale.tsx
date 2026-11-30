// Words the shared components say themselves (calendar, meters, chat field). Apps pick the
// language with <UiLocaleProvider>; without one everything is in English.
import { createContext, useContext, type ReactNode } from 'react';

export type UiStrings = {
  /** Locale for dates, e.g. "en-GB". */
  dateLocale: string;
  /** Monday-first weekday initials. */
  weekdays: string[];
  previousMonth: string;
  nextMonth: string;
  today: string;
  hasEvent: string;
  /** Words for a 0–1 level: low, medium, good, high. */
  levels: [string, string, string, string];
  messageRhea: string;
  listening: string;
  send: string;
  holdToRecord: string;
  listenTo: (duration: string) => string;
  decrease: (label: string) => string;
  increase: (label: string) => string;
};

export const uiStrings: Record<'en' | 'ru', UiStrings> = {
  en: {
    dateLocale: 'en-GB',
    weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    today: 'Today',
    hasEvent: 'has an event',
    levels: ['Low', 'Medium', 'Good', 'High'],
    messageRhea: 'Message Rhea',
    listening: 'Listening… release to send',
    send: 'Send',
    holdToRecord: 'Hold to record a voice message',
    listenTo: (d) => `Listen to Rhea, ${d}`,
    decrease: (l) => `Decrease ${l}`,
    increase: (l) => `Increase ${l}`,
  },
  ru: {
    dateLocale: 'ru-RU',
    weekdays: ['П', 'В', 'С', 'Ч', 'П', 'С', 'В'],
    previousMonth: 'Предыдущий месяц',
    nextMonth: 'Следующий месяц',
    today: 'Сегодня',
    hasEvent: 'есть событие',
    levels: ['Низкая', 'Средняя', 'Хорошая', 'Высокая'],
    messageRhea: 'Написать Rhea',
    listening: 'Слушаю… отпустите, чтобы отправить',
    send: 'Отправить',
    holdToRecord: 'Удерживайте, чтобы записать голосовое',
    listenTo: (d) => `Послушать Rhea, ${d}`,
    decrease: (l) => `Уменьшить: ${l}`,
    increase: (l) => `Увеличить: ${l}`,
  },
};

const UiLocaleContext = createContext<UiStrings>(uiStrings.en);

export function UiLocaleProvider({ strings, children }: { strings: UiStrings; children: ReactNode }) {
  return <UiLocaleContext.Provider value={strings}>{children}</UiLocaleContext.Provider>;
}

export const useUiStrings = () => useContext(UiLocaleContext);

/** Index into `levels` for a 0–1 value, matching levelWord(). */
export const levelIndex = (v: number) => (v < 0.4 ? 0 : v < 0.6 ? 1 : v < 0.8 ? 2 : 3);
