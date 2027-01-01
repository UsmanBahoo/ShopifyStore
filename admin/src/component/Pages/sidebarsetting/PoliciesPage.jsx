import {
  BookOpen,
  Plus,
  Undo2,
  Lock,
  FileBadge2,
  Truck,
  Contact,
  Mail,
  ChevronRight,
  X,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  getGeneralStoreSettingsRequest,
  updateGeneralStoreSettingsRequest,
} from "../../../lib/api";

const WRITTEN_POLICIES = [
  { key: "returnRefund", label: "Return and refund policy", icon: Undo2 },
  { key: "privacy", label: "Privacy policy", icon: Lock },
  { key: "terms", label: "Terms of service", icon: FileBadge2 },
  { key: "shipping", label: "Shipping policy", icon: Truck },
  { key: "contact", label: "Contact information", icon: Contact },
  { key: "legalNotice", label: "Legal notice", icon: Mail },
];

const EMPTY_POLICIES = {
  written: {
    returnRefund: "",
    privacy: "",
    terms: "",
    shipping: "",
    contact: "",
    legalNotice: "",
  },
  defaultRules: "",
  additionalRules: [],
};

export default function PoliciesPage() {
  const [policies, setPolicies] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editorError, setEditorError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!settings.policies) {
          throw new Error("Policy drafts are unavailable.");
        }
        if (active) {
          setPolicies({
            ...EMPTY_POLICIES,
            ...settings.policies,
            written: { ...EMPTY_POLICIES.written, ...settings.policies.written },
            additionalRules: settings.policies.additionalRules || [],
          });
        }
      })
      .catch((error) => {
        if (active) setLoadError(error.message || "Could not load policy drafts.");
      });
    return () => {
      active = false;
    };
  }, []);

  const savePolicies = async () => {
    setIsSaving(true);
    setSaveStatus("Saving...");
    try {
      const saved = await updateGeneralStoreSettingsRequest({
        policies: {
          written: policies.written,
          defaultRules: policies.defaultRules,
          additionalRules: policies.additionalRules,
        },
      });
      if (!saved.policies) {
        throw new Error("The server did not return the saved policy drafts.");
      }
      setPolicies({
        ...EMPTY_POLICIES,
        ...saved.policies,
        written: { ...EMPTY_POLICIES.written, ...saved.policies.written },
        additionalRules: saved.policies.additionalRules || [],
      });
      setSaveStatus("Saved");
    } catch (error) {
      setSaveStatus(error.message || "Could not save policy drafts.");
    } finally {
      setIsSaving(false);
    }
  };

  const openPolicyEditor = (policy) => {
    setEditing({
      kind: "written",
      key: policy.key,
      title: policy.label,
      content: policies.written[policy.key],
    });
    setEditorError("");
  };

  const closeEditor = () => {
    setEditing(null);
    setEditorError("");
  };

  const commitEditor = () => {
    if (editing.kind === "written") {
      setPolicies((current) => ({
        ...current,
        written: { ...current.written, [editing.key]: editing.content },
      }));
    } else if (editing.kind === "defaultRules") {
      setPolicies((current) => ({ ...current, defaultRules: editing.content }));
    } else {
      const title = editing.title.trim();
      if (!title) {
        setEditorError("Enter a rule name.");
        return;
      }
      if (
        policies.additionalRules.some(
          (rule, index) =>
            index !== editing.index && rule.title.toLowerCase() === title.toLowerCase(),
        )
      ) {
        setEditorError("A rule with that name already exists.");
        return;
      }

      const nextRule = { title, content: editing.content };
      setPolicies((current) => {
        const additionalRules = [...current.additionalRules];
        if (editing.index === null) additionalRules.push(nextRule);
        else additionalRules[editing.index] = nextRule;
        return { ...current, additionalRules };
      });
    }
    setSaveStatus("");
    closeEditor();
  };

  const statusIsError =
    Boolean(saveStatus) && saveStatus !== "Saved" && saveStatus !== "Saving...";

  if (!policies) {
    return (
      <div className="min-h-screen bg-gray-100 p-6 text-sm text-gray-700">
        {loadError || "Loading policy drafts..."}
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-gray-100 p-6">
      <button
        type="button"
        aria-label="Close"
        onClick={() => { window.location.href = "/home"; }}
        className="fixed top-20 right-6 z-20 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
      >
        <X size={16} className="text-gray-600" />
      </button>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-gray-900" />
          <h1 className="text-xl font-semibold text-gray-900">Policies</h1>
          <span
            aria-live="polite"
            className={`ml-auto text-xs ${statusIsError ? "text-red-600" : "text-gray-500"}`}
          >
            {saveStatus}
          </span>
        </div>

        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          These are private drafts saved to this store only. They are not legal advice, are not
          published to your storefront, and do not change checkout or return handling.
        </div>

        <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">
            Return and cancellation rules
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Draft conditions and fees for return and cancellation requests.
          </p>

          <button
            type="button"
            onClick={() => {
              setEditing({
                kind: "defaultRules",
                title: "Default return and cancellation rules",
                content: policies.defaultRules,
              });
              setEditorError("");
            }}
            className="w-full flex items-center justify-between border border-gray-200 rounded-lg px-4 py-3 text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors mb-3"
          >
            <span>Default rules</span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-600 bg-gray-100 rounded-full px-2.5 py-1">
                {policies.defaultRules.trim() ? "Draft available" : "No draft"}
              </span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </button>

          {policies.additionalRules.map((rule, index) => (
            <div
              key={`${rule.title}-${index}`}
              className="mb-2 flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-3"
            >
              <button
                type="button"
                onClick={() => {
                  setEditing({
                    kind: "rule",
                    index,
                    title: rule.title,
                    content: rule.content,
                  });
                  setEditorError("");
                }}
                className="min-w-0 flex-1 text-left text-sm font-medium text-blue-600 hover:underline"
              >
                {rule.title}
              </button>
              <button
                type="button"
                aria-label={`Remove ${rule.title}`}
                disabled={isSaving}
                onClick={() => {
                  setPolicies((current) => ({
                    ...current,
                    additionalRules: current.additionalRules.filter(
                      (_, ruleIndex) => ruleIndex !== index,
                    ),
                  }));
                  setSaveStatus("");
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => {
              setEditing({ kind: "rule", index: null, title: "", content: "" });
              setEditorError("");
            }}
            className="w-full flex items-center gap-2 border border-gray-200 rounded-lg px-4 py-3 text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add rule
          </button>
        </section>

        <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">Written policy drafts</h2>
          <p className="text-sm text-gray-500 mb-4">
            Add your own text. Nothing here is automatically generated or published.
          </p>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {WRITTEN_POLICIES.map(({ key, label, icon: Icon }, index) => (
              <button
                type="button"
                key={key}
                onClick={() => openPolicyEditor({ key, label })}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50 transition-colors ${
                  index !== WRITTEN_POLICIES.length - 1 ? "border-b border-gray-200" : ""
                }`}
              >
                <Icon className="w-4 h-4 text-gray-700 shrink-0" />
                <span className="font-medium text-blue-600 flex-1 text-left">{label}</span>
                <span className="text-xs font-medium text-gray-600 bg-gray-100 rounded-full px-2.5 py-1">
                  {policies.written[key].trim() ? "Draft" : "No draft"}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            ))}
          </div>
        </section>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={savePolicies}
            disabled={isSaving}
            className="rounded-full bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-black disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save policies"}
          </button>
        </div>

        {editing && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-8"
            onClick={closeEditor}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="policy-editor-title"
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 id="policy-editor-title" className="text-lg font-semibold text-gray-900">
                  {editing.title || "Add policy rule"}
                </h2>
                <button
                  type="button"
                  aria-label="Close editor"
                  onClick={closeEditor}
                  className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {editing.kind === "rule" && (
                <label className="mt-4 block text-sm font-medium text-gray-700">
                  Rule name
                  <input
                    type="text"
                    value={editing.title}
                    maxLength={100}
                    onChange={(event) =>
                      setEditing((current) => ({ ...current, title: event.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                  />
                </label>
              )}

              <label className="mt-4 block text-sm font-medium text-gray-700">
                Draft text
                <textarea
                  value={editing.content}
                  maxLength={editing.kind === "rule" ? 5000 : 50000}
                  rows={12}
                  onChange={(event) =>
                    setEditing((current) => ({ ...current, content: event.target.value }))
                  }
                  className="mt-1 w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  placeholder="Enter your own draft text..."
                />
              </label>

              {editorError && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                  {editorError}
                </p>
              )}
              <p className="mt-2 text-xs text-gray-500">
                Done keeps this in the editor until you click Save policies.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={commitEditor}
                  className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-black"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
