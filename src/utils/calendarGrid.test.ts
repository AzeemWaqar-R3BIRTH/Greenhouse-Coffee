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

const FORBIDDEN_PUNCTUATION_RE = /[-_–—]/;

const EXPECTED_SCHEDULED_DATES = [
  // December 2026 (gap: Dec 27)
  '2026-12-25', '2026-12-26', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31',
  // January 2027 (gaps: Jan 2, 4, 6, 12, 14, 16, 18, 20, 22, 24, 26..31)
  '2027-01-01', '2027-01-03', '2027-01-05', '2027-01-07', '2027-01-08', '2027-01-09',
  '2027-01-10', '2027-01-11', '2027-01-13', '2027-01-15', '2027-01-17', '2027-01-19',
  '2027-01-21', '2027-01-23', '2027-01-25',
  // February 2027 (gaps: Feb 2, 7, 12, 20, 21, 23, 25, 27)
  '2027-02-01', '2027-02-03', '2027-02-04', '2027-02-05', '2027-02-06', '2027-02-08',
  '2027-02-09', '2027-02-10', '2027-02-11', '2027-02-13', '2027-02-14', '2027-02-15',
  '2027-02-16', '2027-02-17', '2027-02-18', '2027-02-19', '2027-02-22', '2027-02-24',
  '2027-02-26', '2027-02-28',
  // March 2027 (gaps: Mar 2, 4, 6, 12, 16, 18, 21, 25, 27, 29..31)
  '2027-03-01', '2027-03-03', '2027-03-05', '2027-03-07', '2027-03-08', '2027-03-09',
  '2027-03-10', '2027-03-11', '2027-03-13', '2027-03-14', '2027-03-15', '2027-03-17',
  '2027-03-19', '2027-03-20', '2027-03-22', '2027-03-23', '2027-03-24', '2027-03-26',
  '2027-03-28',
] as const;

test('4-month calendar follows exact 60 scheduled dates with intentional gaps and aligned UTC weekdays', () => {
  assert.equal(CAMPAIGN_CALENDAR_DAYS.length, 60);
  assert.deepEqual(
    CAMPAIGN_CALENDAR_DAYS.map((d) => d.isoDate),
    [...EXPECTED_SCHEDULED_DATES]
  );

  const weekdayFormatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });

  for (const entry of CAMPAIGN_CALENDAR_DAYS) {
    const [yyyy, mm, dd] = entry.isoDate.split('-').map(Number);
    const dt = new Date(Date.UTC(yyyy, mm - 1, dd));
    assert.equal(entry.dayNumber, dd);
    assert.equal(entry.monthId, `${yyyy}-${String(mm).padStart(2, '0')}`);

    const expectedWeekday = weekdayFormatter.format(dt);
    assert.equal(
      entry.weekdayName,
      expectedWeekday,
      `Weekday mismatch on ${entry.isoDate}: expected ${expectedWeekday}, got ${entry.weekdayName}`
    );
  }

  assert.equal(getDaysForMonth(CAMPAIGN_CALENDAR_DAYS, '2026-12').length, 6);
  assert.equal(getDaysForMonth(CAMPAIGN_CALENDAR_DAYS, '2027-01').length, 15);
  assert.equal(getDaysForMonth(CAMPAIGN_CALENDAR_DAYS, '2027-02').length, 20);
  assert.equal(getDaysForMonth(CAMPAIGN_CALENDAR_DAYS, '2027-03').length, 19);
});

test('All amended Dec 2026 through Mar 2027 concepts, Saved Instagram References, and Roman Urdu lines exist on exact dates', () => {
  const counts = summarizeCalendarCounts(CAMPAIGN_CALENDAR_DAYS);
  assert.equal(counts.scheduledPosts, 60);
  assert.equal(counts.openGapDays, 37);
  assert.equal(counts.reels, 42);
  assert.equal(counts.statics, 12);
  assert.equal(counts.campaigns, 6);

  const byIso = new Map(CAMPAIGN_CALENDAR_DAYS.map((d) => [d.isoDate, d]));

  // Saved Instagram Reference slots (11 dates)
  const savedReferenceDates = [
    '2027-01-03',
    '2027-01-07',
    '2027-01-09',
    '2027-01-13',
    '2027-01-17',
    '2027-02-16',
    '2027-02-19',
    '2027-02-26',
    '2027-03-07',
    '2027-03-13',
    '2027-03-20',
  ];
  for (const iso of savedReferenceDates) {
    const entry = byIso.get(iso);
    assert.equal(entry?.isSavedReference, true, `${iso} must be marked as Saved Instagram Reference`);
    assert.equal(entry?.categoryTag, 'Saved Instagram Reference');
    assert.ok(entry?.reelDescription.includes('Follow the saved Instagram reference.'));
  }
  assert.ok(byIso.get('2027-01-13')?.reelDescription.includes("Retain the original reference's location guidance."));

  // Verify gap dates have NO invented filler entries
  for (const gapIso of [
    '2026-12-27',
    '2027-01-02',
    '2027-01-04',
    '2027-01-26',
    '2027-01-31',
    '2027-02-02',
    '2027-02-20',
    '2027-02-21',
    '2027-03-02',
    '2027-03-29',
    '2027-03-31',
  ]) {
    assert.equal(byIso.get(gapIso), undefined, `Gap date ${gapIso} must remain unscheduled`);
  }

  // December 2026
  assert.equal(byIso.get('2026-12-25')?.title, 'How Would You Like to Pay?');
  assert.equal(byIso.get('2026-12-26')?.title, 'This and My Homies');
  assert.equal(byIso.get('2026-12-28')?.title, "We're Professionals!");
  assert.ok(
    byIso.get('2026-12-28')?.reelDescription.includes('Ap itni bari branch kaise manage kar lete hain?')
  );
  assert.ok(byIso.get('2026-12-28')?.reelDescription.includes('Hum professionals hain.'));
  assert.equal(byIso.get('2026-12-29')?.title, 'Welcome the New Year with Something Special');
  assert.equal(byIso.get('2026-12-30')?.title, 'Your New Year Plans Start at Greenhouse');
  assert.equal(byIso.get('2026-12-31')?.title, 'A Year of Coffee, Connections and Memories');

  // January 2027 (including Jan 1 full 28s script)
  const jan1 = byIso.get('2027-01-01');
  assert.ok(jan1?.productionScript, 'Jan 1, 2027 must keep full 28-second production script');
  assert.equal(jan1?.productionScript?.beats.length, 10);
  assert.equal(jan1?.productionScript?.textOptions.length, 3);
  assert.equal(jan1?.productionScript?.voAlternatives.length, 3);
  assert.equal(jan1?.productionScript?.proTips.length, 4);

  assert.equal(byIso.get('2027-01-05')?.title, 'Boss, You Promised Us a New Year Gift!');
  assert.ok(byIso.get('2027-01-05')?.reelDescription.includes('Acha, dekhte hain.'));
  assert.ok(
    byIso.get('2027-01-05')?.reelDescription.includes('Agar is haftay 10K likes aa gaye, toh bike pakki!')
  );
  assert.equal(byIso.get('2027-01-08')?.keyPoints?.length, 5);
  assert.equal(byIso.get('2027-01-10')?.title, 'Celebrate Your Special Moments at Greenhouse');
  assert.equal(byIso.get('2027-01-11')?.title, 'The Body Is Getting Older, But the Soul Is Still Young');
  assert.equal(byIso.get('2027-01-15')?.title, 'AI Is Coming for Your Job!');
  assert.equal(byIso.get('2027-01-19')?.title, 'Finding Greenhouse Has Never Been Easier');
  assert.equal(byIso.get('2027-01-21')?.title, 'More Than Just Coffee. A Complete Experience.');
  assert.equal(byIso.get('2027-01-23')?.title, 'POV: Your Friend Owns a Café');
  assert.equal(byIso.get('2027-01-25')?.title, 'The Artists vs. The Art');

  // February 2027
  assert.equal(byIso.get('2027-02-01')?.title, "When You're the Owner and the Videographer");
  assert.equal(byIso.get('2027-02-03')?.title, 'What Actually Makes Coffee Specialty Coffee?');
  assert.equal(byIso.get('2027-02-04')?.title, "Something Special Is Brewing for Valentine's Day");
  assert.equal(byIso.get('2027-02-05')?.title, 'Your Celebrations Deserve a Beautiful Setting');
  assert.equal(byIso.get('2027-02-06')?.format, 'campaign');
  assert.equal(byIso.get('2027-02-08')?.format, 'campaign');
  assert.equal(byIso.get('2027-02-09')?.format, 'campaign');
  assert.ok(byIso.get('2027-02-09')?.strategicNote?.includes('consent'));
  assert.equal(byIso.get('2027-02-10')?.title, 'A Quick Iftar Recipe You Can Make at Home');
  assert.equal(byIso.get('2027-02-11')?.title, 'Three Days to Celebrate the People Who Matter');
  assert.equal(byIso.get('2027-02-13')?.title, 'The Story Behind Greenhouse Specialty Coffee');
  assert.equal(byIso.get('2027-02-14')?.title, 'Love Is Better When Shared');
  assert.equal(byIso.get('2027-02-15')?.title, "No Partner? No Problem. We've Got You!");
  assert.equal(byIso.get('2027-02-17')?.title, 'A Place to Pause, Connect and Unwind');
  assert.equal(byIso.get('2027-02-18')?.title, 'Gen Z When Life Gets a Little Too Real');
  assert.equal(byIso.get('2027-02-22')?.title, 'When a Customer Orders the Cake You Were Saving for Later');
  assert.equal(byIso.get('2027-02-24')?.title, "I Don't Even Like Sugar!");
  assert.equal(byIso.get('2027-02-28')?.title, '10 Days Until Eid!');

  // March 2027
  assert.equal(byIso.get('2027-03-01')?.title, 'Your Little Escape in the Middle of the City');
  assert.equal(
    byIso.get('2027-03-03')?.title,
    'You Can Make It at Home. But Have You Tried the Greenhouse Version?'
  );
  assert.equal(byIso.get('2027-03-05')?.format, 'campaign');
  assert.equal(byIso.get('2027-03-08')?.title, "Here's to the Women Who Make Every Moment Special");
  assert.equal(byIso.get('2027-03-09')?.title, 'Chand Raat Mubarak!');
  assert.equal(byIso.get('2027-03-10')?.title, 'Eid Mubarak From All of Us at Greenhouse');
  assert.equal(byIso.get('2027-03-11')?.title, 'Make Your Eid Gatherings a Little More Special');
  assert.equal(byIso.get('2027-03-14')?.title, "Something's Brewing at Greenhouse...");
  assert.equal(byIso.get('2027-03-15')?.title, 'From Empty to Extraordinary');
  assert.equal(byIso.get('2027-03-17')?.title, 'Your Phone Battery Could Get You a Discount!');
  assert.equal(byIso.get('2027-03-19')?.title, 'Good Coffee. Great Music. Better Company.');
  assert.equal(byIso.get('2027-03-22')?.keyPoints?.length, 5);
  assert.equal(byIso.get('2027-03-23')?.title, 'Pakistan Day · 23 March');
  assert.equal(byIso.get('2027-03-24')?.title, 'Why You Should Pull Up to Greenhouse · Gen Z Edition');
  assert.equal(byIso.get('2027-03-26')?.title, 'Long Day at University? You Deserve a Break.');
  assert.equal(byIso.get('2027-03-28')?.title, 'The Story Behind Your Favourite Coffee Flavour');
});

test('Monday-first monthly matrices align exact leading/trailing days and expose open gap cells', () => {
  const decMatrix = buildMonthCalendarMatrix(CAMPAIGN_CALENDAR_DAYS, '2026-12');
  assert.equal(decMatrix.length, 2); // Dec 25 (Fri) -> Dec 31 (Thu)
  assert.equal(decMatrix[0][4].day?.isoDate, '2026-12-25');
  assert.equal(decMatrix[0][6].isoDate, '2026-12-27');
  assert.equal(decMatrix[0][6].day, null); // Intentional gap on Dec 27
  assert.equal(decMatrix[1][3].day?.isoDate, '2026-12-31');

  const janMatrix = buildMonthCalendarMatrix(CAMPAIGN_CALENDAR_DAYS, '2027-01');
  assert.equal(janMatrix.length, 5); // Jan 1 (Fri) -> Jan 31 (Sun)
  assert.equal(janMatrix[0][4].day?.isoDate, '2027-01-01');
  assert.equal(janMatrix[0][5].isoDate, '2027-01-02');
  assert.equal(janMatrix[0][5].day, null); // Intentional gap on Jan 2
  assert.equal(janMatrix[4][6].isoDate, '2027-01-31');
  assert.equal(janMatrix[4][6].day, null); // Intentional gap on Jan 31

  const febMatrix = buildMonthCalendarMatrix(CAMPAIGN_CALENDAR_DAYS, '2027-02');
  assert.equal(febMatrix.length, 4); // Feb 1 (Mon) -> Feb 28 (Sun)
  assert.equal(febMatrix[0][0].day?.isoDate, '2027-02-01');
  assert.equal(febMatrix[2][5].isoDate, '2027-02-20');
  assert.equal(febMatrix[2][5].day, null);
  assert.equal(febMatrix[2][5].gapNote, "Women's Day moved to Mar 08");
  assert.equal(febMatrix[3][6].day?.isoDate, '2027-02-28');

  const marMatrix = buildMonthCalendarMatrix(CAMPAIGN_CALENDAR_DAYS, '2027-03');
  assert.equal(marMatrix.length, 5); // Mar 1 (Mon) -> Mar 31 (Wed)
  assert.equal(marMatrix[0][0].day?.isoDate, '2027-03-01');
  assert.equal(marMatrix[0][1].isoDate, '2027-03-02');
  assert.equal(marMatrix[0][1].day, null); // Intentional gap on Mar 2
  assert.equal(marMatrix[3][6].day?.isoDate, '2027-03-28');
  assert.equal(marMatrix[4][2].isoDate, '2027-03-31');
  assert.equal(marMatrix[4][2].day, null); // Intentional gap on Mar 31
});

test('adjacent day stepping skips over gap dates seamlessly and filters work', () => {
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2026-12-25', -1), null);
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2026-12-26', 1)?.isoDate, '2026-12-28');
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2026-12-31', 1)?.isoDate, '2027-01-01');
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2027-01-01', 1)?.isoDate, '2027-01-03');
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2027-01-25', 1)?.isoDate, '2027-02-01');
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2027-02-19', 1)?.isoDate, '2027-02-22');
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2027-02-28', 1)?.isoDate, '2027-03-01');
  assert.equal(getAdjacentCalendarDay(CAMPAIGN_CALENDAR_DAYS, '2027-03-28', 1), null);

  const campaignsInJauhar = CAMPAIGN_CALENDAR_DAYS.filter((d) =>
    matchesCalendarFilters(d, 'campaign', 'jauhar')
  );
  assert.ok(campaignsInJauhar.length >= 4);
  assert.ok(campaignsInJauhar.every((d) => d.format === 'campaign'));
});

test('all user-facing 4-month calendar and strategy copy obeys strict zero-hyphen, zero-underscore, and zero-dash rule', () => {
  const violations: Array<{ scope: string; field: string; value: string }> = [];

  const check = (scope: string, field: string, value: string | undefined) => {
    if (value && FORBIDDEN_PUNCTUATION_RE.test(value)) {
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
    check(s, 'keyPointsHeading', entry.keyPointsHeading);
    entry.keyPoints?.forEach((pt, i) => check(s, `keyPoints[${i}]`, pt));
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
    `Forbidden hyphens/underscores/dashes in calendar/strategy: ${JSON.stringify(violations)}`
  );
});
