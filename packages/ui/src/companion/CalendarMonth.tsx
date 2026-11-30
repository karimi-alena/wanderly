import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusRing } from '../effects';
import { useTheme } from '../theme';
import { useUiStrings } from '../locale';
import { IconButton } from '../components/IconButton';

/** A soft background behind a day. Neighbouring days with the same band join into one span. */
export type CalendarBand = {
  /** Background colour of the span, e.g. a phase tint. */
  color: string;
  /** Optional colour for the day number, to make some days stand out (e.g. period days). */
  textColor?: string;
};

export type CalendarMonthProps = {
  /** The chosen day, shown filled. */
  selected?: Date | null;
  onSelect: (date: Date) => void;
  /** Days before this can't be picked (e.g. today, for upcoming events). */
  minDate?: Date;
  /** Days after this can't be picked (e.g. today, for a past period). */
  maxDate?: Date;
  /** Background band per day, e.g. the phase it falls in. Same-colour neighbours join up. */
  band?: (date: Date) => CalendarBand | undefined;
  /** Days with something on them (an event); they get a small dot under the number. */
  marked?: (date: Date) => boolean;
  /** Month shown first; defaults to the selected day's month, else this month. */
  initialMonth?: Date;
};

const capitalise = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date, b: Date) => +startOfDay(a) === +startOfDay(b);

function Day({
  date,
  selected,
  today,
  disabled,
  band,
  joinLeft,
  joinRight,
  marked,
  onPress,
}: {
  date: Date;
  selected: boolean;
  today: boolean;
  disabled: boolean;
  band?: CalendarBand;
  joinLeft: boolean;
  joinRight: boolean;
  marked: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  const s = useUiStrings();
  const { widthHeight, spacer } = t.dimension;
  const { focusProps, ringStyle } = useFocusRing(t);
  const size = widthHeight.wh40;
  const round = t.radius.full;
  // Today is a solid brand circle, always visible. The chosen day is a white ring, so the
  // phase band still shows through it; when today is chosen it gets both.
  const fg = today
    ? t.color.text.brand.onSolid
    : disabled
      ? t.color.text.neutral.disabled
      : (band?.textColor ?? t.color.text.neutral.body);
  const strong = today || selected || !!band?.textColor;
  return (
    <View
      style={{
        flex: 1,
        height: size,
        marginVertical: spacer.sp2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: band && !disabled ? band.color : 'transparent',
        // Rounded ends where the span starts and stops; flat where it continues.
        borderTopLeftRadius: joinLeft ? 0 : round,
        borderBottomLeftRadius: joinLeft ? 0 : round,
        borderTopRightRadius: joinRight ? 0 : round,
        borderBottomRightRadius: joinRight ? 0 : round,
      }}
    >
      <Pressable
        role="button"
        aria-label={`${today ? `${s.today}, ` : ''}${date.toLocaleDateString(s.dateLocale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${marked ? `, ${s.hasEvent}` : ''}`}
        aria-selected={selected}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={onPress}
        {...focusProps}
        style={({ pressed }) => ({
          ...ringStyle,
          // Shrinks to the cell on narrow phones, up to the 40pt circle.
          height: '100%',
          maxWidth: size,
          aspectRatio: 1,
          borderRadius: t.radius.full,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: selected ? t.borderWidth.thick : 0,
          borderColor: t.color.border.neutral.inverse,
          backgroundColor: today
            ? pressed
              ? t.color.surface.brand.hover
              : t.color.surface.brand.solid
            : pressed
              ? t.color.surface.neutral.subtle
              : 'transparent',
        })}
      >
        <Text style={[strong ? t.typography.label.md : t.typography.body.sm, { color: fg }]}>{date.getDate()}</Text>
        {marked && (
          <View
            style={{
              position: 'absolute',
              bottom: spacer.sp4,
              width: spacer.sp4,
              height: spacer.sp4,
              borderRadius: t.radius.full,
              backgroundColor: today ? t.color.text.brand.onSolid : t.color.text.neutral.body,
            }}
          />
        )}
      </Pressable>
    </View>
  );
}

/** Month-view date picker: month header with arrows, weekday row, and week rows of days. */
export function CalendarMonth({ selected, onSelect, minDate, maxDate, band, marked, initialMonth }: CalendarMonthProps) {
  const t = useTheme();
  const s = useUiStrings();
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
  const isDisabled = (d: Date) => (!!min && d < min) || (!!max && d > max);
  const bandOf = (d: Date | null) => (d && !isDisabled(d) ? band?.(d) : undefined);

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
          {capitalise(month.toLocaleDateString(s.dateLocale, { month: 'long', year: 'numeric' }).replace(' г.', ''))}
        </Text>
        <View style={{ opacity: canGoBack ? 1 : 0.3 }} pointerEvents={canGoBack ? 'auto' : 'none'}>
          <IconButton icon="chevron-left" label={s.previousMonth} onPress={() => shift(-1)} />
        </View>
        <View style={{ opacity: canGoForward ? 1 : 0.3 }} pointerEvents={canGoForward ? 'auto' : 'none'}>
          <IconButton icon="chevron-right" label={s.nextMonth} onPress={() => shift(1)} />
        </View>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {s.weekdays.map((d, i) => (
          <Text key={i} style={[t.typography.caption, { flex: 1, textAlign: 'center', color: t.color.text.neutral.muted }]}>
            {d}
          </Text>
        ))}
      </View>
      {/* Explicit week rows of 7 equal cells: percentage widths can round past the row on
          phones and push Sunday onto the next line. */}
      <View>
        {weeks.map((week, w) => (
          <View key={w} style={{ flexDirection: 'row' }}>
            {week.map((date, i) => {
              if (!date) return <View key={i} style={{ flex: 1 }} />;
              const b = bandOf(date);
              const same = (other: Date | null) => !!b && bandOf(other)?.color === b.color;
              return (
                <Day
                  key={i}
                  date={date}
                  selected={!!selected && sameDay(selected, date)}
                  today={sameDay(today, date)}
                  disabled={isDisabled(date)}
                  band={b}
                  joinLeft={i > 0 && same(week[i - 1])}
                  joinRight={i < 6 && same(week[i + 1])}
                  marked={!!marked?.(date)}
                  onPress={() => onSelect(date)}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
