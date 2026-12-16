module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[project]/lib/api.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "analyze",
    ()=>analyze,
    "exportCsvUrl",
    ()=>exportCsvUrl,
    "exportJsonUrl",
    ()=>exportJsonUrl,
    "fetchAnalytics",
    ()=>fetchAnalytics,
    "fetchJobs",
    ()=>fetchJobs,
    "resumePreviewUrl",
    ()=>resumePreviewUrl,
    "setJobDescription",
    ()=>setJobDescription,
    "uploadResumes",
    ()=>uploadResumes
]);
/**
 * lib/api.ts
 * ==========
 * Typed API client for the Flask backend.
 * All fetch calls are centralized here — no fetch() scattered through components.
 */ const BASE_URL = ("TURBOPACK compile-time value", "http://localhost:5000/api") ?? "http://localhost:5000/api";
// ── Helpers ──────────────────────────────────────────────────────────────────
async function handleResponse(res) {
    const json = await res.json();
    if (!res.ok) {
        throw new Error(json.error ?? `HTTP ${res.status}`);
    }
    return json;
}
async function uploadResumes(files) {
    const form = new FormData();
    files.forEach((f)=>form.append("resumes", f));
    const res = await fetch(`${BASE_URL}/upload-resumes`, {
        method: "POST",
        body: form
    });
    return handleResponse(res);
}
async function setJobDescription(jd) {
    const res = await fetch(`${BASE_URL}/set-job-description`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            job_description: jd
        })
    });
    return handleResponse(res);
}
async function analyze() {
    const res = await fetch(`${BASE_URL}/analyze`);
    return handleResponse(res);
}
async function fetchAnalytics() {
    const res = await fetch(`${BASE_URL}/analytics`);
    return handleResponse(res);
}
function resumePreviewUrl(filename) {
    return `${BASE_URL}/resume/${encodeURIComponent(filename)}`;
}
function exportCsvUrl() {
    return `${BASE_URL}/export-csv`;
}
function exportJsonUrl() {
    return `${BASE_URL}/export-json`;
}
async function fetchJobs(skills, location = "India") {
    // skills = ["Python", "Flask", "SQL"]
    // We join them into "Python,Flask,SQL" for the query param
    const skillsParam = skills.slice(0, 5).join(",");
    const url = `${BASE_URL}/jobs?skills=${encodeURIComponent(skillsParam)}&location=${encodeURIComponent(location)}`;
    const res = await fetch(url);
    return handleResponse(res);
}
}),
"[project]/context/ToastContext.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ToastProvider",
    ()=>ToastProvider,
    "useToast",
    ()=>useToast
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
// context/ToastContext.tsx
// ========================
// Toast notifications — those little popup messages that appear
// at the bottom right of the screen saying things like:
// "✓ Analysis complete!" or "✕ Upload failed"
//
// We use React Context to make toasts available EVERYWHERE
// in the app without passing props down through every component
"use client";
;
;
// ── Create Context ─────────────────────────────────────────────────
const ToastContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(null);
function ToastProvider({ children }) {
    const [toasts, setToasts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    // toasts = current list of active toast messages
    // setToasts = function to update that list
    // useState<ToastItem[]>([]) = start with empty array
    const addToast = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((type, message)=>{
        const id = `${Date.now()}-${Math.random()}`;
        // Create unique ID using timestamp + random number
        // Date.now() = milliseconds since 1970 (always unique-ish)
        // Math.random() = extra uniqueness just in case
        setToasts((prev)=>[
                ...prev,
                {
                    id,
                    type,
                    message
                }
            ]);
        // prev = previous toasts array
        // [...prev, newToast] = spread old toasts + add new one
        // This creates a NEW array (React requires immutability)
        // Auto-remove after 4 seconds
        setTimeout(()=>{
            setToasts((prev)=>prev.filter((t)=>t.id !== id));
        // .filter() returns only toasts where id doesn't match
        // = removes just this specific toast
        }, 4000);
    // 4000 milliseconds = 4 seconds
    }, []);
    // useCallback with [] = only create this function once
    // Prevents unnecessary re-renders
    const toast = {
        success: (msg)=>addToast("success", msg),
        error: (msg)=>addToast("error", msg),
        info: (msg)=>addToast("info", msg),
        warning: (msg)=>addToast("warning", msg)
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ToastContext.Provider, {
        value: {
            toast
        },
        children: [
            children,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none",
                children: toasts.map((t)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ToastItem, {
                        item: t,
                        onDismiss: (id)=>setToasts((prev)=>prev.filter((t)=>t.id !== id))
                    }, t.id, false, {
                        fileName: "[project]/context/ToastContext.tsx",
                        lineNumber: 88,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/context/ToastContext.tsx",
                lineNumber: 86,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/context/ToastContext.tsx",
        lineNumber: 83,
        columnNumber: 5
    }, this);
}
function useToast() {
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(ToastContext);
    if (!ctx) throw new Error("useToast must be inside <ToastProvider>");
    return ctx;
}
// ── Toast UI Component ─────────────────────────────────────────────
const STYLES = {
    success: {
        bar: "bg-emerald-500",
        icon: "✓",
        border: "border-emerald-500/30"
    },
    error: {
        bar: "bg-red-500",
        icon: "✕",
        border: "border-red-500/30"
    },
    info: {
        bar: "bg-blue-500",
        icon: "i",
        border: "border-blue-500/30"
    },
    warning: {
        bar: "bg-amber-500",
        icon: "!",
        border: "border-amber-500/30"
    }
};
function ToastItem({ item, onDismiss }) {
    const [visible, setVisible] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const s = STYLES[item.type];
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        // Small delay so CSS transition plays
        const t = setTimeout(()=>setVisible(true), 10);
        return ()=>clearTimeout(t);
    // Cleanup: cancel timeout if component unmounts early
    }, []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `
      pointer-events-auto flex items-start gap-3
      bg-slate-900 border ${s.border}
      rounded-xl shadow-2xl shadow-black/40
      px-4 py-3 w-80 max-w-[90vw]
      transition-all duration-300
      ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}
    `,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: `w-1 self-stretch rounded-full flex-shrink-0 ${s.bar}`
            }, void 0, false, {
                fileName: "[project]/context/ToastContext.tsx",
                lineNumber: 134,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: `w-5 h-5 rounded-full ${s.bar} flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5`,
                children: s.icon
            }, void 0, false, {
                fileName: "[project]/context/ToastContext.tsx",
                lineNumber: 135,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "flex-1 text-sm text-slate-200 leading-snug",
                children: item.message
            }, void 0, false, {
                fileName: "[project]/context/ToastContext.tsx",
                lineNumber: 138,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                onClick: ()=>onDismiss(item.id),
                className: "text-slate-500 hover:text-slate-300 transition-colors",
                children: "✕"
            }, void 0, false, {
                fileName: "[project]/context/ToastContext.tsx",
                lineNumber: 139,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/context/ToastContext.tsx",
        lineNumber: 126,
        columnNumber: 5
    }, this);
}
}),
"[project]/context/AppContext.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AppProvider",
    ()=>AppProvider,
    "useApp",
    ()=>useApp
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$ToastContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/context/ToastContext.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
;
const AppContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(null);
function AppProvider({ children }) {
    const [files, setFiles] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [jobDesc, setJobDesc] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [candidates, setCandidates] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [analytics, setAnalytics] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [selectedCandidate, setSelectedCandidate] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [uploadedFileNames, setUploadedFileNames] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const { toast } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$ToastContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useToast"])();
    const runAnalysis = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        setError(null);
        // ── Client-side validation ──────────────────────────────────
        if (files.length === 0) {
            const msg = "Please upload at least one resume first.";
            setError(msg);
            toast.error(msg);
            return;
        }
        if (jobDesc.trim().length < 20) {
            const msg = "Job description is too short — write at least 20 characters.";
            setError(msg);
            toast.error(msg);
            return;
        }
        setLoading(true);
        toast.info(`Uploading ${files.length} resume${files.length > 1 ? "s" : ""}…`);
        try {
            // Step 1 — Upload resumes
            console.log("Step 1: Uploading resumes to http://localhost:5000/api/upload-resumes");
            const uploadRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["uploadResumes"])(files);
            setUploadedFileNames(uploadRes.files);
            console.log("Upload success:", uploadRes);
            // Step 2 — Set job description
            toast.info("Setting job description…");
            console.log("Step 2: Setting job description");
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setJobDescription"])(jobDesc);
            // Step 3 — Run analysis
            toast.info("Running AI analysis… this may take 10-30 seconds.");
            console.log("Step 3: Running analysis");
            const analyzeRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["analyze"])();
            setCandidates(analyzeRes.candidates);
            console.log("Analysis success:", analyzeRes);
            // Step 4 — Get analytics
            console.log("Step 4: Fetching analytics");
            const analyticsRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["fetchAnalytics"])();
            setAnalytics(analyticsRes);
            // ── Scroll to candidates section ──────────────────────────
            setTimeout(()=>{
                document.getElementById("candidates")?.scrollIntoView({
                    behavior: "smooth"
                });
            }, 300);
            const top = analyzeRes.candidates[0];
            toast.success(`Analysis complete! ${analyzeRes.total} candidates ranked. Top: ${top?.name} (${top?.score}%)`);
        } catch (err) {
            console.error("Analysis failed:", err);
            let msg = "Something went wrong.";
            if (err instanceof TypeError && err.message.includes("fetch")) {
                msg = "Cannot connect to backend. Make sure Flask server is running on port 5000.";
            } else if (err instanceof Error) {
                msg = err.message;
            }
            setError(msg);
            toast.error(msg);
        } finally{
            setLoading(false);
        }
    }, [
        files,
        jobDesc,
        toast
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AppContext.Provider, {
        value: {
            files,
            jobDescription: jobDesc,
            candidates,
            analytics,
            selectedCandidate,
            loading,
            error,
            uploadedFileNames,
            setFiles,
            setJobDescription: setJobDesc,
            setSelectedCandidate,
            runAnalysis,
            clearError: ()=>setError(null)
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/context/AppContext.tsx",
        lineNumber: 114,
        columnNumber: 5
    }, this);
}
function useApp() {
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(AppContext);
    if (!ctx) throw new Error("useApp must be inside <AppProvider>");
    return ctx;
}
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/dynamic-access-async-storage.external.js [external] (next/dist/server/app-render/dynamic-access-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/dynamic-access-async-storage.external.js", () => require("next/dist/server/app-render/dynamic-access-async-storage.external.js"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__057k3hr._.js.map