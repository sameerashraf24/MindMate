import { useEffect, useState } from "react";
import {
    getPreferences,
    updatePreferences,
} from "../services/preferences";

function Preferences() {
  const [responseStyle, setResponseStyle] = useState("");
  const [supportStyle, setSupportStyle] = useState("");
  const [preferredTopics, setPreferredTopics] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadPreferences();
  }, []);

  async function loadPreferences() {
    try {
      setLoading(true);
      setError("");

      const data = await getPreferences();
      const preferences = data.preferences || {};

      setResponseStyle(preferences.responseStyle || "");
      setSupportStyle(preferences.supportStyle || "");
      setPreferredTopics(
        preferences.preferredTopics
          ? preferences.preferredTopics.join(", ")
          : ""
      );
    } catch (err) {
      console.error("Failed to load preferences:", err);
      setError(err.message || "Unable to load preferences.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const topics = preferredTopics
        .split(",")
        .map((topic) => topic.trim())
        .filter(Boolean);

      await updatePreferences({
        responseStyle: responseStyle || null,
        supportStyle: supportStyle || null,
        preferredTopics: topics,
      });

      setMessage("Preferences saved successfully.");
    } catch (err) {
      console.error("Failed to save preferences:", err);
      setError(err.message || "Unable to save preferences.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div>Loading preferences...</div>;
  }

  return (
    <div>
      <h1>Preferences</h1>

      <p>
        Customize how MindMate communicates and supports you.
      </p>

      <form onSubmit={handleSave}>
        <div>
          <label htmlFor="responseStyle">
            Response Style
          </label>

          <select
            id="responseStyle"
            value={responseStyle}
            onChange={(event) =>
              setResponseStyle(event.target.value)
            }
          >
            <option value="">Select response style</option>
            <option value="Concise">Concise</option>
            <option value="Detailed">Detailed</option>
            <option value="Balanced">Balanced</option>
          </select>
        </div>

        <br />

        <div>
          <label htmlFor="supportStyle">
            Support Style
          </label>

          <select
            id="supportStyle"
            value={supportStyle}
            onChange={(event) =>
              setSupportStyle(event.target.value)
            }
          >
            <option value="">Select support style</option>
            <option value="Practical">Practical</option>
            <option value="Encouraging">Encouraging</option>
            <option value="Calm">Calm</option>
          </select>
        </div>

        <br />

        <div>
          <label htmlFor="preferredTopics">
            Preferred Topics
          </label>

          <input
            id="preferredTopics"
            type="text"
            value={preferredTopics}
            onChange={(event) =>
              setPreferredTopics(event.target.value)
            }
            placeholder="Example: Study, Anxiety, Sleep"
          />

          <small>
            Separate topics with commas.
          </small>
        </div>

        <br />

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Preferences"}
        </button>
      </form>

      {message && <p>{message}</p>}

      {error && <p>{error}</p>}
    </div>
  );
}

export default Preferences;