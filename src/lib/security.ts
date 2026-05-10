const RATE_LIMIT_STORAGE = "security-rate-limits";
const RATE_LIMIT_WINDOW = 60000;
const MAX_REQUESTS = {
  login: { count: 5, window: 60000 },
  register: { count: 3, window: 300000 },
  post: { count: 10, window: 60000 },
  comment: { count: 20, window: 60000 },
  api: { count: 100, window: 60000 },
};

const DANGEROUS_PATTERNS = {
  script: /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  javascript: /javascript\s*:/gi,
  onerror: /onerror\s*=/gi,
  onload: /onload\s*=/gi,
  onClick: /onclick\s*=/gi,
  expression: /expression\s*\(/gi,
  url: /url\s*\(/gi,
  data: /data\s*:/gi,
  vbscript: /vbscript\s*:/gi,
};

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
  "/": "&#x2F;",
};

export function sanitizeInput(input: string): string {
  if (!input) return "";

  let sanitized = input.slice(0, 10000);

  sanitized = sanitized.replace(/[\x00-\x1F\x7F]/g, "");

  for (const [pattern, replacement] of Object.entries(HTML_ESCAPE_MAP)) {
    sanitized = sanitized.split(pattern).join(replacement);
  }

  return sanitized;
}

export function escapeHtml(unsafe: string): string {
  if (!unsafe) return "";
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function stripHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&[^;]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function detectXSS(input: string): boolean {
  if (!input) return false;

  for (const pattern of Object.values(DANGEROUS_PATTERNS)) {
    if (pattern.test(input)) {
      return true;
    }
  }

  const encodedPatterns = [
    /%3Cscript/i,
    /%3C%2Fscript%3E/i,
    /%3Cimg[^%]*onerror/i,
    /%3E%3Cscript/i,
  ];

  for (const pattern of encodedPatterns) {
    if (pattern.test(input)) {
      return true;
    }
  }

  return false;
}

export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === "string") {
      sanitized[key] = sanitizeInput(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map((item) =>
        typeof item === "string" ? sanitizeInput(item) : item
      );
    } else if (typeof value === "object" && value !== null) {
      sanitized[key] = sanitizeObject(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized as T;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

export function checkRateLimit(action: keyof typeof MAX_REQUESTS, identifier?: string): {
  allowed: boolean;
  remaining: number;
  resetIn: number;
} {
  const key = `${RATE_LIMIT_STORAGE}-${action}-${identifier || "global"}`;

  try {
    const stored = localStorage.getItem(key);

    if (!stored) {
      const entry: RateLimitEntry = {
        count: 1,
        resetTime: Date.now() + MAX_REQUESTS[action].window,
      };
      localStorage.setItem(key, JSON.stringify(entry));

      return {
        allowed: true,
        remaining: MAX_REQUESTS[action].count - 1,
        resetIn: MAX_REQUESTS[action].window,
      };
    }

    const entry: RateLimitEntry = JSON.parse(stored);

    if (Date.now() > entry.resetTime) {
      const newEntry: RateLimitEntry = {
        count: 1,
        resetTime: Date.now() + MAX_REQUESTS[action].window,
      };
      localStorage.setItem(key, JSON.stringify(newEntry));

      return {
        allowed: true,
        remaining: MAX_REQUESTS[action].count - 1,
        resetIn: MAX_REQUESTS[action].window,
      };
    }

    if (entry.count >= MAX_REQUESTS[action].count) {
      return {
        allowed: false,
        remaining: 0,
        resetIn: entry.resetTime - Date.now(),
      };
    }

    entry.count += 1;
    localStorage.setItem(key, JSON.stringify(entry));

    return {
      allowed: true,
      remaining: MAX_REQUESTS[action].count - entry.count,
      resetIn: entry.resetTime - Date.now(),
    };
  } catch {
    return {
      allowed: true,
      remaining: MAX_REQUESTS[action].count,
      resetIn: MAX_REQUESTS[action].window,
    };
  }
}

export function validateInput(input: string, type: "username" | "password" | "email" | "post" | "comment"): {
  valid: boolean;
  error?: string;
} {
  const trimmed = input?.trim() || "";

  if (!trimmed) {
    return { valid: false, error: "输入不能为空" };
  }

  switch (type) {
    case "username":
      if (trimmed.length < 3) {
        return { valid: false, error: "用户名至少3个字符" };
      }
      if (trimmed.length > 20) {
        return { valid: false, error: "用户名最多20个字符" };
      }
      if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(trimmed)) {
        return { valid: false, error: "用户名只能包含字母、数字、下划线和中文" };
      }
      break;

    case "password":
      if (trimmed.length < 6) {
        return { valid: false, error: "密码至少6个字符" };
      }
      if (trimmed.length > 50) {
        return { valid: false, error: "密码最多50个字符" };
      }
      break;

    case "email":
      if (trimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return { valid: false, error: "邮箱格式不正确" };
      }
      break;

    case "post":
      if (trimmed.length < 5) {
        return { valid: false, error: "内容至少5个字符" };
      }
      if (trimmed.length > 5000) {
        return { valid: false, error: "内容最多5000个字符" };
      }
      break;

    case "comment":
      if (trimmed.length < 1) {
        return { valid: false, error: "评论不能为空" };
      }
      if (trimmed.length > 1000) {
        return { valid: false, error: "评论最多1000个字符" };
      }
      break;
  }

  return { valid: true };
}

export function generateCSRFToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const CSRF_TOKEN_KEY = "security-csrf-token";

export function getCSRFToken(): string {
  let token = sessionStorage.getItem(CSRF_TOKEN_KEY);

  if (!token) {
    token = generateCSRFToken();
    sessionStorage.setItem(CSRF_TOKEN_KEY, token);
  }

  return token;
}

export function validateCSRFToken(token: string): boolean {
  const storedToken = sessionStorage.getItem(CSRF_TOKEN_KEY);

  if (!storedToken || !token) {
    return false;
  }

  return storedToken === token;
}

export function cleanExpiredRateLimits(): void {
  try {
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);

      if (key?.startsWith(RATE_LIMIT_STORAGE)) {
        const data = localStorage.getItem(key);

        if (data) {
          try {
            const entry: RateLimitEntry = JSON.parse(data);

            if (Date.now() > entry.resetTime) {
              keysToRemove.push(key);
            }
          } catch {
            keysToRemove.push(key);
          }
        }
      }
    }

    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch {
  }
}

if (typeof window !== "undefined") {
  setInterval(cleanExpiredRateLimits, 60000);
}

export function getSecurityHeaders(): Record<string, string> {
  return {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "X-XSS-Protection": "1; mode=block",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  };
}

export function hashPassword(password: string): string {
  let hash = 0;

  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }

  const salted = `russian_news_${hash}_salt_${password.length}`;

  let finalHash = 0;

  for (let i = 0; i < salted.length; i++) {
    const char = salted.charCodeAt(i);
    finalHash = (finalHash << 5) - finalHash + char;
    finalHash = finalHash & finalHash;
  }

  return Math.abs(finalHash).toString(16).padStart(8, "0");
}

export function secureCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let result = 0;

  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}
