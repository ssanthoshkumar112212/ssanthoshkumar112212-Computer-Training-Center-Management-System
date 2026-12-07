const API_URL = "/api/training-programs";

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const responseText = await response.text();
  let payload = null;

  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      payload = responseText;
    }
  }

  if (!response.ok) {
    const message = getErrorMessage(payload);
    throw new Error(
      message ||
        (response.status === 409
          ? "A program with these details already exists."
          : `The request failed (HTTP ${response.status}).`),
    );
  }

  return payload;
}

function getErrorMessage(payload) {
  if (typeof payload === "string") return payload.trim();
  if (!payload || typeof payload !== "object") return "";

  for (const key of ["message", "errorMessage", "detail", "error", "title"]) {
    if (typeof payload[key] === "string" && payload[key].trim()) {
      return payload[key].trim();
    }
  }

  if (Array.isArray(payload)) {
    return payload.map((item) => typeof item === "string" ? item : item?.message).filter(Boolean).join(" ");
  }

  if (payload.errors && typeof payload.errors === "object") {
    if (Array.isArray(payload.errors)) {
      return payload.errors
        .map((item) => (typeof item === "string" ? item : item?.defaultMessage || item?.message))
        .filter(Boolean)
        .join(" ");
    }
    return Object.values(payload.errors).filter(Boolean).join(" ");
  }

  return "";
}

export function getTrainingPrograms() {
  return request(API_URL);
}

export function getTrainingProgramById(programId) {
  return request(`${API_URL}/${encodeURIComponent(programId)}`);
}

export function createTrainingProgram(program) {
  return request(API_URL, {
    method: "POST",
    body: JSON.stringify(program),
  });
}

export function updateTrainingProgram(programId, program) {
  return request(`${API_URL}/${encodeURIComponent(programId)}`, {
    method: "PUT",
    body: JSON.stringify(program),
  });
}

export function deleteTrainingProgram(programId) {
  return request(`${API_URL}/${encodeURIComponent(programId)}`, {
    method: "DELETE",
  });
}
