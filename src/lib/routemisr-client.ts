import { getApiBaseUrl } from "@/lib/env"

export type RouteMisrErrorCode =
  | "UNAUTHORIZED"
  | "VALIDATION"
  | "NOT_FOUND"
  | "SERVER"
  | "NETWORK"
  | "TIMEOUT"

export class RouteMisrApiError extends Error {
  readonly status: number
  readonly code: RouteMisrErrorCode
  readonly isUnauthorized: boolean
  readonly fieldErrors?: Record<string, string>
  readonly raw?: unknown

  constructor(options: {
    message: string
    status: number
    code: RouteMisrErrorCode
    fieldErrors?: Record<string, string>
    raw?: unknown
  }) {
    super(options.message)
    this.name = "RouteMisrApiError"
    this.status = options.status
    this.code = options.code
    this.isUnauthorized = options.code === "UNAUTHORIZED"
    this.fieldErrors = options.fieldErrors
    this.raw = options.raw
  }
}

interface RawFieldError {
  param?: string
  path?: string
  msg?: string
}

export function extractApiErrorMessage(
  payload: unknown,
  fallback: string
): { message: string; fieldErrors?: Record<string, string> } {
  if (!payload || typeof payload !== "object") {
    return { message: fallback }
  }

  const record = payload as Record<string, unknown>
  const fieldErrors: Record<string, string> = {}

  if (Array.isArray(record.errors)) {
    for (const item of record.errors) {
      if (item && typeof item === "object") {
        const entry = item as RawFieldError
        const key = entry.param || entry.path
        if (key && entry.msg && !fieldErrors[key]) {
          fieldErrors[key] = entry.msg
        }
      }
    }
  } else if (record.errors && typeof record.errors === "object") {
    const entry = record.errors as RawFieldError
    const key = entry.param || entry.path
    if (key && entry.msg) {
      fieldErrors[key] = entry.msg
    } else if (entry.msg) {
      return { message: entry.msg }
    }
  }

  const fieldMsgs = Object.values(fieldErrors)
  const rawMessage =
    typeof record.message === "string" &&
    record.message.trim().toLowerCase() !== "fail" &&
    record.message.trim().toLowerCase() !== "error"
      ? record.message.trim()
      : ""

  const message = fieldMsgs[0] || rawMessage || fallback
  return {
    message,
    fieldErrors: fieldMsgs.length > 0 ? fieldErrors : undefined,
  }
}

function isUnauthorizedResponse(status: number, message: string): boolean {
  if (status === 401 || status === 403) return true
  const lower = message.toLowerCase()
  return (
    lower.includes("invalid token") ||
    lower.includes("expired") ||
    lower.includes("not logged in") ||
    lower.includes("please login")
  )
}

function mapStatusToCode(status: number, isUnauthorized: boolean): RouteMisrErrorCode {
  if (isUnauthorized) return "UNAUTHORIZED"
  if (status === 404) return "NOT_FOUND"
  if (status >= 400 && status < 500) return "VALIDATION"
  return "SERVER"
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export interface RouteMisrRequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE"
  token?: string
  body?: unknown
  timeoutMs?: number
  revalidate?: number
  retries?: number
}

export async function routemisrRequest<T>(
  path: string,
  options: RouteMisrRequestOptions = {}
): Promise<T> {
  const method = options.method ?? "GET"
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const url = `${getApiBaseUrl()}${normalizedPath}`
  const timeoutMs = options.timeoutMs ?? 15000

  // Retry ONLY idempotent GET requests (max 1 retry by default) on transient network/5xx errors
  const maxRetries = method === "GET" ? (options.retries ?? 1) : 0

  const headers: Record<string, string> = {
    Accept: "application/json",
  }

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json"
  }

  if (options.token) {
    headers.token = options.token
  }

  const fetchInit: RequestInit & { next?: { revalidate?: number } } = {
    method,
    headers,
    signal: AbortSignal.timeout(timeoutMs),
  }

  if (options.body !== undefined) {
    fetchInit.body = JSON.stringify(options.body)
  }

  if (options.token || method !== "GET" || options.revalidate === undefined) {
    fetchInit.cache = "no-store"
  } else {
    fetchInit.next = { revalidate: options.revalidate }
  }

  let attempt = 0
  while (true) {
    try {
      const response = await fetch(url, {
        ...fetchInit,
        signal: AbortSignal.timeout(timeoutMs),
      })

      const rawText = await response.text()
      let parsed: unknown = null
      if (rawText.trim().length > 0) {
        try {
          parsed = JSON.parse(rawText)
        } catch {
          parsed = null
        }
      }

      // Transient gateway error retry on GET only
      if (
        method === "GET" &&
        attempt < maxRetries &&
        (response.status === 502 || response.status === 503 || response.status === 504)
      ) {
        attempt++
        await sleep(250)
        continue
      }

      const payloadRecord =
        parsed && typeof parsed === "object"
          ? (parsed as Record<string, unknown>)
          : null

      const logicalFail =
        payloadRecord?.statusMsg === "fail" ||
        (typeof payloadRecord?.message === "string" &&
          payloadRecord.message.trim().toLowerCase() === "fail")

      if (!response.ok || logicalFail) {
        const defaultMsg =
          response.status === 401
            ? "Your session has expired or is unauthorized. Please sign in again."
            : response.status >= 500
              ? "Upstream service is temporarily unavailable. Please try again."
              : "Request could not be completed."

        const { message, fieldErrors } = extractApiErrorMessage(parsed, defaultMsg)
        const unauthorized = isUnauthorizedResponse(response.status, message)

        throw new RouteMisrApiError({
          message,
          status: response.status,
          code: mapStatusToCode(response.status, unauthorized),
          fieldErrors,
          raw: parsed ?? rawText,
        })
      }

      return (parsed ?? {}) as T
    } catch (error) {
      if (error instanceof RouteMisrApiError) {
        throw error
      }

      const isTimeout =
        error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError")

      if (method === "GET" && attempt < maxRetries) {
        attempt++
        await sleep(250)
        continue
      }

      throw new RouteMisrApiError({
        message: isTimeout
          ? "The server took too long to respond. Please try again."
          : "Unable to reach the store service. Please check your connection and try again.",
        status: isTimeout ? 504 : 503,
        code: isTimeout ? "TIMEOUT" : "NETWORK",
        raw: error,
      })
    }
  }
}
