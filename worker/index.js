// The Worker behind https://bismancatholic.app.
//
// Every request runs this first (run_worker_first in wrangler.toml). It redirects
// www.bismancatholic.app to bismancatholic.app, takes POST /contact/send (checks the form
// and Turnstile, then emails the message to the developer), and hands everything else to
// the static assets, the Jekyll build in _site/.
//
// Settings (see README › Hosting on Cloudflare):
//   CONTACT_FROM          var     sender on bismancatholic.app, onboarded in Email Service
//   CONTACT_TO            secret  where messages go; a verified destination address
//   TURNSTILE_SECRET_KEY  secret  the Turnstile widget's secret key
//   EMAIL                 binding send_email
//   CONTACT_LIMITER       binding rate limit, per visitor IP (optional)

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export const LIMITS = { name: 100, email: 200, device: 200, message: 5000, minMessage: 10 };
export const APPS = ["Two Cents", "Cana", "Cathedral Knights", "This website", "Something else"];
export const KINDS = ["A problem", "An idea", "A question", "Something else"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      url.protocol = "https:";
      url.port = "";
      url.hash = "";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === "/contact/send" || url.pathname === "/contact/send/") {
      if (request.method !== "POST") {
        return new Response("Method not allowed", { status: 405, headers: { allow: "POST" } });
      }
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};

export async function handleContact(request, env) {
  const ip = request.headers.get("cf-connecting-ip") || "";

  if (env.CONTACT_LIMITER && ip) {
    const { success } = await env.CONTACT_LIMITER.limit({ key: ip });
    if (!success) return redirect(request, "/contact/problem/");
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return redirect(request, "/contact/problem/");
  }

  // Bots fill in the hidden "website" field; pretend it worked.
  if (text(form.get("website"))) return redirect(request, "/contact/sent/");

  const fields = validate(form);
  if (!fields) return redirect(request, "/contact/problem/");

  const token = text(form.get("cf-turnstile-response"));
  if (!(await turnstileOk(token, ip, env))) return redirect(request, "/contact/problem/");

  if (!env.CONTACT_TO || !env.CONTACT_FROM || !env.EMAIL) {
    console.error("contact: CONTACT_TO, CONTACT_FROM or the EMAIL binding is missing");
    return redirect(request, "/contact/problem/");
  }

  try {
    await env.EMAIL.send(buildEmail(fields, env));
  } catch (error) {
    console.error("contact: send failed", error && error.code, error && error.message);
    return redirect(request, "/contact/problem/");
  }
  return redirect(request, "/contact/sent/");
}

// Returns the cleaned fields, or null if anything is missing or out of range.
export function validate(form) {
  const name = oneLine(form.get("name"));
  const email = oneLine(form.get("email"));
  const app = oneLine(form.get("app"));
  const kind = oneLine(form.get("kind"));
  const device = oneLine(form.get("device"));
  const message = text(form.get("message")).replace(/\r\n?/g, "\n").trim();

  if (!name || name.length > LIMITS.name) return null;
  if (!email || email.length > LIMITS.email || !/^[^\s@<>()",;]+@[^\s@<>()",;]+\.[^\s@<>()",;]+$/.test(email)) return null;
  if (!APPS.includes(app) || !KINDS.includes(kind)) return null;
  if (device.length > LIMITS.device) return null;
  if (message.length < LIMITS.minMessage || message.length > LIMITS.message) return null;
  return { name, email, app, kind, device, message };
}

export function buildEmail(f, env) {
  const kind = f.kind.replace(/^An? /, "").toLowerCase();
  const lines = [
    `From: ${f.name} <${f.email}>`,
    `About: ${f.app}`,
    `Kind: ${f.kind}`,
  ];
  if (f.device) lines.push(`Device: ${f.device}`);
  lines.push("", f.message, "", "--", "Sent from the contact form on bismancatholic.app. Reply to answer them.");
  return {
    from: { email: env.CONTACT_FROM, name: "BisMan Catholic website" },
    to: env.CONTACT_TO,
    replyTo: { email: f.email, name: f.name },
    subject: `[${f.app}] ${kind[0].toUpperCase()}${kind.slice(1)} from ${f.name}`,
    text: lines.join("\n"),
  };
}

export async function turnstileOk(token, ip, env, fetcher = fetch) {
  if (!token || token.length > 2048 || !env.TURNSTILE_SECRET_KEY) return false;
  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET_KEY);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  try {
    const res = await fetcher(SITEVERIFY, { method: "POST", body });
    const outcome = await res.json();
    if (!outcome.success) console.warn("contact: turnstile rejected", outcome["error-codes"]);
    return outcome.success === true;
  } catch (error) {
    console.error("contact: turnstile check failed", error && error.message);
    return false;
  }
}

function text(value) {
  return typeof value === "string" ? value : "";
}

function oneLine(value) {
  return text(value).replace(/[\r\n\t]+/g, " ").trim();
}

function redirect(request, path) {
  return Response.redirect(new URL(path, request.url).toString(), 303);
}
