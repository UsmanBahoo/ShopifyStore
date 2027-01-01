import { Users, ChevronRight, Clipboard, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  generateCollaboratorRequestCodeRequest,
  getGeneralStoreSettingsRequest,
  revokeCollaboratorRequestCodeRequest,
} from "../../../lib/api";

function SectionCard({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-xl border border-gray-200/80 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export default function SecurityPage() {
  const [storeName, setStoreName] = useState("");
  const [code, setCode] = useState("");
  const [generatedAt, setGeneratedAt] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [status, setStatus] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(false);

  useEffect(() => {
    let active = true;
    getGeneralStoreSettingsRequest()
      .then((settings) => {
        if (!settings.security) {
          throw new Error("Security settings are unavailable.");
        }
        if (active) {
          setStoreName(settings.storeName || "Current store");
          setCode(settings.security.collaboratorRequestCode || "");
          setGeneratedAt(settings.security.collaboratorCodeGeneratedAt || null);
        }
      })
      .catch((error) => {
        if (active) setLoadError(error.message || "Could not load security settings.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const generateCode = async () => {
    setIsUpdating(true);
    setStatus("");
    setStatusIsError(false);
    try {
      const result = await generateCollaboratorRequestCodeRequest();
      setCode(result.collaboratorRequestCode);
      setGeneratedAt(result.generatedAt);
      setStatus("New request code generated.");
    } catch (error) {
      setStatus(error.message || "Could not generate request code.");
      setStatusIsError(true);
    } finally {
      setIsUpdating(false);
    }
  };

  const revokeCode = async () => {
    setIsUpdating(true);
    setStatus("");
    setStatusIsError(false);
    try {
      await revokeCollaboratorRequestCodeRequest();
      setCode("");
      setGeneratedAt(null);
      setConfirmRevoke(false);
      setStatus("Request code revoked.");
    } catch (error) {
      setStatus(error.message || "Could not revoke request code.");
      setStatusIsError(true);
    } finally {
      setIsUpdating(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Request code copied.");
      setStatusIsError(false);
    } catch (error) {
      setStatus(error.message || "Could not copy request code.");
      setStatusIsError(true);
    }
  };

  const generatedAtLabel = generatedAt
    ? new Date(generatedAt).toLocaleString()
    : "";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 text-sm text-gray-700">
        Loading security settings...
      </div>
    );
  }
  if (loadError) {
    return (
      <div role="alert" className="min-h-screen bg-gray-50 p-8 text-sm text-red-600">
        {loadError}
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-gray-50 py-8 px-4">
      <button
        type="button"
        aria-label="Close"
        onClick={() => { window.location.href = "/home"; }}
        className="fixed top-20 right-6 z-20 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50"
      >
        <X size={16} className="text-gray-600" />
      </button>
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center gap-2 px-1">
          <Users className="w-5 h-5 text-gray-900" strokeWidth={1.75} />
          <ChevronRight className="w-4 h-4 text-gray-400" strokeWidth={2} />
          <h1 className="text-base font-semibold text-gray-900">Security</h1>
          <span
            aria-live="polite"
            className={`ml-auto text-xs ${statusIsError ? "text-red-600" : "text-gray-600"}`}
          >
            {status}
          </span>
        </div>

        <SectionCard className="p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-900">User activity logs</p>
              <p className="text-sm text-gray-500 mt-0.5">
                Activity logging is not available in this build.
              </p>
            </div>
            <button
              type="button"
              disabled
              className="border border-gray-300 rounded-md px-4 py-1.5 text-sm font-medium text-gray-500 bg-gray-50 shrink-0 cursor-not-allowed"
            >
              Unavailable
            </button>
          </div>
        </SectionCard>

        <SectionCard>
          <div className="p-4">
            <p className="text-sm font-semibold text-gray-900">Collaborator request code</p>
            <p className="text-sm text-gray-500 mt-0.5 leading-5">
              Generate a code that can be shared with someone requesting collaboration for this
              store. The code does not grant access; collaborator requests and owner approval are
              not implemented.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
              <div>
                <p className="text-sm font-medium text-gray-900">{storeName}</p>
                {generatedAtLabel && (
                  <p className="mt-1 text-xs text-gray-500">Generated {generatedAtLabel}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-2 border border-gray-300 rounded-md px-3 py-1.5 text-sm font-mono font-medium text-gray-900">
                  {code || "No active code"}
                  {code && (
                    <button
                      type="button"
                      aria-label="Copy collaborator request code"
                      onClick={copyCode}
                      className="text-gray-600 hover:text-gray-900"
                    >
                      <Clipboard className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  )}
                </span>
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={generateCode}
                  className="border border-gray-300 rounded-md px-3 py-1.5 text-sm font-medium text-gray-900 hover:bg-gray-50 disabled:opacity-50"
                >
                  {isUpdating ? "Working..." : code ? "Generate new code" : "Generate code"}
                </button>
                <button
                  type="button"
                  aria-label="Revoke collaborator request code"
                  title="Revoke code"
                  disabled={isUpdating || !code}
                  onClick={() => setConfirmRevoke(true)}
                  className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4 text-gray-700" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 border-t border-gray-200 rounded-b-xl px-4 py-3">
            <p className="text-sm text-gray-500 leading-5">
              This code is only a request reference. It cannot be used to sign in or change the
              permissions of any user.
            </p>
          </div>
        </SectionCard>
      </div>

      {confirmRevoke && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setConfirmRevoke(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="revoke-code-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h2 id="revoke-code-title" className="text-lg font-semibold text-gray-900">
              Revoke request code?
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              The current code will no longer be shown for this store.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmRevoke(false)}
                className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isUpdating}
                onClick={revokeCode}
                className="rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                Revoke code
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
