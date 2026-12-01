import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { updateSettings } from "@/lib/localDb";
import { checkLock, recordFail, recordSuccess, getClientIp } from "@/lib/auth/loginLimiter";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };
const MIN_PASSWORD_LENGTH = 8;

function timingSafeEqualString(a, b) {
  const aBuf = Buffer.from(String(a));
  const bBuf = Buffer.from(String(b));
  if (aBuf.length !== bBuf.length) {
    // Compare against itself to keep timing consistent, then return false.
    crypto.timingSafeEqual(aBuf, aBuf);
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function getConfiguredInitialPassword() {
  const value = process.env.INITIAL_PASSWORD;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const lock = checkLock(ip);
    if (lock.locked) {
      return NextResponse.json(
        {
          error: `Too many failed attempts. Try again in ${lock.retryAfter}s.`,
          retryAfter: lock.retryAfter,
        },
        { status: 429, headers: { "Retry-After": String(lock.retryAfter), ...NO_STORE_HEADERS } }
      );
    }

    const configuredInitialPassword = getConfiguredInitialPassword();
    if (!configuredInitialPassword) {
      return NextResponse.json(
        {
          error:
            "Password recovery is unavailable because INITIAL_PASSWORD is not configured. Reset password locally via 9Router CLI → Settings → Reset Password to Default.",
          code: "INITIAL_PASSWORD_NOT_CONFIGURED",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => ({}));
    const initialPassword = typeof body.initialPassword === "string" ? body.initialPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
    const confirmPassword =
      typeof body.confirmPassword === "string" ? body.confirmPassword : undefined;

    if (!initialPassword || !newPassword) {
      return NextResponse.json(
        { error: "Initial password and new password are required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "New password confirmation does not match." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        { error: `New password must be at least ${MIN_PASSWORD_LENGTH} characters.` },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!timingSafeEqualString(initialPassword, configuredInitialPassword)) {
      const { remainingBeforeLock } = recordFail(ip);
      const postLock = checkLock(ip);
      if (postLock.locked) {
        return NextResponse.json(
          {
            error: `Too many failed attempts. Try again in ${postLock.retryAfter}s.`,
            retryAfter: postLock.retryAfter,
          },
          { status: 429, headers: { "Retry-After": String(postLock.retryAfter), ...NO_STORE_HEADERS } }
        );
      }
      return NextResponse.json(
        {
          error: `Invalid initial password. ${remainingBeforeLock} attempt(s) left before lockout.`,
          remainingBeforeLock,
        },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);
    await updateSettings({ password: passwordHash });
    recordSuccess(ip);

    return NextResponse.json(
      { success: true, message: "Password updated. Please log in with your new password." },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to reset password." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
