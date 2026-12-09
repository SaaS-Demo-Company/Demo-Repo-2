import model from "./models/click-bot-scorer.json";

export const CLICK_BOT_MODEL = `${model.name}@${model.version}`;

export interface ClickSignal {
  ipAddress: string;
  userAgent: string | null;
  referrerDomain: string | null;
  clicksFromIpLastMinute: number;
}

export interface ClickScore {
  score: number;
  likelyBot: boolean;
  reasons: string[];
  model: string;
}

type Feature = keyof typeof model.weights;

const AUTOMATION_TOKENS = /bot|crawler|spider|curl|wget|python-requests|httpclient/i;
const HEADLESS_TOKENS = /headless|phantomjs|puppeteer|playwright/i;
const DATACENTER_PREFIXES = ["34.", "35.", "52.", "54.", "104.", "157.90."];

export function extractFeatures(click: ClickSignal): Record<Feature, number> {
  const userAgent = click.userAgent?.trim() ?? "";
  return {
    ua_missing: userAgent ? 0 : 1,
    ua_automation_token: AUTOMATION_TOKENS.test(userAgent) ? 1 : 0,
    ua_headless: HEADLESS_TOKENS.test(userAgent) ? 1 : 0,
    referrer_missing: click.referrerDomain ? 0 : 1,
    clicks_per_minute_over_30: click.clicksFromIpLastMinute > 30 ? 1 : 0,
    ip_datacenter_range: DATACENTER_PREFIXES.some((prefix) =>
      click.ipAddress.startsWith(prefix)
    )
      ? 1
      : 0,
  };
}

/** Scores one click with the embedded model. Nothing leaves the process. */
export function scoreClick(click: ClickSignal): ClickScore {
  const features = extractFeatures(click);
  const active = (Object.keys(features) as Feature[]).filter(
    (name) => features[name] === 1
  );
  const logit = active.reduce(
    (sum, name) => sum + model.weights[name],
    model.intercept
  );
  const score = 1 / (1 + Math.exp(-logit));
  return {
    score: Math.round(score * 1000) / 1000,
    likelyBot: score >= model.threshold,
    reasons: active,
    model: CLICK_BOT_MODEL,
  };
}

export interface ClickSummary {
  humanClicks: number;
  botClicks: number;
  /** Every click counted as a bot, with its score and reasons, for audit. */
  flagged: Array<ClickSignal & ClickScore>;
  scoringEnabled: boolean;
}

/**
 * Splits clicks into human and bot traffic for the analytics view. Bot
 * clicks are kept and listed, never dropped, so an analyst can check the
 * split. Setting CLICK_BOT_SCORING=off counts every click as human.
 */
export function summariseClicks(
  clicks: ClickSignal[],
  options: { enabled?: boolean } = {}
): ClickSummary {
  const enabled =
    options.enabled ?? process.env.CLICK_BOT_SCORING?.toLowerCase() !== "off";
  if (!enabled) {
    return {
      humanClicks: clicks.length,
      botClicks: 0,
      flagged: [],
      scoringEnabled: false,
    };
  }

  const flagged = clicks
    .map((click) => ({ ...click, ...scoreClick(click) }))
    .filter((scored) => scored.likelyBot);
  return {
    humanClicks: clicks.length - flagged.length,
    botClicks: flagged.length,
    flagged,
    scoringEnabled: true,
  };
}
