import test from 'node:test';
import assert from 'node:assert/strict';
import { JAN_2027_CALENDAR_DAYS } from '../data/january2027Calendar';
import {
  buildJanuary2027Matrix,
  getAdjacentCalendarDay,
  matchesCalendarFilters,
  summarizeCalendarCounts,
} from './calendarGrid';

const HYPHEN_OR_DASH_RE = /[-–—]/;

test('January 2027 calendar covers exact consecutive dates from Jan 1 to Jan 31 with aligned weekdays', () => {
  assert.equal(JAN_2027_CALENDAR_DAYS.length, 31);

  const weekdayFormatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });

  JAN_2027_CALENDAR_DAYS.forEach((entry, idx) => {
    const dayNum = idx + 1;
    const expectedIso = `2027-01-${String(dayNum).padStart(2, '0')}`;
    assert.equal(entry.dayNumber, dayNum);
    assert.equal(entry.isoDate, expectedIso);

    const expectedWeekday = weekdayFormatter.format(new Date(Date.UTC(2027, 0, dayNum)));
    assert.equal(
      entry.weekdayName,
      expectedWeekday,
      `Weekday mismatch on ${expectedIso}: expected ${expectedWeekday}, got ${entry.weekdayName}`
    );
  });

  assert.equal(JAN_2027_CALENDAR_DAYS[0].weekdayName, 'Friday');
  assert.equal(JAN_2027_CALENDAR_DAYS[30].weekdayName, 'Sunday');
});

test('January 2027 deliverable counts match 12 monthly reels + 8 static posts + 11 story days', () => {
  const counts = summarizeCalendarCounts(JAN_2027_CALENDAR_DAYS);
  assert.equal(counts.totalDays, 31);
  assert.equal(counts.reels, 12);
  assert.equal(counts.statics, 8);
  assert.equal(counts.stories, 11);
  assert.equal(counts.feedDeliverables, 20);

  const reelPillars = new Set(
    JAN_2027_CALENDAR_DAYS.filter((d) => d.format === 'reel').map((d) => d.pillar)
  );
  assert.deepEqual(
    reelPillars,
    new Set([
      'Cafe Experience',
      'Product Showcases',
      'Customer Education',
      'Customer Lifestyle',
      'Behind the Scenes',
      'Approved Promotions',
    ])
  );
});

test('Monday-first January 2027 matrix builds 5 clean 7-column rows with 4 leading empty slots', () => {
  const matrix = buildJanuary2027Matrix(JAN_2027_CALENDAR_DAYS);
  assert.equal(matrix.length, 5);
  for (const row of matrix) {
    assert.equal(row.length, 7);
  }
  assert.equal(matrix[0][0].day, null);
  assert.equal(matrix[0][3].day, null);
  assert.equal(matrix[0][4].day?.dayNumber, 1);
  assert.equal(matrix[4][6].day?.dayNumber, 31);
});

test('adjacent day stepping and format/branch filters work cleanly', () => {
  assert.equal(getAdjacentCalendarDay(JAN_2027_CALENDAR_DAYS, '2027-01-01', -1), null);
  assert.equal(getAdjacentCalendarDay(JAN_2027_CALENDAR_DAYS, '2027-01-01', 1)?.dayNumber, 2);
  assert.equal(getAdjacentCalendarDay(JAN_2027_CALENDAR_DAYS, '2027-01-31', 1), null);
  assert.equal(getAdjacentCalendarDay(JAN_2027_CALENDAR_DAYS, '2027-01-31', -1)?.dayNumber, 30);

  const reelsInMaskan = JAN_2027_CALENDAR_DAYS.filter((d) =>
    matchesCalendarFilters(d, 'reel', 'maskan')
  );
  assert.ok(reelsInMaskan.length > 0);
  assert.ok(reelsInMaskan.every((d) => d.format === 'reel'));
});

test('all user-facing January 2027 calendar copy obeys strict zero-hyphen and zero-dash rule', () => {
  const violations: Array<{ day: number; field: string; value: string }> = [];

  for (const entry of JAN_2027_CALENDAR_DAYS) {
    const check = (field: string, value: string) => {
      if (HYPHEN_OR_DASH_RE.test(value)) {
        violations.push({ day: entry.dayNumber, field, value });
      }
    };

    check('displayDate', entry.displayDate);
    check('weekdayName', entry.weekdayName);
    check('shortWeekday', entry.shortWeekday);
    check('formatCode', entry.formatCode);
    check('formatLabel', entry.formatLabel);
    check('pillar', entry.pillar);
    check('branchFocus', entry.branchFocus);
    check('audienceSegment', entry.audienceSegment);
    check('title', entry.title);
    check('hook', entry.hook);
    check('reelDescription', entry.reelDescription);
    entry.shotList.forEach((shot, i) => check(`shotList[${i}]`, shot));
    check('captionAngle', entry.captionAngle);
    check('audioCue', entry.audioCue);
    check('postTime', entry.postTime);

    if (entry.productionScript) {
      check('productionScript.heading', entry.productionScript.heading);
      entry.productionScript.beats.forEach((b, i) => {
        check(`productionScript.beats[${i}].time`, b.time);
        check(`productionScript.beats[${i}].visualAndShoot`, b.visualAndShoot);
        check(`productionScript.beats[${i}].audioAndVo`, b.audioAndVo);
        check(`productionScript.beats[${i}].onScreenText`, b.onScreenText);
      });
      check('productionScript.textOptionsHeading', entry.productionScript.textOptionsHeading);
      entry.productionScript.textOptions.forEach((opt, i) => {
        check(`productionScript.textOptions[${i}].label`, opt.label);
        check(`productionScript.textOptions[${i}].opening`, opt.opening);
        check(`productionScript.textOptions[${i}].closing`, opt.closing);
      });
      check('productionScript.voAlternativesHeading', entry.productionScript.voAlternativesHeading);
      entry.productionScript.voAlternatives.forEach((line, i) =>
        check(`productionScript.voAlternatives[${i}]`, line)
      );
      check('productionScript.proTipsHeading', entry.productionScript.proTipsHeading);
      entry.productionScript.proTips.forEach((tip, i) => {
        check(`productionScript.proTips[${i}].title`, tip.title);
        check(`productionScript.proTips[${i}].detail`, tip.detail);
      });
    }
  }

  assert.deepEqual(violations, [], `Forbidden hyphens/dashes in calendar: ${JSON.stringify(violations)}`);

  const jan1 = JAN_2027_CALENDAR_DAYS[0];
  assert.ok(jan1.productionScript, 'Jan 1, 2027 must include full 28-second production script');
  assert.equal(jan1.productionScript.beats.length, 10);
  assert.equal(jan1.productionScript.textOptions.length, 3);
  assert.equal(jan1.productionScript.voAlternatives.length, 3);
  assert.equal(jan1.productionScript.proTips.length, 4);
});
