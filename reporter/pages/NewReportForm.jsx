import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { useReporter } from "../context/useReporter.js";
import { issueCategories, priorities } from "../data/demoData.js";

const MAX_PHOTO_SIZE = 1.5 * 1024 * 1024; // 1.5 MB
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

function checkPhoto(file) {
  if (!file) return ""; // Photo is optional
  if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
    return "Please upload a JPG, PNG, or WebP image.";
  }
  if (file.size > MAX_PHOTO_SIZE) {
    return "Photo must be 1.5 MB or smaller.";
  }
  return "";
}

function photoToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read photo"));
    reader.readAsDataURL(file);
  });
}

export default function NewReportForm() {
  const { buildingId } = useParams();
  const navigate = useNavigate();
  const { createReport, findBuilding } = useReporter();
  const building = findBuilding(buildingId);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const photoInputRef = useRef(null);

  useEffect(() => {
    if (!photoPreview) return;

    return () => {
      URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  function updateField(field, value, setter) {
    setter(value);
    setErrors((previous) => ({ ...previous, [field]: "" }));
    setMessage("");
  }

  function handlePhotoChange(event) {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    const error = checkPhoto(selectedFile);
    setErrors((previous) => ({ ...previous, photo: error }));
    setMessage("");

    if (error) {
      setPhoto(null);
      setPhotoPreview("");
      event.target.value = "";
      return;
    }

    setPhoto(selectedFile);

    const previewUrl = URL.createObjectURL(selectedFile);
    setPhotoPreview(previewUrl);
  }

  function removePhoto() {
    setPhoto(null);
    setPhotoPreview("");
    setErrors((previous) => ({ ...previous, photo: "" }));
    setMessage("");
    if (photoInputRef.current) photoInputRef.current.value = "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    const nextErrors = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      nextErrors.title = "Report title is required.";
    } else if (trimmedTitle.length < 4) {
      nextErrors.title = "Report title must contain at least 4 characters.";
    } else if (trimmedTitle.length > 100) {
      nextErrors.title = "Report title must be 100 characters or fewer.";
    }

    if (!issueCategories.includes(category)) {
      nextErrors.category = "Please select an issue category.";
    }

    if (!priorities.includes(priority)) {
      nextErrors.priority = "Please select a priority.";
    }

    if (description.length > 800) {
      nextErrors.description = "Description must be 800 characters or fewer.";
    }

    const photoError = checkPhoto(photo);
    if (photoError) nextErrors.photo = photoError;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setMessage("Please fix the highlighted fields before submitting.");
      return;
    }

    setSaving(true);
    try {
      const photoDataUrl = photo ? await photoToDataUrl(photo) : null;
      const reportId = await createReport({
        buildingId,
        title: trimmedTitle,
        category,
        priority,
        description,
        photo: photoDataUrl,
        photoName: photo ? photo.name : null,
      });
      navigate(`/reporter/new/saved/${encodeURIComponent(reportId)}`);
    } catch (error) {
      // Show the server's field messages next to the fields when there are any.
      if (error?.fieldErrors && Object.keys(error.fieldErrors).length) {
        setErrors((previous) => ({ ...previous, ...error.fieldErrors }));
      }
      setMessage(error?.message || "Could not save the report. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!building) {
    return (
      <div className="form-page page-top">
        <h1>Building not found</h1>
        <Link to="/reporter/new/buildings">Choose a building</Link>
      </div>
    );
  }

  return (
    <div className="form-page page-top">
      <div className="page-heading">
        <span className="eyebrow">NEW REPORT · STEP 2 OF 2</span>
        <h1>Report an issue</h1>
        <p>
          {building.name} · {building.number}
        </p>
      </div>

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <header className="form-header">
          <div>
            <h2>Report information</h2>
            <p>Provide information about the maintenance issue.</p>
          </div>
        </header>

        <div className="form-content">
          <div className="form-field">
            <label htmlFor="report-title">Report title *</label>
            <input
              id="report-title"
              required
              type="text"
              maxLength={100}
              value={title}
              placeholder="e.g. Water leak near entrance"
              onChange={(event) =>
                updateField("title", event.target.value, setTitle)
              }
              className={errors.title ? "invalid" : ""}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
            {errors.title && (
              <p className="field-error" id="title-error" role="alert">
                {errors.title}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="report-category">Issue category *</label>
            <select
              id="report-category"
              required
              value={category}
              onChange={(event) =>
                updateField("category", event.target.value, setCategory)
              }
              className={errors.category ? "invalid" : ""}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? "category-error" : undefined}
            >
              <option value="">Select an issue category</option>
              {issueCategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="field-error" id="category-error" role="alert">
                {errors.category}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="report-priority">Priority *</label>
            <select
              id="report-priority"
              required
              value={priority}
              onChange={(event) =>
                updateField("priority", event.target.value, setPriority)
              }
              className={errors.priority ? "invalid" : ""}
              aria-invalid={Boolean(errors.priority)}
              aria-describedby={errors.priority ? "priority-error" : undefined}
            >
              <option value="">Select a priority</option>
              {priorities.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {errors.priority && (
              <p className="field-error" id="priority-error" role="alert">
                {errors.priority}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="report-description">
              Description <span className="optional">(Optional)</span>
            </label>
            <textarea
              id="report-description"
              rows={5}
              maxLength={800}
              value={description}
              placeholder="Describe the problem and its location..."
              onChange={(event) =>
                updateField("description", event.target.value, setDescription)
              }
              className={errors.description ? "invalid" : ""}
              aria-invalid={Boolean(errors.description)}
            />
            <div className="input-meta">
              <span>Maximum 800 characters</span>
              <span>{description.length}/800</span>
            </div>
            {errors.description && (
              <p className="field-error" role="alert">
                {errors.description}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="report-photo">Photo</label>

            <div
              className={`photo-upload-field ${
                photo ? "has-photo" : ""
              } ${errors.photo ? "invalid" : ""}`}
            >
              {/* Hidden file input */}
              <input
                id="report-photo"
                type="file"
                className="photo-input-hidden"
                ref={photoInputRef}
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                aria-invalid={Boolean(errors.photo)}
                aria-describedby={
                  errors.photo ? "photo-guidance photo-error" : "photo-guidance"
                }
              />

              {/* Show placeholder when no photo is selected */}
              {!photo ? (
                <label
                  htmlFor="report-photo"
                  className="photo-upload-placeholder"
                >
                  Provide a photo here
                </label>
              ) : (
                /* Show image preview */
                photoPreview && (
                  <div className="image-preview photo-selected">
                    <img
                      src={photoPreview}
                      alt="Preview of selected maintenance issue"
                    />

                    <div>
                      <strong>{photo.name}</strong>

                      <span>{(photo.size / 1024).toFixed(1)} KB</span>

                      <label
                        htmlFor="report-photo"
                        className="photo-change-link"
                      >
                        Change photo
                      </label>

                      <button
                        type="button"
                        className="btn btn-secondary btn-small"
                        onClick={removePhoto}
                      >
                        Remove photo
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>

            <p id="photo-guidance" className="sr-only">
              JPG, PNG, or WebP images. Maximum size 1.5 MB.
            </p>

            {errors.photo && (
              <p className="field-error" id="photo-error" role="alert">
                {errors.photo}
              </p>
            )}
          </div>

          {message && (
            <p className="prototype-note" role="status">
              {message}
            </p>
          )}
        </div>

        <footer className="form-footer">
          <span>Fields marked * are required.</span>
          <div>
            <Link className="btn btn-secondary" to="/reporter/new/buildings">
              <FiArrowLeft aria-hidden="true" /> Back
            </Link>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Submit report"}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}
