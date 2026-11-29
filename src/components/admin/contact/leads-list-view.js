"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import {
  Search,
  Inbox,
  Mail,
  Phone,
  Eye,
  MessageSquare,
  Trash2,
  Building,
  MoreHorizontal,
  X,
} from "lucide-react";
import { deleteLeadAction } from "@/api/contacts/admin/delete-lead";
import { LeadDetailModal } from "./lead-detail-modal";
import { toast } from "sonner";

function formatAge(dateInput) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "Just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInSeconds / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return "1 day ago";
  return `${diffInDays} days`;
}

function formatShortDate(dateInput) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function LeadsListView({ initialLeads = [] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [leads, setLeads] = useState(initialLeads);
  const [selectedLead, setSelectedLead] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuRef = useRef(null);

  // Close overflow menu on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter leads by search query (matches ID, name, company, email, phone, product, message)
  const filteredLeads = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return leads;
    return leads.filter((lead) => {
      return (
        lead.id?.toLowerCase().includes(q) ||
        lead.name?.toLowerCase().includes(q) ||
        lead.company?.toLowerCase().includes(q) ||
        lead.email?.toLowerCase().includes(q) ||
        lead.phone?.toLowerCase().includes(q) ||
        lead.product?.toLowerCase().includes(q) ||
        lead.message?.toLowerCase().includes(q)
      );
    });
  }, [leads, searchQuery]);

  const handleDelete = async (leadId, buyerName, e) => {
    e?.stopPropagation();
    const confirmed = window.confirm(
      `Are you sure you want to delete the enquiry from "${buyerName}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(leadId);
    try {
      const res = await deleteLeadAction(leadId);
      if (res.success) {
        setLeads((prev) => prev.filter((l) => l.id !== leadId));
        toast.success(`Enquiry from "${buyerName}" deleted.`);
      } else {
        toast.error(res.error || "Failed to delete enquiry.");
      }
    } catch {
      toast.error("Failed to delete enquiry.");
    } finally {
      setDeletingId(null);
      setOpenMenuId(null);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
  };

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
          Leads and quotation enquiries
        </h1>
      </div>

      {/* Counter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
        <p className="text-xs sm:text-sm text-[#687080]">
          Total Enquiries:{" "}
          <span className="font-semibold text-[#111111]">
            {filteredLeads.length}
            {searchQuery && leads.length !== filteredLeads.length ? ` of ${leads.length}` : ""}
          </span>
        </p>

        {/* Search Field */}
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, company, ID"
            className="w-full rounded-xl border border-[#D9DCD1] bg-white px-3 py-2 pl-9 text-xs text-[#111111] placeholder:text-[#687080] focus:border-[#650510] focus:outline-none transition-colors shadow-2xs"
          />
          <Search className="absolute left-3 top-2.5 size-3.5 text-[#687080]" />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-2.5 p-0.5 text-[#687080] hover:text-[#111111] cursor-pointer"
              title="Clear search"
            >
              <X className="size-3" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="rounded-2xl border border-[#D9DCD1] bg-[#F7F8F4] shadow-2xs overflow-hidden">
        {filteredLeads.length === 0 ? (
          /* Empty State */
          <div className="py-16 px-4 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#E7E9E0]/50 text-[#687080]">
              <Inbox className="size-6" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-[#111111]">
              {leads.length === 0 ? "No enquiries yet" : "No matching enquiries"}
            </h3>
            <p className="mt-1 text-xs text-[#687080] max-w-sm mx-auto">
              {leads.length === 0
                ? "Customer enquiries submitted through the contact or quote forms will appear here."
                : "No leads matched your current search or filter."}
            </p>
            {(searchQuery) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D9DCD1] bg-white text-xs font-semibold text-[#111111] hover:bg-[#F1F2EA] transition-colors cursor-pointer shadow-2xs"
              >
                <span>Clear search</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto min-h-[260px]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D9DCD1] text-xs font-medium text-[#687080] bg-[#F7F8F4]">
                    <th scope="col" className="py-3 px-6 font-medium">
                      Buyer
                    </th>
                    <th scope="col" className="py-3 px-4 font-medium">
                      Requirement
                    </th>
                    <th scope="col" className="py-3 px-4 font-medium">
                      Received
                    </th>
                    <th scope="col" className="py-3 px-6 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E9E0]">
                  {filteredLeads.map((lead) => {
                    const age = formatAge(lead.createdAt);
                    const shortDate = formatShortDate(lead.createdAt);
                    const cleanPhone = (lead.phone || "").replace(/[^0-9+]/g, "");
                    const whatsappNumber = cleanPhone.replace(/[^0-9]/g, "");
                    const isMenuOpen = openMenuId === lead.id;

                    const mailtoHref = `mailto:${lead.email}?subject=${encodeURIComponent(
                      `Quotation Response — ${lead.product || "United RubCork"}`
                    )}`;

                    return (
                      <tr
                        key={lead.id}
                        onClick={() => setSelectedLead(lead)}
                        className="group hover:bg-white transition-colors duration-150 cursor-pointer"
                      >
                        {/* 1. Buyer & Company & ID */}
                        <td className="py-4 px-6 align-top">
                          <div className="space-y-0.5">
                            <span className="block font-bold text-xs sm:text-sm text-[#111111] group-hover:text-[#650510] transition-colors truncate max-w-xs">
                              {lead.name || "Buyer Enquiry"}
                            </span>
                            <span className="block text-xs text-[#687080] truncate max-w-xs">
                              {lead.company || "Direct Individual"}
                            </span>
                            <span className="block text-[11px] text-[#888888] font-mono">
                              {lead.id}
                            </span>
                          </div>
                        </td>

                        {/* 2. Requirement */}
                        <td className="py-4 px-4 align-top max-w-lg">
                          <div className="space-y-0.5">
                            <span className="block font-bold text-xs sm:text-sm text-[#111111] truncate max-w-md">
                              {lead.product || "General Requirement"}
                            </span>
                            <span className="block text-xs text-[#687080] line-clamp-1 max-w-md">
                              {lead.message || "—"}
                            </span>
                          </div>
                        </td>

                        {/* 3. Received Date & Age */}
                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          <div className="space-y-0.5">
                            <span className="block font-medium text-xs sm:text-sm text-[#111111]">
                              {age}
                            </span>
                            <span className="block text-xs text-[#687080]">
                              {shortDate}
                            </span>
                          </div>
                        </td>

                        {/* 4. Actions */}
                        <td className="py-4 px-6 align-top text-right whitespace-nowrap">
                          <div
                            className="inline-flex items-center justify-end gap-1.5 relative"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {/* View Details Button */}
                            <button
                              type="button"
                              onClick={() => setSelectedLead(lead)}
                              className="size-8 rounded-lg border border-[#D9DCD1] bg-white hover:bg-[#F1F2EA] flex items-center justify-center text-[#687080] hover:text-[#111111] shadow-2xs transition-colors cursor-pointer"
                              title="View details"
                              aria-label="View details"
                            >
                              <Eye className="size-4" />
                            </button>

                            {/* Main Action: Reply */}
                            <a
                              href={mailtoHref}
                              className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg border border-[#D9DCD1] bg-white hover:bg-[#F1F2EA] text-xs font-semibold text-[#111111] shadow-2xs transition-colors"
                              title="Reply by email"
                            >
                              <Mail className="size-3.5 text-[#687080]" />
                              <span>Reply</span>
                            </a>

                            {/* Overflow Menu (⋯) */}
                            <div className="relative" ref={isMenuOpen ? menuRef : null}>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenMenuId(isMenuOpen ? null : lead.id);
                                }}
                                className="size-8 rounded-lg border border-[#D9DCD1] bg-white hover:bg-[#F1F2EA] flex items-center justify-center text-[#687080] hover:text-[#111111] shadow-2xs transition-colors cursor-pointer"
                                title="More actions"
                                aria-label="More actions"
                              >
                                <MoreHorizontal className="size-4" />
                              </button>

                              {isMenuOpen && (
                                <div className="absolute right-0 top-full mt-1.5 w-44 rounded-xl border border-[#D9DCD1] bg-white shadow-xl z-30 py-1.5 animate-in fade-in zoom-in-95 duration-100 text-left">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedLead(lead);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#111111] hover:bg-[#F7F8F4] transition-colors cursor-pointer text-left"
                                  >
                                    <Eye className="size-3.5 text-[#687080]" />
                                    <span>View details</span>
                                  </button>

                                  {cleanPhone && (
                                    <a
                                      href={`tel:${cleanPhone}`}
                                      className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#111111] hover:bg-[#F7F8F4] transition-colors"
                                      onClick={() => setOpenMenuId(null)}
                                    >
                                      <Phone className="size-3.5 text-[#687080]" />
                                      <span>Call buyer</span>
                                    </a>
                                  )}

                                  {whatsappNumber && (
                                    <a
                                      href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                                        `Hello ${lead.name || "there"}, following up on your enquiry (${lead.id}) with United RubCork.`
                                      )}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-50 transition-colors"
                                      onClick={() => setOpenMenuId(null)}
                                    >
                                      <MessageSquare className="size-3.5 text-emerald-600" />
                                      <span>Chat on WhatsApp</span>
                                    </a>
                                  )}

                                  <button
                                    type="button"
                                    onClick={(e) => handleDelete(lead.id, lead.name, e)}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer border-t border-[#E7E9E0] mt-1"
                                  >
                                    <Trash2 className="size-3.5 text-red-600" />
                                    <span>Delete enquiry</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card-Based Layout */}
            <div className="sm:hidden divide-y divide-[#E7E9E0]">
              {filteredLeads.map((lead) => {
                const age = formatAge(lead.createdAt);
                const shortDate = formatShortDate(lead.createdAt);
                const cleanPhone = (lead.phone || "").replace(/[^0-9+]/g, "");
                const whatsappNumber = cleanPhone.replace(/[^0-9]/g, "");
                const isMenuOpen = openMenuId === lead.id;

                const mailtoHref = `mailto:${lead.email}?subject=${encodeURIComponent(
                  `Quotation Response — ${lead.product || "United RubCork"}`
                )}`;

                return (
                  <div
                    key={lead.id}
                    onClick={() => setSelectedLead(lead)}
                    className="p-4 space-y-3 hover:bg-white transition-colors cursor-pointer"
                  >
                    {/* Top Row: Buyer Name & Date */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-sm text-[#111111]">
                          {lead.name || "Buyer Enquiry"}
                        </h3>
                        <p className="text-xs text-[#687080]">
                          {lead.company || "Direct Individual"}
                        </p>
                        <p className="text-[11px] text-[#888888] font-mono mt-0.5">
                          {lead.id}
                        </p>
                      </div>

                      <div className="text-right text-xs shrink-0">
                        <span className="font-medium text-[#111111] block">{age}</span>
                        <span className="text-[#687080] text-[11px] block">{shortDate}</span>
                      </div>
                    </div>

                    {/* Middle Row: Requirement */}
                    <div className="rounded-xl bg-white p-3 border border-[#E7E9E0] text-xs space-y-0.5">
                      <span className="font-bold text-[#111111] block">
                        {lead.product || "General Requirement"}
                      </span>
                      <p className="text-[#687080] line-clamp-2">
                        {lead.message || "—"}
                      </p>
                    </div>

                    {/* Bottom Row: Received Age & Action Buttons */}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-[#687080]">
                        <strong className="font-medium text-[#111111]">{age}</strong> · {shortDate}
                      </span>

                      <div
                        className="flex items-center gap-1.5 relative"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* View Details Button */}
                        <button
                          type="button"
                          onClick={() => setSelectedLead(lead)}
                          className="size-8 rounded-lg border border-[#D9DCD1] bg-white hover:bg-[#F1F2EA] flex items-center justify-center text-[#687080] hover:text-[#111111] shadow-2xs transition-colors cursor-pointer"
                          title="View details"
                          aria-label="View details"
                        >
                          <Eye className="size-4" />
                        </button>

                        <a
                          href={mailtoHref}
                          className="h-8 px-3 rounded-lg border border-[#D9DCD1] bg-white text-xs font-semibold text-[#111111] inline-flex items-center gap-1 shadow-2xs"
                        >
                          <Mail className="size-3.5 text-[#687080]" />
                          <span>Reply</span>
                        </a>

                        <div className="relative" ref={isMenuOpen ? menuRef : null}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(isMenuOpen ? null : lead.id);
                            }}
                            className="size-8 rounded-lg border border-[#D9DCD1] bg-white flex items-center justify-center text-[#687080]"
                          >
                            <MoreHorizontal className="size-4" />
                          </button>

                          {isMenuOpen && (
                            <div className="absolute right-0 bottom-full mb-1.5 w-44 rounded-xl border border-[#D9DCD1] bg-white shadow-xl z-30 py-1.5 text-left">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedLead(lead);
                                  setOpenMenuId(null);
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#111111] hover:bg-[#F7F8F4] transition-colors cursor-pointer text-left"
                              >
                                <Eye className="size-3.5 text-[#687080]" />
                                <span>View details</span>
                              </button>
                              {cleanPhone && (
                                <a
                                  href={`tel:${cleanPhone}`}
                                  className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#111111]"
                                  onClick={() => setOpenMenuId(null)}
                                >
                                  <Phone className="size-3.5 text-[#687080]" />
                                  <span>Call buyer</span>
                                </a>
                              )}

                              {whatsappNumber && (
                                <a
                                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                                    `Hello ${lead.name || "there"}, following up on your enquiry (${lead.id}) with United RubCork.`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-emerald-800"
                                  onClick={() => setOpenMenuId(null)}
                                >
                                  <MessageSquare className="size-3.5 text-emerald-600" />
                                  <span>WhatsApp</span>
                                </a>
                              )}

                              <button
                                type="button"
                                onClick={(e) => handleDelete(lead.id, lead.name, e)}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-700 border-t border-[#E7E9E0] mt-1"
                              >
                                <Trash2 className="size-3.5 text-red-600" />
                                <span>Delete enquiry</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Selected Lead Modal */}
      {selectedLead && (
        <LeadDetailModal
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onUpdate={(updatedLead) => {
            setLeads((prev) =>
              prev.map((l) => (l.id === updatedLead.id ? updatedLead : l))
            );
            setSelectedLead(updatedLead);
          }}
        />
      )}
    </div>
  );
}
