import { getCurrentUserToken } from "./auth";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function getPreferences() {
  const token = await getCurrentUserToken();

  if (!token) {
    throw new Error("User is not authenticated.");
  }

  const response = await fetch(`${API_BASE_URL}/preferences/`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));

    throw new Error(
      errorData.detail || `Failed to load preferences: ${response.status}`
    );
  }

  return response.json();
}

export async function updatePreferences(preferences) {
  const token = await getCurrentUserToken();

  if (!token) {
    throw new Error("User is not authenticated.");
  }

  const response = await fetch(`${API_BASE_URL}/preferences/`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(preferences),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));

    throw new Error(
      errorData.detail || `Failed to update preferences: ${response.status}`
    );
  }

  return response.json();
}