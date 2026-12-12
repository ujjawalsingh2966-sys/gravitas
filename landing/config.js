// GRAVITAS Landing Page Configuration
// Update these values before deploying to production on Amazon AWS.
window.GRAVITAS_LANDING_CONFIG = {
  brandName: "GRAVITAS",
  // Local preview points to ../web/index.html.
  // For AWS production, set this to e.g. "https://app.yourdomain.com" or "/app/".
  appUrl: "../web/index.html",
  // Optional AWS API Gateway endpoint for capturing Pro waitlist / early-access leads.
  // Leave empty to save signups locally in demo mode.
  waitlistEndpoint: "",
  contactEmail: "hello@gravitasfit.app",
  pricing: {
    INR: {
      symbol: "₹",
      proMonthly: 299,
      proYearlyMonthlyEquivalent: 225,
      proYearlyTotal: 2699
    },
    USD: {
      symbol: "$",
      proMonthly: 6,
      proYearlyMonthlyEquivalent: 4.5,
      proYearlyTotal: 54
    }
  }
};
