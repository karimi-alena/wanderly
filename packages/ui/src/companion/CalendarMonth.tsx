import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusRing } from '../effects';
import { useTheme } from '../theme';
import { IconButton } from '../components/IconButton';

export type CalendarMonthProps = {
  /** The chosen day, shown filled. */
  selected?: Date | null;
  onSelect: (date: Date) => void;
  /** Days before this can't be picked (e.g. today, for upcoming events). */
  minDate?: Date;
  /** Days after this can't be picked (e.g. today, for a past period). */
  maxDate?: Date;
  /** Optional small dot under a day, e.g. the phase colour it falls in. */
  dot?: (date: Date) => string | undefined;
  /** Days to highlight, e.g. ones with an event. */
  marked?: (date: Date) => boolean;
  /** Month shown first; defaults to the selected day's month, else this month. */
  initialMonth?: Date;
};

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date, b: Date) => +startOfDay(a) === +startOfDay(b);

function Day({
  date,
  selected,
  today,
  disabled,
  dot,
  marked,
  onPress,
}: {
  date: Date;
  selected: boolean;
  today: boolean;
  disabled: boolean;
  dot?: string;
  marked?: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const { widthHeight, spacer } = t.dimension;
  const { focusProps, ringStyle } = useFocusRing(t);
  const size = widthHeight.wh40;
  const fg = selected ? t.color.text.neutral.inverse : disabled ? t.color.text.neutral.disabled : t.color.text.neutral.body;
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: spacer.sp2, paddingVertical: spacer.sp2 }}>
      <Pressable
        role="button"
        aria-label={date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        aria-selected={selected}
        aria-description={marked ? 'Has a plan' : undefined}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={onPress}
        {...focusProps}
        style={({ pressed }) => ({
          ...ringStyle,
          // Shrinks to the cell on narrow phones, up to the 40pt circle.
          width: '100%',
          maxWidth: size,
          aspectRatio: 1,
          borderRadius: t.radius.full,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: today && !selected ? t.borderWidth.thin : 0,
          borderColor: t.color.border.brand.active,
          backgroundColor: selected
            ? t.color.surface.neutral.inverse
            : marked
              ? t.color.surface.brand.subtle
              : pressed
                ? t.color.surface.neutral.subtle
                : 'transparent',
        })}
      >
        <Text style={[marked && !selected ? t.typography.label.md : t.typography.body.sm, { color: marked && !selected ? t.color.text.brand.active : fg }]}>
          {date.getDate()}
        </Text>
      </Pressable>
      <View
        style={{
          width: spacer.sp4,
          height: spacer.sp4,
          borderRadius: t.radius.full,
          backgroundColor: dot && !disabled ? dot : 'transparent',
        }}
      />
    </View>
  );
}

/** Month-view date picker: month header with arrows, weekday row, and a grid of days. */
export function CalendarMonth({ selected, onSelect, minDate, maxDate, dot, marked, initialMonth }: CalendarMonthProps) {
  const t = useTheme();
  const { spacer } = t.dimension;
  const first = initialMonth ?? selected ?? new Date();
  const [month, setMonth] = useState(new Date(first.getFullYear(), first.getMonth(), 1));
  const today = new Date();

  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  // Monday-first weeks: blanks before day 1.
  const lead = (month.getDay() + 6) % 7;
  const min = minDate ? startOfDay(minDate) : null;
  const max = maxDate ? startOfDay(maxDate) : null;
  const canGoBack = !min || month > new Date(min.getFullYear(), min.getMonth(), 1);
  const canGoForward = !max || month < new Date(max.getFullYear(), max.getMonth(), 1);
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  // Blanks before day 1, the days, then blanks to finish the last week.
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  return (
    <View style={{ gap: spacer.sp8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text role="heading" style={[t.typography.heading.sm, { flex: 1, color: t.color.text.neutral.body }]}>
          {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
        </Text>
        <View style={{ opacity: canGoBack ? 1 : 0.3 }} pointerEvents={canGoBack ? 'auto' : 'none'}>
          <IconButton icon="chevron-left" label="Previous month" onPress={() => shift(-1)} />
        </View>
        <View style={{ opacity: canGoForward ? 1 : 0.3 }} pointerEvents={canGoForward ? 'auto' : 'none'}>
          <IconButton icon="chevron-right" label="Next month" onPress={() => shift(1)} />
        </View>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {WEEKDAYS.map((d, i) => (
          <Text key={i} style={[t.typography.caption, { flex: 1, textAlign: 'center', color: t.color.text.neutral.muted }]}>
            {d}
          </Text>
        ))}
      </View>
      {/* Explicit week rows of 7 equal cells: percentage widths can round past the row on
          phones and push Sunday onto the next line. */}
      {weeks.map((week, w) => (
        <View key={w} style={{ flexDirection: 'row' }}>
          {week.map((date, i) =>
            date ? (
              <Day
                key={i}
                date={date}
                selected={!!selected && sameDay(selected, date)}
                today={sameDay(today, date)}
                disabled={(!!min && date < min) || (!!max && date > max)}
                dot={dot?.(date)}
                marked={marked?.(date)}
                onPress={() => onSelect(date)}
              />
            ) : (
              <View key={i} style={{ flex: 1 }} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}
