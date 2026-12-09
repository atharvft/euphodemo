import {
  JudgeScore,
  JudgeScoreItem,
  JudgingCriterion,
  ScoreUpdate,
  ScoringProfile,
} from '../types';

export interface EntryScoreBreakdown {
  entryId: string;
  score: number;
  formattedScore: string;
  periodScores: Record<string, number>;
  setWins?: number;
  setsDetail?: { setLabel: string; a: number; b: number }[];
  kills?: number;
  placements?: number[];
  judgeCount?: number;
  criteriaAverages?: Record<string, number>;
  rawTime?: number;
}

export interface RankedEntry {
  entryId: string;
  placement: number;
  score: number;
  formattedScore: string;
  tieInfo?: {
    tiedWith: string[];
    resolvedBy?: string;
    unresolved: boolean;
  };
}

export interface CalculationOutput {
  perEntry: EntryScoreBreakdown[];
  ranking: RankedEntry[];
  winnerEntryId?: string;
  warnings: string[];
}

export interface CalculateInputs {
  entryIds: string[];
  scoreUpdates: ScoreUpdate[];
  criteria?: JudgingCriterion[];
  judgeScores?: JudgeScore[];
  judgeItems?: JudgeScoreItem[];
  manualPlacements?: Record<string, number>;
  tieBreakOverrides?: Record<string, number>; // entryId -> manual rank override
}

/**
 * Pure calculation engine covering all 7 scoring modes (§11.2):
 * 1. Match points (periods sum)
 * 2. Sets / best-of
 * 3. Timed / measured (lowest or highest wins, full precision compare)
 * 4. Judge rubric (weighted_average / trimmed_mean / sum)
 * 5. Placement
 * 6. Gaming rounds (placementPoints + kills * perKill)
 * 7. Manual final
 */
export function calculateScores(
  profile: ScoringProfile,
  inputs: CalculateInputs
): CalculationOutput {
  const activeUpdates = inputs.scoreUpdates
    .filter((u) => u.updateStatus !== 'voided')
    .sort((a, b) => a.sequenceNumber - b.sequenceNumber);

  const warnings: string[] = [];
  const perEntryMap = new Map<string, EntryScoreBreakdown>();

  for (const entryId of inputs.entryIds) {
    perEntryMap.set(entryId, {
      entryId,
      score: 0,
      formattedScore: '0',
      periodScores: {},
    });
  }

  // MODE 1: Match Points (sum over periods)
  if (profile.scoreType === 'points' && profile.calculationMethod === 'sum') {
    for (const u of activeUpdates) {
      const item = perEntryMap.get(u.eventEntryId);
      if (!item) continue;
      const val = typeof u.numericValue === 'number' ? u.numericValue : 0;
      const period = u.periodLabel || 'TOTAL';
      item.periodScores[period] = (item.periodScores[period] || 0) + val;
      item.score += val;
    }
    for (const item of perEntryMap.values()) {
      item.formattedScore = item.score.toFixed(profile.precision);
    }
  }

  // MODE 2: Sets / Best-of
  else if (profile.scoreType === 'sets' && profile.calculationMethod === 'best_of') {
    const setsToWin = profile.calculationConfig.setsToWin || 2;
    const bestOf = profile.calculationConfig.bestOf || setsToWin * 2 - 1;
    // Collect points per periodLabel (e.g. S1, S2, S3) per entry
    const setLabels = new Set<string>();
    for (const u of activeUpdates) {
      const item = perEntryMap.get(u.eventEntryId);
      if (!item) continue;
      const setKey = u.periodLabel || 'S1';
      setLabels.add(setKey);
      const val = typeof u.numericValue === 'number' ? u.numericValue : 0;
      // If payload specifies absolute set score, allow override, else sum increments
      if (u.scorePayload && typeof u.scorePayload.setAbsolute === 'number') {
        item.periodScores[setKey] = u.scorePayload.setAbsolute;
      } else {
        item.periodScores[setKey] = (item.periodScores[setKey] || 0) + val;
      }
    }

    const entries = Array.from(perEntryMap.values());
    for (const e of entries) {
      e.setWins = 0;
    }

    const orderedSets = Array.from(setLabels).sort();
    if (entries.length === 2) {
      const [entryA, entryB] = entries;
      let matchDecidedAtSet = -1;
      orderedSets.forEach((setKey, idx) => {
        const scoreA = entryA.periodScores[setKey] ?? 0;
        const scoreB = entryB.periodScores[setKey] ?? 0;
        if (scoreA === 0 && scoreB === 0) return;

        if (matchDecidedAtSet !== -1) {
          warnings.push(
            `Impossible set state: Set ${setKey} played after match was already won (${setsToWin} sets reached).`
          );
        }

        if (scoreA > scoreB) {
          entryA.setWins = (entryA.setWins || 0) + 1;
        } else if (scoreB > scoreA) {
          entryB.setWins = (entryB.setWins || 0) + 1;
        }

        if ((entryA.setWins || 0) >= setsToWin || (entryB.setWins || 0) >= setsToWin) {
          if (matchDecidedAtSet === -1) matchDecidedAtSet = idx;
        }
      });

      if (orderedSets.length > bestOf) {
        warnings.push(`Too many sets recorded (${orderedSets.length} > best of ${bestOf}).`);
      }

      entryA.score = entryA.setWins || 0;
      entryB.score = entryB.setWins || 0;
      entryA.formattedScore = `${entryA.score}`;
      entryB.formattedScore = `${entryB.score}`;
    } else {
      for (const e of entries) {
        e.score = Object.values(e.periodScores).reduce((a, b) => a + b, 0);
        e.formattedScore = `${e.score}`;
      }
    }
  }

  // MODE 3: Timed / Measured (lowest_wins or highest_wins)
  else if (
    (profile.scoreType === 'time' || profile.scoreType === 'distance') &&
    (profile.calculationMethod === 'lowest_wins' || profile.calculationMethod === 'highest_wins')
  ) {
    const unit = profile.calculationConfig.unit || 's';
    for (const u of activeUpdates) {
      const item = perEntryMap.get(u.eventEntryId);
      if (!item || typeof u.numericValue !== 'number') continue;
      // Keep best attempt or latest confirmed value
      if (item.rawTime === undefined) {
        item.rawTime = u.numericValue;
      } else if (profile.calculationMethod === 'lowest_wins') {
        item.rawTime = Math.min(item.rawTime, u.numericValue);
      } else {
        item.rawTime = Math.max(item.rawTime, u.numericValue);
      }
      item.periodScores[u.periodLabel || 'RUN 1'] = u.numericValue;
    }

    for (const item of perEntryMap.values()) {
      if (item.rawTime !== undefined) {
        item.score = item.rawTime; // keep full precision for comparison
        item.formattedScore = `${item.rawTime.toFixed(profile.precision)}${unit}`;
      } else {
        item.score = profile.calculationMethod === 'lowest_wins' ? Number.POSITIVE_INFINITY : -1;
        item.formattedScore = 'DNS';
      }
    }
  }

  // MODE 4: Judge Rubric
  else if (profile.scoreType === 'rubric') {
    const criteria = (inputs.criteria || []).filter((c) => c.isActive);
    const totalWeight = criteria.reduce((acc, c) => acc + c.weight, 0) || 100;
    const requiredJudges = profile.calculationConfig.requiredJudges || 3;
    const judgeScores = (inputs.judgeScores || []).filter((js) => js.submissionStatus !== 'voided');
    const judgeItems = inputs.judgeItems || [];

    for (const item of perEntryMap.values()) {
      const sheetsForEntry = judgeScores.filter(
        (js) =>
          js.eventEntryId === item.entryId &&
          (js.submissionStatus === 'submitted' || js.submissionStatus === 'locked')
      );
      const draftSheets = judgeScores.filter(
        (js) => js.eventEntryId === item.entryId && js.submissionStatus === 'draft'
      );

      item.judgeCount = sheetsForEntry.length;
      if (sheetsForEntry.length < requiredJudges) {
        warnings.push(
          `Entry ${item.entryId} has ${sheetsForEntry.length}/${requiredJudges} locked judge submissions (${draftSheets.length} still in draft).`
        );
      }

      const perJudgeTotals: number[] = [];
      const criterionSums: Record<string, number> = {};

      for (const sheet of sheetsForEntry) {
        let judgeWeighted = 0;
        for (const crit of criteria) {
          const scoreRow = judgeItems.find(
            (ji) => ji.judgeScoreId === sheet.id && ji.criterionId === crit.id
          );
          const raw = scoreRow ? Math.max(0, Math.min(crit.maxScore, scoreRow.score)) : 0;
          criterionSums[crit.name] = (criterionSums[crit.name] || 0) + raw;
          judgeWeighted += (raw / crit.maxScore) * crit.weight;
        }
        const normalized100 = (judgeWeighted / totalWeight) * 100;
        perJudgeTotals.push(normalized100);
      }

      item.criteriaAverages = {};
      if (sheetsForEntry.length > 0) {
        for (const crit of criteria) {
          item.criteriaAverages[crit.name] = Number(
            ((criterionSums[crit.name] || 0) / sheetsForEntry.length).toFixed(2)
          );
        }
      }

      if (perJudgeTotals.length === 0) {
        item.score = 0;
      } else if (
        profile.calculationConfig.aggregation === 'trimmed_mean' &&
        perJudgeTotals.length >= 5
      ) {
        const sorted = [...perJudgeTotals].sort((a, b) => a - b);
        const trimmed = sorted.slice(1, sorted.length - 1);
        item.score = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
      } else if (profile.calculationConfig.aggregation === 'sum') {
        item.score = perJudgeTotals.reduce((a, b) => a + b, 0);
      } else {
        item.score = perJudgeTotals.reduce((a, b) => a + b, 0) / perJudgeTotals.length;
      }

      item.score = Number(item.score.toFixed(profile.precision));
      item.formattedScore = `${item.score.toFixed(profile.precision)} / 100`;
    }
  }

  // MODE 5: Gaming Rounds (placementPoints + kills * perKill)
  else if (profile.scoreType === 'custom' && profile.calculationConfig.gaming) {
    const table = profile.calculationConfig.gaming.placementPoints || [
      12, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 0,
    ];
    const perKill = profile.calculationConfig.gaming.perKill ?? 1;

    for (const item of perEntryMap.values()) {
      item.kills = 0;
      item.placements = [];
    }

    for (const u of activeUpdates) {
      const item = perEntryMap.get(u.eventEntryId);
      if (!item) continue;
      const placement = Number(u.scorePayload?.placement ?? 0);
      const kills = Number(u.scorePayload?.kills ?? 0);
      const placePts = placement >= 1 && placement <= table.length ? table[placement - 1] : 0;
      const roundPts = placePts + kills * perKill;
      const roundKey = u.periodLabel || `R${(item.placements?.length || 0) + 1}`;
      item.periodScores[roundKey] = roundPts;
      item.kills = (item.kills || 0) + kills;
      if (placement > 0) item.placements?.push(placement);
      item.score += roundPts;
    }

    for (const item of perEntryMap.values()) {
      item.formattedScore = `${item.score} PTS (${item.kills || 0}K)`;
    }
  }

  // MODE 6 & 7: Placement / Manual Final
  else {
    for (const u of activeUpdates) {
      const item = perEntryMap.get(u.eventEntryId);
      if (!item) continue;
      const placement = Number(u.scorePayload?.placement ?? u.numericValue ?? 0);
      if (placement > 0) {
        item.score = placement;
        item.formattedScore = `#${placement}`;
      }
    }
    if (inputs.manualPlacements) {
      for (const [entryId, place] of Object.entries(inputs.manualPlacements)) {
        const item = perEntryMap.get(entryId);
        if (item && place > 0) {
          item.score = place;
          item.formattedScore = `#${place}`;
        }
      }
    }
  }

  // RANKING & TIE-BREAK (§11.3)
  const perEntry = Array.from(perEntryMap.values());
  const lowerWins =
    profile.calculationMethod === 'lowest_wins' ||
    profile.calculationMethod === 'placement' ||
    profile.calculationMethod === 'manual_final';

  const compareEntries = (
    a: EntryScoreBreakdown,
    b: EntryScoreBreakdown
  ): { cmp: number; resolvedBy?: string } => {
    if (a.score !== b.score) {
      if (lowerWins) {
        if (a.score <= 0 && b.score > 0) return { cmp: 1 };
        if (b.score <= 0 && a.score > 0) return { cmp: -1 };
        return { cmp: a.score - b.score };
      }
      return { cmp: b.score - a.score };
    }

    // Apply tie-break chain
    for (const rule of profile.tieBreakRules || []) {
      if (rule.kind === 'higher_metric' && rule.metricKey) {
        const valA =
          rule.metricKey === 'kills'
            ? a.kills || 0
            : (a.criteriaAverages?.[rule.metricKey] ?? a.periodScores[rule.metricKey] ?? 0);
        const valB =
          rule.metricKey === 'kills'
            ? b.kills || 0
            : (b.criteriaAverages?.[rule.metricKey] ?? b.periodScores[rule.metricKey] ?? 0);
        if (valA !== valB) {
          return { cmp: valB - valA, resolvedBy: `higher_metric:${rule.metricKey}` };
        }
      }
      if (rule.kind === 'lower_metric' && rule.metricKey === 'lastRoundPlacement') {
        const lastA = a.placements?.[a.placements.length - 1] ?? 999;
        const lastB = b.placements?.[b.placements.length - 1] ?? 999;
        if (lastA !== lastB) {
          return { cmp: lastA - lastB, resolvedBy: 'lower_metric:lastRoundPlacement' };
        }
      }
      if (rule.kind === 'manual' && inputs.tieBreakOverrides) {
        const oA = inputs.tieBreakOverrides[a.entryId];
        const oB = inputs.tieBreakOverrides[b.entryId];
        if (typeof oA === 'number' && typeof oB === 'number' && oA !== oB) {
          return { cmp: oA - oB, resolvedBy: 'manual_override' };
        }
      }
    }

    return { cmp: 0 };
  };

  const sorted = [...perEntry].sort((a, b) => compareEntries(a, b).cmp);

  // Build placements with standard competition ranking (1, 2, 2, 4)
  const ranking: RankedEntry[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const current = sorted[i];
    let placement = i + 1;
    const tiedWith: string[] = [];
    let resolvedBy: string | undefined;

    for (let j = 0; j < sorted.length; j++) {
      if (i === j) continue;
      const other = sorted[j];
      if (current.score === other.score && current.score > 0 && Number.isFinite(current.score)) {
        const res = compareEntries(current, other);
        if (res.cmp === 0) {
          tiedWith.push(other.entryId);
        } else if (res.resolvedBy) {
          resolvedBy = res.resolvedBy;
        }
      }
    }

    if (i > 0 && compareEntries(sorted[i - 1], current).cmp === 0) {
      placement = ranking[i - 1].placement;
    }

    const unresolved =
      tiedWith.length > 0 &&
      (profile.calculationConfig.allowDraw === false ||
        profile.calculationMethod === 'lowest_wins' ||
        profile.scoreType === 'rubric');

    if (unresolved && placement === 1) {
      warnings.push(
        `Unresolved tie at Rank #1 involving ${current.entryId} and ${tiedWith.join(', ')}. Use "Resolve Tie" before approval.`
      );
    }

    ranking.push({
      entryId: current.entryId,
      placement,
      score: current.score,
      formattedScore: current.formattedScore,
      tieInfo:
        tiedWith.length > 0 || resolvedBy
          ? {
              tiedWith,
              resolvedBy,
              unresolved,
            }
          : undefined,
    });
  }

  const top = ranking[0];
  const winnerEntryId =
    top && !top.tieInfo?.unresolved && top.score > 0 && Number.isFinite(top.score)
      ? top.entryId
      : undefined;

  return {
    perEntry,
    ranking,
    winnerEntryId,
    warnings: Array.from(new Set(warnings)),
  };
}

