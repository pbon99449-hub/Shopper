import { useToast } from "../../context/ToastContext";
import { CloseIcon } from "./Icons";

export default function Toast() {
  const { toast, hideToast } = useToast();

  if (!toast) return null;

  const isSuccess = toast.type === "success";

  return (
    <div className="fixed bottom-6 right-6 z-[100] animate-fade-up">
      <div
        className={`flex items-center gap-3 rounded-2xl border px-5 py-4 shadow-premium backdrop-blur-xl ${
          isSuccess
            ? "border-emerald-200 bg-emerald-50/95 text-emerald-800"
            : "border-red-200 bg-red-50/95 text-red-800"
        }`}
      >
        <span
          className={`inline-flex h-3 w-3 rounded-full ${
            isSuccess ? "bg-emerald-500" : "bg-red-500"
          }`}
          aria-hidden="true"
        />
        <p className="text-sm font-semibold">{toast.message}</p>
        <button
          type="button"
          onClick={hideToast}
          className="ml-2 rounded-full p-1 transition hover:bg-black/5"
          aria-label="Close toast"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
