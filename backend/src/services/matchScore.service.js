
const CATEGORY_WEIGHTS = {
  requiredSkills: 0.40,
  experience: 0.25,
  projects: 0.20,
  education: 0.10,
  preferredSkills: 0.05,
};

const STATUS_CREDIT = {
  matched: 1,
  partial: 0.5,
  missing: 0,
  "not evidenced": null,
};

function calculateCategoryScore(requirements = []) {
  const assessable = requirements.filter(
    (item) => STATUS_CREDIT[item.status] !== null &&
      STATUS_CREDIT[item.status] !== undefined
  );

  if (assessable.length === 0) {
    return null;
  }

  const totalCredit = assessable.reduce(
    (sum, item) => sum + STATUS_CREDIT[item.status],
    0
  );

  return Math.round((totalCredit / assessable.length) * 100);
}

function calculateMatchScore(categories) {
  let weightedTotal = 0;
  let availableWeight = 0;

  for (const [category, weight] of Object.entries(CATEGORY_WEIGHTS)) {
    const requirements = categories[category] || [];
    const score = calculateCategoryScore(requirements);

    if (score === null) continue;

    weightedTotal += score * weight;
    availableWeight += weight;
  }

  if (availableWeight === 0) {
    return {
      matchScore: null,
      coverage: 0,
      breakdown: {},
    };
  }

  return {
    matchScore: Math.round(weightedTotal / availableWeight),
    coverage: Math.round(availableWeight * 100),
    breakdown: Object.fromEntries(
      Object.entries(CATEGORY_WEIGHTS).map(([category, weight]) => {
        const score = calculateCategoryScore(categories[category] || []);

        return [
          category,
          {
            weight: weight * 100,
            score,
            contribution:
              score === null
                ? null
                : Math.round(score * weight),
          },
        ];
      })
    ),
  };
}

module.exports = {
  calculateMatchScore,
};
