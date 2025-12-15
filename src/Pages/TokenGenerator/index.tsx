import React, { useMemo, useState, useEffect } from "react";

type ApiResponse =
  | { status: "ok"; token: string }
  | { status: "wrong_location" }
  | { status: "not_arrived" }
  | { status: "not_found" };

const dict = {
  en: {
    title: "Get Your Token",
    urn: "Enter URN",
    submit: "Check",
    token: "Your token number",
    wrongLoc: "You are in the wrong location",
    notArrived: "You have not self-arrived yet",
    notFound: "Patient not found",
    lang: "العربية",
    placeholder: "e.g. 123456",
    again: "Check another URN",
  },
  ar: {
    title: "احصل على رقم الدور",
    urn: "أدخل رقم الملف",
    submit: "تحقق",
    token: "رقم دورك",
    wrongLoc: "أنت في موقع غير صحيح",
    notArrived: "لم يتم تأكيد حضورك عبر الخدمة الذاتية",
    notFound: "المريض غير موجود",
    lang: "English",
    placeholder: "مثال 123456",
    again: "تحقق لرقم آخر",
  },
};

const BRAND_GOLD = "#c9a66b";
const BRAND_TEAL = "#00b5b8";
const BRAND_DARK = "#2f3439";

export default function MobileTokenPage() {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const t = dict[lang];
  const [urn, setUrn] = useState("");
  const [loading, setLoading] = useState(false);
  const [resp, setResp] = useState<ApiResponse | null>(null);
  const [error, setError] = useState("");
  const loc = useMemo(
    () => new URLSearchParams(window.location.search).get("loc")?.trim() || "",
    []
  );
  useEffect(() => {
    const qpLang = new URLSearchParams(window.location.search).get("lang");
    if (qpLang === "ar") setLang("ar");
  }, []);
  const dir = lang === "ar" ? "rtl" : "ltr";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResp(null);
    if (!urn || !/^\d+$/.test(urn)) {
      setError(
        lang === "ar" ? "الرجاء إدخال رقم صحيح" : "Please enter a valid number"
      );
      return;
    }
    if (!loc) {
      setError(lang === "ar" ? "رمز الموقع مفقود" : "Location code missing");
      return;
    }
    setLoading(true);
    try {
      const r = await fetch(
        "https://ruh-tcreport.sfh.med.sa:9090/api/Calls/token/check",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ urn, location: loc }),
        }
      );
      const data: ApiResponse = await r.json();
      setResp(data);
    } catch {
      setError(
        lang === "ar"
          ? "حدث خطأ. حاول مرة أخرى"
          : "Something went wrong. Try again"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen bg-white flex items-center justify-center p-4"
      dir={dir}
    >
      <div
        className="w-full max-w-sm rounded-2xl shadow border"
        style={{ borderColor: BRAND_TEAL }}
      >
        <div className="p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <img
                src="https://ruh-tcreport.sfh.med.sa:9092/logo.png"
                alt="Security Forces Hospital"
                className="h-10 w-auto"
              />
            </div>
            <button
              className="text-xs font-medium px-3 py-1 rounded-full border"
              style={{ color: BRAND_DARK, borderColor: BRAND_GOLD }}
              onClick={() => setLang((p) => (p === "en" ? "ar" : "en"))}
            >
              {t.lang}
            </button>
          </div>

          {!resp && (
            <div>
              <h1
                className="text-lg font-semibold mb-3"
                style={{ color: BRAND_DARK }}
              >
                {t.title}
              </h1>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="space-y-1">
                  <label
                    className="block text-sm"
                    style={{ color: BRAND_DARK }}
                  >
                    {t.urn}
                  </label>
                  <input
                    inputMode="numeric"
                    pattern="\d*"
                    value={urn}
                    onChange={(e) => setUrn(e.target.value)}
                    placeholder={t.placeholder}
                    className="w-full rounded-xl border px-4 py-3 focus:outline-none"
                    style={{ borderColor: BRAND_GOLD }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl text-white py-3 font-medium disabled:opacity-60"
                  style={{ backgroundColor: BRAND_TEAL }}
                >
                  {loading
                    ? lang === "ar"
                      ? "جارٍ المعالجة..."
                      : "Processing..."
                    : t.submit}
                </button>
                {error && (
                  <div className="text-sm" style={{ color: BRAND_GOLD }}>
                    {error}
                  </div>
                )}
                <div
                  className="text-[11px] text-center"
                  style={{ color: BRAND_DARK }}
                >
                  {lang === "ar"
                    ? `رمز الموقع: ${loc || "-"}`
                    : `Location: ${loc || "-"}`}
                </div>
              </form>
            </div>
          )}

          {resp && (
            <div className="space-y-4">
              {resp.status === "ok" && (
                <div
                  className="rounded-2xl border text-center px-5 py-6"
                  style={{ borderColor: BRAND_TEAL }}
                >
                  <div className="text-sm" style={{ color: BRAND_DARK }}>
                    {t.token}
                  </div>
                  <div
                    className="text-5xl font-extrabold mt-1"
                    style={{ color: BRAND_TEAL }}
                  >
                    {(resp as any).token}
                  </div>
                </div>
              )}
              {resp.status === "wrong_location" && (
                <div
                  className="rounded-2xl border text-center px-4 py-4"
                  style={{ borderColor: BRAND_GOLD, color: BRAND_GOLD }}
                >
                  {t.wrongLoc}
                </div>
              )}
              {resp.status === "not_arrived" && (
                <div
                  className="rounded-2xl border text-center px-4 py-4"
                  style={{ borderColor: BRAND_GOLD, color: BRAND_GOLD }}
                >
                  {t.notArrived}
                </div>
              )}
              {resp.status === "not_found" && (
                <div
                  className="rounded-2xl border text-center px-4 py-4"
                  style={{ borderColor: BRAND_DARK, color: BRAND_DARK }}
                >
                  {t.notFound}
                </div>
              )}
              <button
                className="w-full rounded-xl text-white py-3"
                style={{ backgroundColor: BRAND_GOLD }}
                onClick={() => {
                  setResp(null);
                  setUrn("");
                  setError("");
                }}
              >
                {t.again}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
