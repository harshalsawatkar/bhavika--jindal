"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Phone,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useWalkWithMe } from "@/context/WalkWithMeContext";
import { useFeedback } from "@/context/FeedbackContext";

export function TrustedContactsView() {
  const { profile, contacts, addContact, updateContact, removeContact } =
    useWalkWithMe();
  const { openConfirm } = useFeedback();

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("Friend");
  const [phone, setPhone] = useState("");
  const [isGuardian, setIsGuardian] = useState(profile.pathway === "school");
  const [isDefault, setIsDefault] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    addContact({
      name: name.trim(),
      relationship: relationship.trim() || "Trusted Contact",
      phone: phone.trim(),
      isGuardian,
      isDefault,
    });
    setName("");
    setPhone("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-4 px-4 pb-28 pt-4">
      {/* Editorial Header */}
      <div className="flex items-end justify-between px-1">
        <div>
          <p className="font-display text-[10px] font-extrabold uppercase tracking-widest text-[#FF5200]">
            Safety Circle
          </p>
          <h2 className="font-serif-editorial text-[28px] leading-none text-[#14171F]">
            Trusted <span className="italic">contacts</span>
          </h2>
        </div>
        <motion.button
          whileTap={{ scale: 0.92 }}
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="flex items-center gap-1.5 rounded-full bg-[#FC8019] px-3.5 py-2 font-display text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(252,128,25,0.3)]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Contact
        </motion.button>
      </div>

      {/* Spring-Animated Add Form */}
      <AnimatePresence>
        {showAdd && (
          <motion.form
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            onSubmit={handleAdd}
            className="ios-card space-y-3 p-4 ring-2 ring-[#FC8019]/30"
          >
            <div className="flex items-center gap-2 text-[#FF5200]">
              <UserPlus className="h-4 w-4" />
              <p className="font-display text-sm font-extrabold">
                Add Trusted Companion
              </p>
            </div>

            <div className="divide-y divide-black/[0.06] overflow-hidden rounded-2xl bg-[#F4F5F7]">
              <input
                type="text"
                required
                placeholder="Full Name (e.g., Samaira Verma)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-transparent px-3.5 py-2.5 font-display text-sm font-bold text-[#14171F] placeholder:font-normal focus:outline-none"
              />
              <div className="grid grid-cols-2 divide-x divide-black/[0.06]">
                <input
                  type="text"
                  placeholder="Relationship"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full bg-transparent px-3.5 py-2.5 text-xs font-semibold focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="font-mono-tabular w-full bg-transparent px-3.5 py-2.5 text-xs font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 px-1 text-xs font-medium text-[#14171F]">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="accent-[#FC8019]"
                />
                Default contact
              </label>
              {profile.pathway === "school" && (
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={isGuardian}
                    onChange={(e) => setIsGuardian(e.target.checked)}
                    className="accent-[#1B2A4A]"
                  />
                  Parent / Guardian
                </label>
              )}
            </div>

            <div className="flex gap-2">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="submit"
                className="flex-1 rounded-full bg-[#1B2A4A] py-2.5 font-display text-xs font-extrabold text-white"
              >
                Save Contact
              </motion.button>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-full bg-[#F4F5F7] px-4 py-2.5 font-display text-xs font-bold text-[#686B78]"
              >
                Cancel
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* iOS Grouped Inset Contacts List */}
      <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className="flex items-center justify-between gap-3 px-4 py-3.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold text-white"
                style={{ backgroundColor: contact.avatarColor }}
              >
                {contact.avatarInitials}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="truncate font-display text-sm font-extrabold text-[#14171F]">
                    {contact.name}
                  </p>
                  {contact.isDefault && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FC8019]/15 px-2 py-0.5 font-display text-[10px] font-bold text-[#FF5200]">
                      <Star className="h-2.5 w-2.5 fill-[#FF5200]" /> Default
                    </span>
                  )}
                  {contact.isGuardian && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#1B2A4A]/10 px-2 py-0.5 font-display text-[10px] font-bold text-[#1B2A4A]">
                      <ShieldCheck className="h-2.5 w-2.5" /> Guardian
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#686B78]">
                  {contact.relationship} ·{" "}
                  <span className="font-mono-tabular">{contact.phone}</span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {!contact.isDefault && (
                <button
                  type="button"
                  onClick={() => updateContact(contact.id, { isDefault: true })}
                  className="rounded-full bg-[#F4F5F7] px-2.5 py-1.5 font-display text-[10px] font-bold text-[#14171F]"
                >
                  Default
                </button>
              )}
              <a
                href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1BA672]/12 text-[#1BA672]"
                aria-label={`Call ${contact.name}`}
              >
                <Phone className="h-3.5 w-3.5" />
              </a>
              {contacts.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    openConfirm({
                      title: `Remove ${contact.name}?`,
                      message:
                        "They will no longer appear in your quick walk sharing circle.",
                      confirmLabel: "Remove",
                      tone: "danger",
                      onConfirm: () => removeContact(contact.id),
                    })
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F5F7] text-[#686B78] hover:text-[#E23744]"
                  aria-label={`Remove ${contact.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-2.5 rounded-[22px] bg-white/75 p-4 text-xs text-[#686B78]">
        <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#1B2A4A]" />
        <p>
          Institutions never see your contacts or phone numbers. Sharing only
          activates during an active journey you start.
        </p>
      </div>
    </div>
  );
}
