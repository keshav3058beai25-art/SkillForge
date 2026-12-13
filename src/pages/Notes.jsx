import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { coursesData } from '../data/coursesData';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { validateNoteForm } from '../utils/validation';
import FormInput from '../components/FormInput';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import './Notes.css';

/**
 * Notes Page Component
 *
 * Concepts Demonstrated:
 * 1. useContext via useApp() to read/write notes in global state
 *    - addNote() adds to global context → Dashboard notesCount updates automatically
 *    - updateNote() edits an existing note in global context
 *    - deleteNote() removes from global context → reflected everywhere
 * 2. Reusable FormInput component for controlled inputs (text, textarea, select)
 * 3. Controlled Inputs with useState (title, selectedCourse, content)
 * 4. Form submission handling with event object (e.preventDefault())
 * 5. Form validation: required fields, minimum length checks
 * 6. Error messages and success feedback
 * 7. URL query parameter parsing with useLocation()
 * 8. Array operations: filter() for searching, spread operator [...] for adding
 * 9. Conditional rendering for empty state and feedback messages
 * 10. Edit mode: populate form with existing note data, update on save
 *
 * Global State vs Local State:
 * - notes, addNote, updateNote, deleteNote → Global (from AppContext, shared with Dashboard)
 * - title, selectedCourse, content, formErrors → Local (only this component needs them)
 * - searchNotesQuery, successMessage, editingNoteId → Local (UI state for this page only)
 */
function Notes() {
  const location = useLocation();

  // Global state from context (shared across pages)
  const { notes, addNote, updateNote, deleteNote } = useApp();
  const { showToast } = useToast();

  // Parse course query param if user came from "Take Notes for this Course"
  const queryParams = new URLSearchParams(location.search);
  const initialCourse = queryParams.get('course') || coursesData[0].title;

  // Local form state (only needed by this component)
  const [title, setTitle] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(initialCourse);
  const [content, setContent] = useState('');
  const [formErrors, setFormErrors] = useState({});  // Per-field error messages
  const [searchNotesQuery, setSearchNotesQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchNotesQuery, 250);
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [notePendingDelete, setNotePendingDelete] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Edit mode state: tracks which note is being edited (null = add mode)
  const [editingNoteId, setEditingNoteId] = useState(null);

  // Update selected course if query parameter changes in URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const courseFromParam = params.get('course');
    if (courseFromParam) {
      setSelectedCourse(courseFromParam);
    }
  }, [location.search]);

  // Course options for the FormInput select component
  const courseOptions = useMemo(
    () =>
      coursesData.map((course) => ({
        value: course.title,
        label: course.title,
      })),
    []
  );

  /**
   * Validate form fields before submission using shared validation utility
   */
  const validateForm = () =>
    validateNoteForm({
      title,
      content,
      course: selectedCourse,
    });

  // Handle Form Submission (Add or Edit)
  const handleSubmitNote = (e) => {
    e.preventDefault(); // Prevent default page refresh on form submit

    // Run validation
    const errors = validateForm();
    setFormErrors(errors);

    // If there are any errors, stop submission
    if (Object.keys(errors).length > 0) {
      return;
    }

    if (editingNoteId) {
      // Edit mode: update existing note via context
      updateNote(editingNoteId, {
        title: title.trim(),
        course: selectedCourse,
        content: content.trim(),
      });
      setSuccessMessage('Note updated successfully! ✅');
      showToast('Note updated successfully!', 'success');
      setEditingNoteId(null);
    } else {
      // Add mode: create new note object
      const newNote = {
        id: Date.now(), // Generate unique ID using current timestamp
        title: title.trim(),
        course: selectedCourse,
        content: content.trim(),
        createdAt: new Date().toISOString().split('T')[0] // Format: YYYY-MM-DD
      };

      // Add note via context (updates global state → Dashboard auto-updates)
      addNote(newNote);
      setSuccessMessage('Note saved successfully! ✅');
      showToast('Study note saved!', 'success');
    }

    // Reset Form Fields
    setTitle('');
    setContent('');
    setFormErrors({});

    // Clear success message after 3 seconds
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  };

  // Handle Edit button click — populate form with note data
  const handleEditNote = (note) => {
    setEditingNoteId(note.id);
    setTitle(note.title);
    setSelectedCourse(note.course);
    setContent(note.content);
    setFormErrors({});
    setSuccessMessage('');

    // Scroll to the form for better UX
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cancel editing and reset form
  const handleCancelEdit = () => {
    setEditingNoteId(null);
    setTitle('');
    setContent('');
    setFormErrors({});
  };

  // Open accessible delete confirmation modal
  const handleRequestDeleteNote = (note) => {
    setNotePendingDelete(note);
  };

  // Confirm note deletion via Modal
  const handleConfirmDeleteNote = () => {
    if (!notePendingDelete) return;
    deleteNote(notePendingDelete.id);
    showToast('Study note deleted.', 'info');
    if (editingNoteId === notePendingDelete.id) {
      handleCancelEdit();
    }
    setNotePendingDelete(null);
  };

  // Filter + sort notes
  const filteredNotes = useMemo(() => {
    const query = debouncedSearchQuery.toLowerCase();
    const filtered = notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        note.course.toLowerCase().includes(query)
    );

    const sorted = [...filtered];
    if (sortBy === 'oldest') {
      sorted.sort((a, b) => Number(a.id) - Number(b.id));
    } else if (sortBy === 'title') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      sorted.sort((a, b) => Number(b.id) - Number(a.id));
    }
    return sorted;
  }, [notes, debouncedSearchQuery, sortBy]);

  const NOTES_PER_PAGE = 4;
  const totalPages = Math.max(1, Math.ceil(filteredNotes.length / NOTES_PER_PAGE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedNotes = useMemo(() => {
    const start = (currentPage - 1) * NOTES_PER_PAGE;
    return filteredNotes.slice(start, start + NOTES_PER_PAGE);
  }, [filteredNotes, currentPage]);

  return (
    <div className="notes-page page-container">
      {/* Header */}
      <header className="page-header">
        <span className="page-tag">📝 Student Notebook</span>
        <h1 className="page-title">Course Study Notes</h1>
        <p className="page-subtitle">
          Write down concepts, code snippets, and revision summaries. All notes are saved automatically in your browser.
        </p>
      </header>

      {/* Main Grid: Form on Left, Saved Notes on Right */}
      <div className="notes-layout-grid">
        {/* Left Column: Add/Edit Note Form (uses reusable FormInput component) */}
        <section className="note-form-card">
          <h2 className="card-heading">
            {editingNoteId ? '✏️ Edit Note' : 'Add New Study Note'}
          </h2>

          {/* Success Alert */}
          {successMessage && (
            <div className="form-success-alert">{successMessage}</div>
          )}

          <form onSubmit={handleSubmitNote} className="note-form">
            {/* Reusable FormInput: Text input for title */}
            <FormInput
              label="Note Title"
              name="title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                // Clear title error when user starts typing
                if (formErrors.title) {
                  setFormErrors((prev) => ({ ...prev, title: '' }));
                }
              }}
              placeholder="e.g. JavaScript Closures & Scope"
              error={formErrors.title}
              required
            />

            {/* Reusable FormInput: Select dropdown for course */}
            <FormInput
              label="Associated Course Track"
              name="course"
              type="select"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              options={courseOptions}
            />

            {/* Reusable FormInput: Textarea for content */}
            <FormInput
              label="Note Content / Summary"
              name="content"
              type="textarea"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                // Clear content error when user starts typing
                if (formErrors.content) {
                  setFormErrors((prev) => ({ ...prev, content: '' }));
                }
              }}
              placeholder="Type your notes, formulas, syntax reminders, or interview questions..."
              error={formErrors.content}
              required
              rows={5}
            />

            <div className="note-form-actions">
              <button type="submit" className="btn-submit-note">
                {editingNoteId ? '💾 Update Note' : '➕ Save Note'}
              </button>

              {/* Cancel button shown only in edit mode */}
              {editingNoteId && (
                <button
                  type="button"
                  className="btn-cancel-edit"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Right Column: List of Saved Notes */}
        <section className="notes-list-section">
          <div className="notes-list-header">
            <h2 className="card-heading">
              Saved Notes ({notes.length})
            </h2>

            {notes.length > 0 && (
              <div className="notes-list-controls">
                <input
                  type="text"
                  className="notes-filter-input"
                  placeholder="Filter saved notes..."
                  aria-label="Filter saved notes"
                  value={searchNotesQuery}
                  onChange={(e) => {
                    setSearchNotesQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                />
                <select
                  aria-label="Sort saved notes"
                  className="notes-sort-select"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="title">Title (A–Z)</option>
                </select>
              </div>
            )}
          </div>

          {paginatedNotes.length > 0 ? (
            <>
              <div className="notes-cards-list">
                {paginatedNotes.map((note) => (
                  <article
                    key={note.id}
                    className={`note-card ${editingNoteId === note.id ? 'note-card-editing' : ''}`}
                  >
                    <div className="note-card-header">
                      <span className="note-course-tag">{note.course}</span>
                      <span className="note-date">{note.createdAt}</span>
                    </div>

                    <h3 className="note-title">{note.title}</h3>
                    <p className="note-content-body">{note.content}</p>

                    <div className="note-card-footer">
                      <button
                        className="btn-edit-note"
                        onClick={() => handleEditNote(note)}
                        title="Edit this note"
                        type="button"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        className="btn-delete-note"
                        onClick={() => handleRequestDeleteNote(note)}
                        title="Delete this note"
                        type="button"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                totalItems={filteredNotes.length}
              />
            </>
          ) : (
            <div className="empty-notes-box">
              <span className="empty-notes-icon">📒</span>
              <h3>No notes to display</h3>
              <p>
                {searchNotesQuery
                  ? `No notes matched "${searchNotesQuery}".`
                  : 'Start taking notes using the form to organize your study takeaways.'}
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(notePendingDelete)}
        onClose={() => setNotePendingDelete(null)}
        title="Delete Study Note"
        footer={
          <>
            <button
              type="button"
              className="sf-btn-cancel"
              onClick={() => setNotePendingDelete(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="sf-btn-danger"
              onClick={handleConfirmDeleteNote}
            >
              Delete Note
            </button>
          </>
        }
      >
        <p>
          Are you sure you want to delete{' '}
          <strong>"{notePendingDelete?.title}"</strong>? This action cannot be
          undone.
        </p>
      </Modal>
    </div>
  );
}

export default Notes;
