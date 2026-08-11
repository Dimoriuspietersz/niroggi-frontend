// api.js — Backend client for the Niroggi Spring Boot API.
(function () {
  const API_BASE_URL = localStorage.getItem("niroggi_api_url") || "http://localhost:8080/api";
  const WS_BASE_URL = API_BASE_URL.replace(/^http/, "ws").replace(/\/api$/, "");

  async function request(path, options = {}) {
    const token = localStorage.getItem("niroggi_token");
    const isFormData = options.body instanceof FormData;
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body && !isFormData ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });

    const contentType = response.headers.get("content-type") || "";
    const body = response.status === 204
      ? null
      : contentType.includes("application/json")
        ? await response.json()
        : await response.text();

    if (!response.ok) {
      if (response.status === 401 && path !== "/auth/login") {
        localStorage.removeItem("niroggi_token");
        window.dispatchEvent(new Event("niroggi:unauthorized"));
      }
      const validationMessage = body?.validationErrors ? Object.values(body.validationErrors)[0] : null;
      throw new Error(validationMessage || body?.message || body || `Request failed (${response.status})`);
    }
    return body;
  }

  async function requestBlob(path) {
    const token = localStorage.getItem("niroggi_token");
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) throw new Error(`Download failed (${response.status})`);
    return response.blob();
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function enumLabel(value) {
    if (!value) return "—";
    return String(value).toLowerCase().split("_").map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
  }

  function normalizeProspect(item) {
    return {
      id: item.id,
      childName: item.childName,
      age: item.childAge,
      childGender: item.childGender || "",
      caregiver: item.caregiverName,
      caregiverRole: item.caregiverRelationship,
      phone: item.phone || "—",
      email: item.email,
      source: item.source || "Direct enquiry",
      status: enumLabel(item.status),
      createdAt: formatDate(item.createdAt),
      callerName: item.callerName,
      callerRelationship: item.callerRelationship,
      notes: item.notes || "",
      raw: item,
    };
  }

  function normalizeChild(item) {
    const caregiver = item.primaryCaregiver || item.caregivers?.[0] || {};
    return {
      id: item.id,
      name: item.childName,
      age: item.age,
      gender: item.gender || "—",
      city: item.city || item.school || "—",
      caregiver: caregiver.name || "Not assigned",
      caregiverRole: caregiver.relationship || "Caregiver",
      caregiverEmail: caregiver.email || "",
      caregiverPhone: caregiver.phone || "",
      stage: enumLabel(item.workflowStage),
      bmi: null,
      bmiCat: null,
      treatmentProgress: item.workflowStage === "ACTIVE_CARE" ? 100 : 0,
      lastActivity: formatDate(item.updatedAt || item.createdAt),
      nextAppt: "Not scheduled",
      status: enumLabel(item.status),
      attention: false,
      raw: item,
    };
  }

  function pageContent(page) {
    return Array.isArray(page) ? page : (page?.content || []);
  }

  const api = {
    request,
    login: (email, password) => request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
    register: (payload) => request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
    forgotPassword: (email) => request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }),
    resetPassword: (token, password) => request("/auth/reset-password", { method: "POST", body: JSON.stringify({ token, password }) }),

    listProspects: async () => pageContent(await request("/prospects?page=0&size=100")),
    createProspect: (payload) => request("/prospects", { method: "POST", body: JSON.stringify(payload) }),
    updateProspect: (id, payload) => request(`/prospects/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
    linkGuardianChild: (childId) =>
    request(`/guardian/link/${childId}`, {
        method:"POST"
    }),

    listChildren: async () => pageContent(await request("/children?page=0&size=100")),
    getChild: (id) => request(`/children/${id}`),
    onboard: (payload) => request("/onboarding", { method: "POST", body: JSON.stringify(payload) }),

    startInterview: (payload) => request("/interviews/start", { method: "POST", body: JSON.stringify(payload) }),
    getInterview: (id) => request(`/interviews/${id}`),
    getInterviewQuestions: (type) => request(`/interviews/questions?type=${type}`),
    saveInterviewAnswer: (interviewId, payload) => request(`/interviews/${interviewId}/answers`, { method: "POST", body: JSON.stringify(payload) }),
    saveInterviewDraft: (id, payload) => request(`/interviews/${id}/draft`, { method: "PUT", body: JSON.stringify(payload) }),
    completeInterview: (id) => request(`/interviews/${id}/complete`, { method: "POST" }),
    listChildInterviews: (childId) => request(`/interviews/child/${childId}`),

    getClinicalRecord: (type, childId) => request(`/clinical/${type}/child/${childId}`),
    saveClinicalRecord: (type, childId, data) => request(`/clinical/${type}/child/${childId}`, { method: "PUT", body: JSON.stringify({ data }) }),
    activateClinicalRecord: (type, childId, data) => request(`/clinical/${type}/child/${childId}/activate`, { method: "POST", body: JSON.stringify({ data }) }),
    completeClinicalRecord: (type, childId, data) => request(`/clinical/${type}/child/${childId}/complete`, { method: "POST", body: JSON.stringify({ data }) }),
    downloadClinicalPdf: async (type, childId) => downloadBlob(await requestBlob(`/clinical/${type}/child/${childId}/pdf`), `${String(type).toLowerCase()}-child-${childId}.pdf`),

    getDashboard: () => request("/dashboard/summary"),
    listAppointments: (from, to) => {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      return request(`/appointments${params.toString() ? `?${params}` : ""}`);
    },
    createAppointment: (payload) => request("/appointments", { method: "POST", body: JSON.stringify(payload) }),
    updateAppointment: (id, payload) => request(`/appointments/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
    cancelAppointment: (id) => request(`/appointments/${id}/cancel`, { method: "POST" }),

    listConversations: () => request("/messages/conversations"),
    listMessages: (childId) => request(`/messages/child/${childId}`),
    sendMessage: (childId, payload) => request(`/messages/child/${childId}`, { method: "POST", body: JSON.stringify(payload) }),
    replyMessage: (childId, payload) =>
      request(`/messages/child/${childId}/reply`, {
        method:"POST",
        body:JSON.stringify(payload)
      }),
    openMessageSocket: (childId, onMessage) => {
      const ws = new WebSocket(`${WS_BASE_URL}/ws/messages?childId=${encodeURIComponent(childId)}`);
      ws.onmessage = (event) => {
        try { onMessage?.(JSON.parse(event.data)); } catch (_) {}
      };
      return ws;
    },

    listRecordings: async (filters = {}) => {
      const params = new URLSearchParams();
      if (filters.search) params.set("search", filters.search);
      if (filters.from) params.set("from", filters.from);
      if (filters.to) params.set("to", filters.to);
      params.set("page", filters.page || 0);
      params.set("size", filters.size || 20);
      return pageContent(await request(`/recordings?${params.toString()}`));
    },
    createRecording: (payload) => request("/recordings", { method: "POST", body: JSON.stringify(payload) }),
    uploadRecording: (formData) => request("/recordings/upload", { method: "POST", body: formData }),
    getRecordingBlob: (id) => requestBlob(`/recordings/${id}/file`),
    downloadRecording: async (id, filename = "recording") => downloadBlob(await requestBlob(`/recordings/${id}/file`), filename),

    listCredentials: () => request("/credentials"),
    sendCredentials: (id) => request(`/credentials/${id}/send`, { method: "POST" }),
    activateCredentials: (id) => request(`/credentials/${id}/activate`, { method: "POST" }),

    getProfile: () => request("/profile"),
    updateProfile: (payload) => request("/profile", { method: "PUT", body: JSON.stringify(payload) }),
    changePassword: (payload) => request("/profile/password", { method: "POST", body: JSON.stringify(payload) }),

    normalizeProspect,
    normalizeChild,
    enumLabel,
  };

  window.NiroggiApi = api;
})();
