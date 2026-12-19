import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRAND_POSITIONING_LINE,
  CALENDAR_MONTHS,
  CAMPAIGN_CALENDAR_DAYS,
  CAMPAIGN_KPI_TABLE,
  CORE_CONTENT_OBJECTIVES,
  FIVE_STRATEGIC_PILLARS,
  LOCATION_INTEGRATION_MATRIX,
  MICRO_INFLUENCER_STRATEGY,
  SEASONAL_ALIGNMENT_NOTES,
} from '../data/january2027Calendar';
import {
  buildMonthCalendarMatrix,
  getAdjacentCalendarDay,
  getDaysForMonth,
  matchesCalendarFilters,
  summarizeCalendarCounts,
} from './calendarGrid';

const HYPHEN_OR_DASH_RE = /[-–—]/;

test('4-month calendar covers exact 97 consecutive days from Dec 25, 2026 to Mar 31, 2027 with aligned UTC weekdays', () => {
  assert.equal(CAMPAIGN_CALENDAR_DAYS.length, 97);

  const weekdayFormatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });

  const startUtc = Date.UTC(2026, 11, 25); // Dec 25, 2026 (Friday)

  CAMPAIGN_CALENDAR_DAYS.forEach((entry, idx) => {
    const dt = new Date(startUtc + idx * 86_400_000);
    const yyyy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    const expectedIso = `${yyyy}-${mm}-${dd}`;
    const expectedMonthId = `${yyyy}-${mm}`;

    assert.equal(entry.isoDate, expectedIso);
    assert.equal(entry.monthId, expectedMonthId);
    assert.equal(entry.dayNumber, dt.getUTCDate());

    const expectedWeekday = weekdayFormatter.format(dt);
    assert.equal(
      entry.weekdayName,
      expectedWeekday,
      `Weekday mismatch on ${expectedIso}: expected ${expectedWeekday}, got ${entry.weekdayName}`
    );
  });

  assert.equal(getDaysForMonth(CAMPAIGN_CALENDAR_DAYS, '2026-12').length, 7);
  assert.equal(getDaysForMonth(CAMPAIGN_CALENDAR_DAYS, '2027-01').length, 31);
  assert.equal(getDaysForMonth(CAMPAIGN_CALENDAR_DAYS, '2027-02').length, 28);
  assert.equal(getDaysForMonth(CAMPAIGN_CALENDAR_DAYS, '2027-03').length, 31);
});

test('All requested Dec 2026 through Mar 2027 campaign concepts and preserved Roman Urdu lines exist on exact dates', () => {
  const counts = summarizeCalendarCounts(CAMPAIGN_CALENDAR_DAYS);
  assert.equal(counts.totalDays, 97);
  assert.equal(counts.reels + counts.statics + counts.campaigns + counts.collabs, 97);
  assert.equal(counts.campaigns, 6);
  assert.ok(counts.reels >= 40);
  assert.ok(counts.statics >= 12);

  const byIso = new Map(CAMPAIGN_CALENDAR_DAYS.map((d) => [d.isoDate, d]));

  // December 2026
  assert.ok(byIso.get('2026-12-25')?.title.includes('Apple Pay'));
  assert.equal(byIso.get('2026-12-26')?.title, 'This and My Homies');
  assert.ok(
    byIso.get('2026-12-28')?.reelDescription.includes('ap itni bari branch kese manage kerlete hain?')
  );
  assert.ok(byIso.get('2026-12-28')?.reelDescription.includes('hum professionals hain'));
  assert.equal(byIso.get('2026-12-29')?.format, 'static');
  assert.equal(byIso.get('2026-12-30')?.format, 'reel');
  assert.ok(byIso.get('2026-12-31')?.title.includes('NYE Stories & Team Reel'));

  // January 2027 (including Jan 1 full 28s script)
  const jan1 = byIso.get('2027-01-01');
  assert.ok(jan1?.productionScript, 'Jan 1, 2027 must keep full 28-second production script');
  assert.equal(jan1?.productionScript?.beats.length, 10);
  assert.equal(jan1?.productionScript?.textOptions.length, 3);
  assert.equal(jan1?.productionScript?.voAlternatives.length, 3);
  assert.equal(jan1?.productionScript?.proTips.length, 4);

  assert.ok(byIso.get('2027-01-03')?.title.includes('Menu Showcase'));
  assert.ok(
    byIso.get('2027-01-05')?.reelDescription.includes('boss ap ne bola tha new year per new bike denge')
  );
  assert.ok(
    byIso.get('2027-01-05')?.reelDescription.includes('agar is haftay 10k likes agaye to bike pakki')
  );
  assert.equal(byIso.get('2027-01-07')?.format, 'static');
  assert.ok(byIso.get('2027-01-08')?.title.includes('5 Reasons'));
  assert.ok(byIso.get('2027-01-09')?.title.includes('Menu Showcase'));
  assert.ok(byIso.get('2027-01-10')?.title.includes('Wedding Shoots'));
  assert.ok(byIso.get('2027-01-11')?.reelDescription.includes('baby'));
  assert.ok(byIso.get('2027-01-13')?.title.includes('Cinematic Menu'));
  assert.ok(byIso.get('2027-01-15')?.title.includes('AI Is Coming'));
  assert.ok(byIso.get('2027-01-17')?.title.includes('Cinematic Menu'));
  assert.ok(byIso.get('2027-01-19')?.title.includes('Location Guidance'));
  assert.ok(byIso.get('2027-01-21')?.title.includes('Cinematic Facilities'));
  assert.ok(byIso.get('2027-01-23')?.title.includes('Cafe Owner'));
  assert.equal(byIso.get('2027-01-25')?.title, 'The Artists vs The Art');

  // February 2027
  assert.ok(byIso.get('2027-02-01')?.title.includes('Videographer'));
  assert.ok(byIso.get('2027-02-03')?.title.includes('Specialty Coffee'));
  assert.ok(byIso.get('2027-02-04')?.title.includes('Valentine'));
  assert.ok(byIso.get('2027-02-05')?.title.includes('Wedding & Birthday'));
  assert.equal(byIso.get('2027-02-06')?.format, 'campaign');
  assert.equal(byIso.get('2027-02-08')?.format, 'campaign');
  assert.equal(byIso.get('2027-02-09')?.format, 'campaign');
  assert.ok(byIso.get('2027-02-09')?.strategicNote?.includes('consent'));
  assert.ok(byIso.get('2027-02-10')?.title.includes('Iftar Recipe'));
  assert.ok(byIso.get('2027-02-11')?.title.includes('Halal Valentine'));
  assert.ok(byIso.get('2027-02-13')?.title.includes('Brand Story'));
  assert.equal(byIso.get('2027-02-14')?.format, 'static');
  assert.equal(byIso.get('2027-02-15')?.format, 'static');
  assert.equal(byIso.get('2027-02-16')?.format, 'reel');
  assert.ok(byIso.get('2027-02-17')?.title.includes('Iftar Atmosphere'));
  assert.ok(byIso.get('2027-02-18')?.title.includes('Gen Z'));
  assert.equal(byIso.get('2027-02-19')?.format, 'static');
  assert.ok(byIso.get('2027-02-20')?.strategicNote?.includes('March 8'));
  assert.ok(byIso.get('2027-02-22')?.title.includes('Cake'));
  assert.ok(byIso.get('2027-02-24')?.title.includes('Sugar'));
  assert.equal(byIso.get('2027-02-26')?.format, 'static');
  assert.ok(byIso.get('2027-02-28')?.title.includes('10 Days Until Eid'));

  // March 2027
  assert.ok(byIso.get('2027-03-01')?.title.includes('Subtle Location'));
  assert.ok(byIso.get('2027-03-03')?.title.includes('Make It at Home'));
  assert.equal(byIso.get('2027-03-05')?.format, 'campaign');
  assert.equal(byIso.get('2027-03-07')?.format, 'reel');
  assert.ok(byIso.get('2027-03-08')?.title.includes("Women's Day"));
  assert.equal(byIso.get('2027-03-09')?.format, 'static');
  assert.ok(byIso.get('2027-03-10')?.title.includes('Eid Mubarak'));
  assert.ok(byIso.get('2027-03-11')?.title.includes('Eid Ambience'));
  assert.ok(byIso.get('2027-03-13')?.title.includes('Trendy Cinematic'));
  assert.equal(byIso.get('2027-03-14')?.format, 'static');
  assert.ok(byIso.get('2027-03-15')?.title.includes('Pattern Interrupt'));
  assert.ok(byIso.get('2027-03-17')?.title.includes('Battery'));
  assert.equal(byIso.get('2027-03-19')?.format, 'campaign');
  assert.ok(byIso.get('2027-03-20')?.title.includes('Aesthetic Menu'));
  assert.ok(byIso.get('2027-03-22')?.title.includes('5 Reasons'));
  assert.ok(byIso.get('2027-03-23')?.title.includes('Pakistan Day'));
  assert.ok(byIso.get('2027-03-24')?.title.includes('Gen Z'));
  assert.equal(byIso.get('2027-03-26')?.format, 'campaign');
  assert.ok(byIso.get('2027-03-28')?.title.includes('History'));
});

test('Monday-first monthly matrices align exact leading and trailing days for all 4 months', () => {
  const decMatrix = buildMonthCalendarMatrix(CAMPAIGN_CALENDAR_DAYS, '2026-12');
  assert.equal(decMatrix.length, 2); // Dec 25 (Fri) -> Dec 31 (Thu)
  assert.equal(decMatrix[0][4].day?.isoDate, '2026-12-25');
  assert.equal(decMatrix[1][3].day?.isoDate, '2026-12-31');

  const janMatrix = buildMonthCalendarMatrix(CAMPAIGN_CALENDAR_DAYS, '2027-01');
  assert.equal(janMatrix.length, 5); // Jan 1 (Fri) -> Jan 31 (Sun)
  assert.equal(janMatrix[0][4].day?.isoDate, '2027-01-01');
  assert.equal(janMatrix[4][6].day?.isoDate, '2027-01-31');

  const febMatrix = buildMonthCalendarMatrix(CAMPAIGN_CALENDAR_DAYS, '2027-02');
  assert.equal(febMatrix.length, 4); // Feb 1 (Mon) -> Feb 28 (Sun)
  assert.equal(febMatrix[0][0].day?.isoDate, '2027-02-01');
  assert.equal(febMatrix[3][6].day?.isoDate, '2027-02-28');

  const marMatrix = buildMonthCalendarMatrix(CAMPAIGN_CALENDAR_DAYS, '2027-03');
  assert.equal(marMatrix.length, 5); // Mar 1 (Mon) -> Mar 31 (Wed)
  assert.equal(marMatrix[0][0].day?.isoDate, '2027-03-01');
  assert.equal(marMatrix[4][2].day?.isoDate, '2027-03-31');
});

test('adjacent day stepping crosses month boundaries seamlessly and filters work', () => {
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2026-12-25', -1), null);
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2026-12-31', 1)?.isoDate, '2027-01-01');
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2027-01-31', 1)?.isoDate, '2027-02-01');
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2027-02-28', 1)?.isoDate, '2027-03-01');
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2027-03-31', 1), null);

  const campaignsInJauhar = CAMPAIGN_CALENDAR_DAYS.filter((d) =>
    matchesCalendarFilters(d, 'campaign', 'jauhar')
  );
  assert.ok(campaignsInJauhar.length >= 4);
  assert.ok(campaignsInJauhar.every((d) => d.format === 'campaign'));
});

test('all user-facing 4-month calendar and strategy copy obeys strict zero-hyphen and zero-dash rule', () => {
  const violations: Array<{ scope: string; field: string; value: string }> = [];

  const check = (scope: string, field: string, value: string | undefined) => {
    if (value && HYPHEN_OR_DASH_RE.test(value)) {
      violations.push({ scope, field, value });
    }
  };

  for (const entry of CAMPAIGN_CALENDAR_DAYS) {
    const s = entry.isoDate;
    check(s, 'monthShort', entry.monthShort);
    check(s, 'shortDateLabel', entry.shortDateLabel);
    check(s, 'displayDate', entry.displayDate);
    check(s, 'weekdayName', entry.weekdayName);
    check(s, 'shortWeekday', entry.shortWeekday);
    check(s, 'formatCode', entry.formatCode);
    check(s, 'formatLabel', entry.formatLabel);
    check(s, 'pillar', entry.pillar);
    check(s, 'categoryTag', entry.categoryTag);
    check(s, 'branchFocus', entry.branchFocus);
    check(s, 'audienceSegment', entry.audienceSegment);
    check(s, 'title', entry.title);
    check(s, 'hook', entry.hook);
    check(s, 'reelDescription', entry.reelDescription);
    entry.shotList.forEach((shot, i) => check(s, `shotList[${i}]`, shot));
    entry.marketingBenefits.forEach((b, i) => check(s, `marketingBenefits[${i}]`, b));
    check(s, 'captionAngle', entry.captionAngle);
    check(s, 'locationIntegration', entry.locationIntegration);
    check(s, 'audioCue', entry.audioCue);
    check(s, 'postTime', entry.postTime);
    check(s, 'strategicNote', entry.strategicNote);
    check(s, 'paidRecommendation', entry.paidRecommendation);

    if (entry.productionScript) {
      check(s, 'productionScript.heading', entry.productionScript.heading);
      entry.productionScript.beats.forEach((b, i) => {
        check(s, `productionScript.beats[${i}].time`, b.time);
        check(s, `productionScript.beats[${i}].visualAndShoot`, b.visualAndShoot);
        check(s, `productionScript.beats[${i}].audioAndVo`, b.audioAndVo);
        check(s, `productionScript.beats[${i}].onScreenText`, b.onScreenText);
      });
      check(s, 'productionScript.textOptionsHeading', entry.productionScript.textOptionsHeading);
      entry.productionScript.textOptions.forEach((opt, i) => {
        check(s, `productionScript.textOptions[${i}].label`, opt.label);
        check(s, `productionScript.textOptions[${i}].opening`, opt.opening);
        check(s, `productionScript.textOptions[${i}].closing`, opt.closing);
      });
      check(s, 'productionScript.voAlternativesHeading', entry.productionScript.voAlternativesHeading);
      entry.productionScript.voAlternatives.forEach((line, i) =>
        check(s, `productionScript.voAlternatives[${i}]`, line)
      );
      check(s, 'productionScript.proTipsHeading', entry.productionScript.proTipsHeading);
      entry.productionScript.proTips.forEach((tip, i) => {
        check(s, `productionScript.proTips[${i}].title`, tip.title);
        check(s, `productionScript.proTips[${i}].detail`, tip.detail);
      });
    }
  }

  check('strategy', 'BRAND_POSITIONING_LINE', BRAND_POSITIONING_LINE);
  CALENDAR_MONTHS.forEach((m, i) => {
    check('months', `[${i}].shortLabel`, m.shortLabel);
    check('months', `[${i}].fullLabel`, m.fullLabel);
    check('months', `[${i}].dateSpanLabel`, m.dateSpanLabel);
    check('months', `[${i}].themeNote`, m.themeNote);
  });
  CORE_CONTENT_OBJECTIVES.forEach((o, i) => {
    check('objectives', `[${i}].title`, o.title);
    check('objectives', `[${i}].detail`, o.detail);
  });
  FIVE_STRATEGIC_PILLARS.forEach((p, i) => {
    check('pillars', `[${i}].pillar`, p.pillar);
    check('pillars', `[${i}].primaryGoal`, p.primaryGoal);
    check('pillars', `[${i}].examples`, p.examples);
  });
  check('micro', 'title', MICRO_INFLUENCER_STRATEGY.title);
  check('micro', 'summary', MICRO_INFLUENCER_STRATEGY.summary);
  MICRO_INFLUENCER_STRATEGY.bullets.forEach((b, i) => check('micro', `bullets[${i}]`, b));
  LOCATION_INTEGRATION_MATRIX.forEach((r, i) => {
    check('location', `[${i}].contentType`, r.contentType);
    check('location', `[${i}].locationApproach`, r.locationApproach);
  });
  SEASONAL_ALIGNMENT_NOTES.forEach((n, i) => {
    check('seasonal', `[${i}].dateItem`, n.dateItem);
    check('seasonal', `[${i}].recommendation`, n.recommendation);
  });
  CAMPAIGN_KPI_TABLE.forEach((k, i) => {
    check('kpi', `[${i}].objective`, k.objective);
    check('kpi', `[${i}].kpis`, k.kpis);
  });

  assert.deepEqual(
    violations,
    [],
    `Forbidden hyphens/dashes in calendar/strategy: ${JSON.stringify(violations)}`
  );
});
