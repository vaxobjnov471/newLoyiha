const plans = [
  {
    id: "free",
    name: "Free",
    description: "Basic marketplace access",
    priceUsd: 0,
    priceLabel: "$0",
    durationDays: 0,
    features: ["Browse listings", "Save favorites", "Basic support"],
  },
  {
    id: "dealer",
    name: "Dealer",
    description: "Tools for active sellers",
    priceUsd: 19,
    priceLabel: "$19",
    durationDays: 30,
    features: ["Priority listings", "Advanced analytics", "Dealer badge"],
  },
  {
    id: "business",
    name: "Business",
    description: "Complete marketplace toolkit",
    priceUsd: 79,
    priceLabel: "$79",
    durationDays: 30,
    features: ["Unlimited listings", "Team tools", "Priority support"],
  },
];

function getPlan(planId) {
  return plans.find((plan) => plan.id === planId) || null;
}

module.exports = { plans, getPlan };
