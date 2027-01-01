const validateCreateTheme = (body) => {
  const errors = [];
  if (!body || typeof body.name !== "string" || body.name.trim().length < 2) {
    errors.push("name must be at least 2 chars");
  } else if (body.name.trim().length > 80) {
    errors.push("name must be at most 80 chars");
  }
  if (body?.slug !== undefined && typeof body.slug !== "string") {
    errors.push("slug must be a string");
  }
  if (body?.description !== undefined && typeof body.description !== "string") {
    errors.push("description must be a string");
  }
  if (body?.starter !== undefined && typeof body.starter !== "boolean") {
    errors.push("starter must be a boolean");
  }
  return errors;
};

const validateGenerate = (body) =>
  !body || typeof body.prompt !== "string" || body.prompt.trim().length < 3
    ? ["prompt must be at least 3 chars"]
    : body.prompt.length > 500
      ? ["prompt must be at most 500 chars"]
      : [];

const validateSaveFile = (body) => {
  if (!body || typeof body.content !== "string") {
    return ["content must be a string"];
  }
  if (Buffer.byteLength(body.content, "utf8") > 5 * 1024 * 1024) {
    return ["content must be at most 5MB"];
  }
  return [];
};

const validatePreview = (body) => {
  const errors = [];
  const previewablePath =
    typeof body?.path === "string" &&
    /^(templates\/[a-zA-Z0-9_.-]+\.json|sections\/[a-zA-Z0-9_-]+-group\.json|config\/settings_data\.json)$/.test(
      body.path,
    );
  if (!previewablePath) {
    errors.push("path must identify a JSON template, section group, or theme settings file");
  }
  if (typeof body?.content !== "string") {
    errors.push("content must be a string");
  } else if (Buffer.byteLength(body.content, "utf8") > 5 * 1024 * 1024) {
    errors.push("content must be at most 5MB");
  } else {
    try {
      const parsed = JSON.parse(body.content);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        errors.push("content must be a JSON object");
      }
    } catch {
      errors.push("content must be valid JSON");
    }
  }
  return errors;
};

const pickUpdatable = (body) => {
  const data = {};
  if (body && typeof body.name === "string") data.name = body.name.trim();
  if (body && typeof body.description === "string") data.description = body.description;
  if (body && body.settings && typeof body.settings === "object" && !Array.isArray(body.settings)) {
    data.settings = body.settings;
  }
  return data;
};

module.exports = {
  pickUpdatable,
  validateCreateTheme,
  validateGenerate,
  validatePreview,
  validateSaveFile,
};
