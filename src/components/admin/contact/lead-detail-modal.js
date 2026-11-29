"use client";

import { useState, useEffect, useRef } from "react";
import {
  X,
  Phone,
  Send,
  MessageSquare,
  Copy,
  Check,
  Plus,
} from "lucide-react";
import { addLeadNoteAction } from "@/api/contacts/admin/update-lead";
import { toast } from "sonner";

function formatRelativeTime(dateInput) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return "1 day ago";
  if (diffInDays < 30) return `${diffInDays} days ago`;
  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths === 1) return "1 month ago";
  return `${diffInMonths} months ago`;
}

function formatSubmissionDate(dateInput) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";
  const formatted = date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
  const time = date
    .toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .toLowerCase();
  return `${formatted}, ${time}`;
}

export function LeadDetailModal({ lead, onClose, onUpdate }) {
  const [copiedField, setCopiedField] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const modalRef = useRef(null);

  // Esc key closes modal
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Prevent background scroll
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  if (!lead) return null;

  const handleCopy = async (text, field) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
      toast.success(`${field} copied to clipboard`);
    } catch {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    setIsAddingNote(true);
    try {
      const res = await addLeadNoteAction(lead.id, noteText);
      if (res.success && res.lead) {
        setNoteText("");
        toast.success("Internal note added.");
        onUpdate?.(res.lead);
      } else {
        toast.error(res.error || "Failed to save note.");
      }
    } catch {
      toast.error("Failed to save note.");
    } finally {
      setIsAddingNote(false);
    }
  };

  // Determine buyer title
  const isSelfBrandName =
    lead.name &&
    /united\s*rub\s*cork/i.test(lead.name.trim());
  const buyerTitle = isSelfBrandName
    ? (lead.company && !/united\s*rub\s*cork/i.test(lead.company.trim())
        ? lead.company
        : "Buyer Enquiry")
    : (lead.name || lead.company || "Enquiry Details");

  const cleanPhone = (lead.phone || "").replace(/[^0-9+]/g, "");
  const whatsappNumber = cleanPhone.replace(/[^0-9]/g, "");

  const mailtoHref = `mailto:${lead.email}?subject=${encodeURIComponent(
    `Quotation Response — ${lead.product || "United RubCork"}`
  )}&body=${encodeURIComponent(
    `Dear ${lead.name || "Customer"},\n\nThank you for reaching out to United RubCork regarding your requirement for ${lead.product || "industrial cork solutions"}.\n\n`
  )}`;

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hello ${buyerTitle}, following up on your enquiry (Ref: ${lead.id}) with United RubCork for ${lead.product || "industrial cork materials"}.`
  )}`;

  const submissionDateFormatted = formatSubmissionDate(lead.createdAt);
  const relativeTime = formatRelativeTime(lead.createdAt);
  const methodLabel = lead.submissionMethod === "whatsapp" ? "via WhatsApp" : "via email";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-xl h-full sm:h-auto sm:max-h-[90vh] rounded-t-3xl sm:rounded-3xl border border-[#D9DCD1] bg-white shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="border-b border-[#E7E9E0] bg-[#F7F8F4]/80 backdrop-blur-md px-6 py-4.5 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              {/* Enquiry ID with Copy Button */}
              <div className="flex items-center gap-2 text-xs text-[#687080]">
                <span>Enquiry {lead.id}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(lead.id, "Enquiry ID")}
                  title="Copy enquiry ID"
                  aria-label="Copy enquiry ID"
                  className="p-1 rounded-md text-[#687080] hover:text-[#111111] hover:bg-white/80 transition-colors cursor-pointer"
                >
                  {copiedField === "Enquiry ID" ? (
                    <Check className="size-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>

              {/* Title: Buyer Name */}
              <h2
                id="lead-modal-title"
                className="text-xl font-bold tracking-tight text-[#111111] sm:text-2xl"
              >
                {buyerTitle}
              </h2>

              {/* Date + Relative Time + Method */}
              <p className="text-xs text-[#687080]">
                {submissionDateFormatted}
                {relativeTime ? ` (${relativeTime})` : ""} · {methodLabel}
              </p>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="size-8 rounded-full border border-[#D9DCD1] bg-white hover:bg-[#F1F2EA] flex items-center justify-center text-[#687080] hover:text-[#111111] transition-colors cursor-pointer shrink-0"
              aria-label="Close modal"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {/* Card 1: Interested Product & Requirements (Top Priority) */}
          <div className="rounded-2xl border border-[#E7E9E0] bg-[#F7F8F4] p-5 space-y-3.5 shadow-2xs">
            <div>
              <span className="text-xs font-medium text-[#687080] block">
                Interested product
              </span>
              <p className="mt-1 text-sm sm:text-base font-bold text-[#111111]">
                {lead.product || "General Industrial Inquiry"}
              </p>
            </div>

            <div className="pt-3 border-t border-[#E7E9E0]">
              <span className="text-xs font-medium text-[#687080] block">
                Requirement
              </span>
              <p className="mt-1 text-xs sm:text-sm text-[#222222] leading-relaxed whitespace-pre-wrap font-normal">
                {lead.message || "No additional specifications provided."}
              </p>
            </div>
          </div>

          {/* Card 2: Contact Information */}
          <div className="rounded-2xl border border-[#E7E9E0] bg-[#F7F8F4] p-5 divide-y divide-[#E7E9E0] shadow-2xs text-xs sm:text-sm">
            {/* Company */}
            <div className="pb-3 flex items-center justify-between gap-3">
              <span className="text-[#687080] font-medium">Company</span>
              <span className="text-[#111111] font-semibold text-right max-w-[65%] truncate">
                {lead.company || "Not provided"}
              </span>
            </div>

            {/* Email with Copy */}
            <div className="py-3 flex items-center justify-between gap-3">
              <span className="text-[#687080] font-medium">Email</span>
              <div className="flex items-center gap-1.5 max-w-[70%]">
                <a
                  href={`mailto:${lead.email}`}
                  className="text-[#111111] font-medium hover:text-[#650510] hover:underline truncate"
                >
                  {lead.email}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(lead.email, "Email")}
                  title="Copy email"
                  aria-label="Copy email"
                  className="p-1 rounded-md text-[#687080] hover:text-[#111111] hover:bg-white transition-colors cursor-pointer shrink-0"
                >
                  {copiedField === "Email" ? (
                    <Check className="size-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Phone with Copy */}
            <div className="pt-3 flex items-center justify-between gap-3">
              <span className="text-[#687080] font-medium">Phone</span>
              <div className="flex items-center gap-1.5">
                {lead.phone ? (
                  <>
                    <a
                      href={`tel:${cleanPhone}`}
                      className="text-[#111111] font-medium hover:text-[#650510] hover:underline"
                    >
                      {lead.phone}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(lead.phone, "Phone")}
                      title="Copy phone"
                      aria-label="Copy phone"
                      className="p-1 rounded-md text-[#687080] hover:text-[#111111] hover:bg-white transition-colors cursor-pointer shrink-0"
                    >
                      {copiedField === "Phone" ? (
                        <Check className="size-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </>
                ) : (
                  <span className="text-[#687080]">Not provided</span>
                )}
              </div>
            </div>
          </div>

          {/* Optional Internal Notes Toggle */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowNotes(!showNotes)}
              className="text-xs font-semibold text-[#687080] hover:text-[#111111] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>{showNotes ? "Hide internal notes" : `Internal notes (${(lead.notes || []).length})`}</span>
            </button>

            {showNotes && (
              <div className="mt-3 rounded-2xl border border-[#E7E9E0] bg-[#F7F8F4] p-4 space-y-3">
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add an internal follow-up note..."
                    className="flex-1 rounded-xl border border-[#D9DCD1] bg-white px-3 py-1.5 text-xs text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#650510]"
                  />
                  <button
                    type="submit"
                    disabled={isAddingNote || !noteText.trim()}
                    className="px-3 py-1.5 rounded-xl bg-[#650510] text-white text-xs font-semibold hover:bg-[#4f040c] transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    Add
                  </button>
                </form>

                {lead.notes && lead.notes.length > 0 ? (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {lead.notes.map((n) => (
                      <div key={n.id} className="text-xs bg-white p-2.5 rounded-xl border border-[#E7E9E0]">
                        <p className="text-[#111111]">{n.text}</p>
                        <span className="text-[10px] text-[#687080] block mt-1">
                          {new Date(n.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#687080]">No internal notes yet.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Fixed Bottom Action Bar */}
        <div className="border-t border-[#E7E9E0] bg-white/95 backdrop-blur-md p-4 sm:px-6 sm:py-3.5 shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {cleanPhone ? (
            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex flex-1 items-center justify-center gap-2 h-10 px-4 rounded-xl border border-[#D9DCD1] bg-white text-[#111111] text-xs sm:text-sm font-semibold shadow-xs hover:bg-[#F7F8F4] hover:border-[#687080] transition-colors cursor-pointer"
            >
              <Phone className="size-4 text-[#687080]" />
              <span>Call</span>
            </a>
          ) : null}

          {whatsappNumber ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 h-10 px-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs sm:text-sm font-semibold shadow-xs hover:bg-emerald-100 hover:border-emerald-300 transition-colors cursor-pointer"
            >
              <MessageSquare className="size-4 text-emerald-600" />
              <span>WhatsApp</span>
            </a>
          ) : null}

          <a
            href={mailtoHref}
            className="inline-flex flex-1 items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#650510] text-white text-xs sm:text-sm font-semibold shadow-xs hover:bg-[#4f040c] transition-colors cursor-pointer"
          >
            <Send className="size-4 text-white" />
            <span>Reply by email</span>
          </a>
        </div>
      </div>
    </div>
  );
}
