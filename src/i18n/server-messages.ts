import type { Locale } from "@/i18n/config"

const ARABIC_SERVER_MESSAGE_RULES: Array<[RegExp, string]> = [
  [/account already exists|email already in use|already registered/i, "الحساب ده موجود بالفعل. تقدر تسجّل دخول على طول."],
  [/incorrect email or password|invalid credentials/i, "الإيميل أو كلمة السر غلط."],
  [/session has expired|session expired|unauthorized|not signed in|must be signed in/i, "جلستك انتهت. سجّل دخول تاني عشان تكمّل."],
  [/reset code sent/i, "بعتنالك كود التفعيل على الإيميل."],
  [/reset code is invalid|invalid.*code|expired.*code/i, "كود التفعيل غلط أو انتهت صلاحيته."],
  [/no user registered|user not found|no account/i, "مفيش حساب مسجل بالإيميل ده."],
  [/address added|address saved/i, "اتحفظ العنوان بنجاح."],
  [/address removed|address deleted/i, "اتحذف العنوان بنجاح."],
  [/personal details updated|profile updated/i, "اتحدّثت بياناتك الشخصية بنجاح."],
  [/shopping (?:bag|cart) is empty|cart is empty/i, "سلة المشتريات فاضية. ضيف منتجات الأول عشان تكمّل الطلب."],
  [/quantity must be/i, "الكمية لازم تكون رقم صحيح بين 1 و 99."],
  [/invalid product|invalid address|invalid shopping (?:bag|cart)/i, "البيانات المطلوبة مش صحيحة. حدّث الصفحة وجرّب تاني."],
  [/password.*updated|password.*changed/i, "كلمة السر اتحدّثت بنجاح."],
  [/current password.*incorrect|wrong password/i, "كلمة السر الحالية مش صحيحة."],
  [/unable to create your account|registration failed/i, "معرفناش نعمل الحساب دلوقتي. حاول تاني."],
  [/unable to update your profile/i, "معرفناش نحدّث بياناتك دلوقتي. حاول تاني."],
  [/unable to save address/i, "معرفناش نحفظ العنوان دلوقتي. حاول تاني."],
  [/unable to delete address/i, "معرفناش نحذف العنوان دلوقتي. حاول تاني."],
  [/unable to load saved addresses/i, "معرفناش نحمّل العناوين المحفوظة دلوقتي."],
]

/**
 * Prevents untranslated upstream RouteMisr / Server Action English messages
 * from leaking onto Egyptian Arabic UI banners and toasts.
 */
export function localizeServerMessage(
  rawMessage: string | undefined | null,
  locale: Locale,
  fallback: string
): string {
  const clean = (rawMessage || "").trim()
  if (!clean) return fallback
  if (locale === "en") return clean

  for (const [pattern, arabicMessage] of ARABIC_SERVER_MESSAGE_RULES) {
    if (pattern.test(clean)) {
      return arabicMessage
    }
  }

  // If the message is already Arabic, keep it; otherwise use localized fallback.
  if (/[\u0600-\u06FF]/.test(clean)) {
    return clean
  }
  return fallback
}
