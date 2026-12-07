import { useCallback, useEffect, useRef, useState } from "react";
import {
  createTrainingProgram,
  deleteTrainingProgram,
  getTrainingProgramById,
  getTrainingPrograms,
  updateTrainingProgram,
} from "./api/trainingPrograms.js";
import "./App.css";

const EMPTY_FORM = {
  programName: "",
  technology: "",
  courseLevel: "",
  durationWeeks: "",
  totalHours: "",
  courseFee: "",
  trainerName: "",
  programStatus: true,
};

function asBoolean(value) {
  return value === true || value === 1 || value === "1" || value === "true";
}

function getProgramList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.data?.content)) return payload.data.content;
  if (Array.isArray(payload?.programs)) return payload.programs;
  return [];
}

function formatNumber(value) {
  if (value === null || value === undefined || value === "") return "-";
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString() : value;
}

function App() {
  const [programs, setPrograms] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadingProgramId, setLoadingProgramId] = useState(null);
  const [deletingProgramId, setDeletingProgramId] = useState(null);
  const [listError, setListError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const formRef = useRef(null);

  const loadPrograms = useCallback(async (showSpinner = true) => {
    if (showSpinner) setIsLoading(true);
    setListError("");

    try {
      const response = await getTrainingPrograms();
      setPrograms(getProgramList(response));
    } catch (error) {
      setListError(error.message || "Could not load training programs.");
    } finally {
      if (showSpinner) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPrograms();
  }, [loadPrograms]);

  function clearNotices() {
    setActionError("");
    setSuccessMessage("");
  }

  function resetEditor() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  function cancelEditing() {
    resetEditor();
    clearNotices();
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "programStatus" ? value === "true" : value,
    }));
  }

  async function editProgram(programId) {
    clearNotices();
    setLoadingProgramId(programId);

    try {
      const response = await getTrainingProgramById(programId);
      const program = response?.data ?? response;
      if (!program) throw new Error("The training program was not found.");
      setForm({
        programName: program.programName ?? "",
        technology: program.technology ?? "",
        courseLevel: program.courseLevel ?? "",
        durationWeeks: program.durationWeeks ?? "",
        totalHours: program.totalHours ?? "",
        courseFee: program.courseFee ?? "",
        trainerName: program.trainerName ?? "",
        programStatus: asBoolean(program.programStatus),
      });
      setEditingId(program.programId ?? programId);
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      setActionError(error.message || "Could not load this program for editing.");
    } finally {
      setLoadingProgramId(null);
    }
  }

  function makePayload() {
    return {
      ...form,
      durationWeeks: Number(form.durationWeeks),
      totalHours: Number(form.totalHours),
      courseFee: Number(form.courseFee),
      programStatus: Boolean(form.programStatus),
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    clearNotices();
    setIsSaving(true);

    try {
      const payload = makePayload();
      if (editingId !== null) {
        await updateTrainingProgram(editingId, payload);
        setSuccessMessage("Training program updated successfully.");
      } else {
        await createTrainingProgram(payload);
        setSuccessMessage("Training program added successfully.");
      }

      resetEditor();
      await loadPrograms(false);
    } catch (error) {
      setActionError(error.message || "Could not save the training program.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(program) {
    const label = program.programName || `program #${program.programId}`;
    if (!window.confirm(`Delete "${label}"? This action cannot be undone.`)) return;

    clearNotices();
    setDeletingProgramId(program.programId);
    try {
      await deleteTrainingProgram(program.programId);
      setSuccessMessage("Training program deleted successfully.");
      if (editingId === program.programId) resetEditor();
      await loadPrograms(false);
    } catch (error) {
      setActionError(error.message || "Could not delete the training program.");
    } finally {
      setDeletingProgramId(null);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Training Desk home">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span>Training Desk</span>
        </a>
        <span className="topbar-note">Computer Training Center</span>
      </header>

      <div className="page-content" id="top">
        <section className="page-heading" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">PROGRAM ADMINISTRATION</p>
            <h1 id="page-title">Training programs</h1>
            <p className="page-intro">
              Create courses, keep program details up to date, and manage your catalog in one place.
            </p>
          </div>
          <div className="program-count" aria-label={`${programs.length} programs in the catalog`}>
            <span className="count-number">{programs.length}</span>
            <span className="count-label">{programs.length === 1 ? "program" : "programs"}</span>
          </div>
        </section>

        {successMessage && (
          <div className="notice notice-success" role="status">
            <span className="notice-dot" aria-hidden="true" />{successMessage}
          </div>
        )}
        {actionError && (
          <div className="notice notice-error" role="alert">
            <strong>Something went wrong.</strong> {actionError}
          </div>
        )}

        <section className="editor-card" ref={formRef} aria-labelledby="form-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{editingId !== null ? "EDIT DETAILS" : "BUILD YOUR CATALOG"}</p>
              <h2 id="form-title">{editingId !== null ? "Update program" : "Add a program"}</h2>
            </div>
            {editingId !== null && <span className="editing-badge">Editing #{editingId}</span>}
          </div>

          <form className="program-form" onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Program name <span className="required-mark">*</span></span>
              <input name="programName" value={form.programName} onChange={updateField} required placeholder="e.g. Full Stack Web Development" />
            </label>
            <label className="form-field">
              <span>Technology <span className="required-mark">*</span></span>
              <input name="technology" value={form.technology} onChange={updateField} required placeholder="e.g. React, Java, Python" />
            </label>
            <label className="form-field">
              <span>Course level <span className="required-mark">*</span></span>
              <input name="courseLevel" value={form.courseLevel} onChange={updateField} required placeholder="e.g. Beginner, Advanced" />
            </label>
            <label className="form-field">
              <span>Duration (weeks) <span className="required-mark">*</span></span>
              <input name="durationWeeks" type="number" min="1" step="1" value={form.durationWeeks} onChange={updateField} required placeholder="12" />
            </label>
            <label className="form-field">
              <span>Total hours <span className="required-mark">*</span></span>
              <input name="totalHours" type="number" min="1" step="1" value={form.totalHours} onChange={updateField} required placeholder="120" />
            </label>
            <label className="form-field">
              <span>Course fee <span className="required-mark">*</span></span>
              <input name="courseFee" type="number" min="0" step="0.01" value={form.courseFee} onChange={updateField} required placeholder="Enter fee" />
            </label>
            <label className="form-field">
              <span>Trainer name <span className="required-mark">*</span></span>
              <input name="trainerName" value={form.trainerName} onChange={updateField} required placeholder="e.g. Alex Morgan" />
            </label>
            <label className="form-field">
              <span>Program status <span className="required-mark">*</span></span>
              <select name="programStatus" value={String(form.programStatus)} onChange={updateField}>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </label>

            <div className="form-actions">
              {editingId !== null && (
                <button className="button button-secondary" type="button" onClick={cancelEditing} disabled={isSaving}>
                  Cancel editing
                </button>
              )}
              <button className="button button-primary" type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : editingId !== null ? "Save changes" : "Add program"}
              </button>
            </div>
          </form>
          <p className="form-hint"><span className="required-mark">*</span> Required fields</p>
        </section>

        <section className="catalog-section" aria-labelledby="catalog-title">
          <div className="catalog-heading">
            <div>
              <p className="eyebrow">YOUR COURSE OFFERINGS</p>
              <h2 id="catalog-title">Program catalog</h2>
            </div>
            <button className="button button-refresh" type="button" onClick={() => loadPrograms()} disabled={isLoading}>
              {isLoading ? "Loading..." : "Refresh list"}
            </button>
          </div>

          {listError && (
            <div className="notice notice-error list-notice" role="alert">
              <strong>Could not load programs.</strong> {listError}
            </div>
          )}

          <div className="table-card">
            {isLoading ? (
              <div className="loading-state" role="status">
                <span className="spinner" aria-hidden="true" />Loading training programs...
              </div>
            ) : programs.length === 0 && !listError ? (
              <div className="empty-state">
                <span className="empty-mark" aria-hidden="true">+</span>
                <h3>Your catalog is ready</h3>
                <p>Add your first training program using the form above.</p>
              </div>
            ) : programs.length > 0 ? (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Program</th>
                      <th scope="col">Technology &amp; level</th>
                      <th scope="col">Duration</th>
                      <th scope="col">Total hours</th>
                      <th scope="col">Course fee</th>
                      <th scope="col">Trainer</th>
                      <th scope="col">Status</th>
                      <th scope="col"><span className="visually-hidden">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {programs.map((program) => {
                      const isActive = asBoolean(program.programStatus);
                      const rowBusy = loadingProgramId === program.programId || deletingProgramId === program.programId;
                      return (
                        <tr key={program.programId}>
                          <td>
                            <div className="program-cell">
                              <span className="program-id">#{program.programId}</span>
                              <strong>{program.programName || "Untitled program"}</strong>
                            </div>
                          </td>
                          <td>
                            <span className="primary-detail">{program.technology || "-"}</span>
                            <span className="secondary-detail">{program.courseLevel || "-"}</span>
                          </td>
                          <td>{formatNumber(program.durationWeeks)} <span className="unit">wk</span></td>
                          <td>{formatNumber(program.totalHours)} <span className="unit">hrs</span></td>
                          <td>{formatNumber(program.courseFee)}</td>
                          <td>{program.trainerName || "-"}</td>
                          <td>
                            <span className={`status-pill ${isActive ? "status-active" : "status-inactive"}`}>
                              <span className="status-dot" aria-hidden="true" />{isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td>
                            <div className="row-actions">
                              <button className="text-button" type="button" onClick={() => editProgram(program.programId)} disabled={rowBusy}>
                                {loadingProgramId === program.programId ? "Loading..." : "Edit"}
                              </button>
                              <button className="text-button text-button-danger" type="button" onClick={() => handleDelete(program)} disabled={rowBusy}>
                                {deletingProgramId === program.programId ? "Deleting..." : "Delete"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </section>

        <footer className="page-footer">Training Desk <span>|</span> Program management</footer>
      </div>
    </main>
  );
}

export default App;
