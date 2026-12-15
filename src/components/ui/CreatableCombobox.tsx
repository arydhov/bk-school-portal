"use client";

import React, { useState, useRef, useEffect } from "react";
import { Check, ChevronsUpDown, Plus, Search } from "lucide-react";

interface CreatableComboboxProps {
  label?: string;
  placeholder?: string;
  options: string[];
  value: string;
  onChange: (val: string) => void;
  onAddNew?: (val: string) => void;
  required?: boolean;
}

export function CreatableCombobox({
  label,
  placeholder = "Pilih atau cari opsi...",
  options,
  value,
  onChange,
  onAddNew,
  required,
}: CreatableComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter((opt) =>
    opt.toLowerCase().includes(search.toLowerCase())
  );

  const isExactMatch = options.some(
    (opt) => opt.toLowerCase() === search.trim().toLowerCase()
  );

  const handleSelect = (option: string) => {
    onChange(option);
    setSearch("");
    setIsOpen(false);
  };

  const handleAddNew = () => {
    const trimmed = search.trim();
    if (!trimmed) return;
    if (onAddNew) {
      onAddNew(trimmed);
    }
    onChange(trimmed);
    setSearch("");
    setIsOpen(false);
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      {label && (
        <label
          className="block text-xs font-medium uppercase tracking-wide mb-1.5"
          style={{ color: "#566a7f" }}
        >
          {label} {required && <span style={{ color: "#ff3e1d" }}>*</span>}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-md border text-sm transition-all text-left bg-white"
        style={{
          borderColor: isOpen ? "#696cff" : "#d9dee3",
          color: value ? "#384551" : "#a1acb8",
          boxShadow: isOpen ? "0 0 0 0.2rem rgba(105, 108, 255, 0.15)" : "none",
        }}
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronsUpDown className="w-4 h-4 ml-2 shrink-0" style={{ color: "#a1acb8" }} />
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div
          className="absolute z-50 w-full mt-1.5 rounded-lg bg-white overflow-hidden"
          style={{ boxShadow: "0 4px 20px rgba(67, 89, 113, 0.2)", border: "1px solid #eceef1" }}
        >
          {/* Search Box */}
          <div className="flex items-center px-3 py-2.5 border-b border-[#eceef1] bg-[#f5f5f9]">
            <Search className="w-4 h-4 mr-2 shrink-0" style={{ color: "#a1acb8" }} />
            <input
              type="text"
              className="w-full text-sm bg-transparent outline-none placeholder:text-[#a1acb8]"
              placeholder="Ketik untuk mencari atau menambah..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
              style={{ color: "#384551" }}
            />
          </div>

          {/* Options List */}
          <div className="max-h-56 overflow-y-auto py-1">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelect(opt)}
                  className="w-full flex items-center justify-between px-3.5 py-2 text-sm text-left transition-colors hover:bg-[#f5f5f9]"
                  style={{
                    color: value === opt ? "#696cff" : "#566a7f",
                    fontWeight: value === opt ? 600 : 400,
                    background: value === opt ? "#e7e7ff" : undefined,
                  }}
                >
                  <span className="truncate">{opt}</span>
                  {value === opt && <Check className="w-4 h-4 ml-2 shrink-0" />}
                </button>
              ))
            ) : (
              <div className="px-3.5 py-3 text-xs text-center" style={{ color: "#a1acb8" }}>
                Opsi tidak ditemukan
              </div>
            )}

            {/* Add New Option on-the-fly */}
            {search.trim() && !isExactMatch && onAddNew && (
              <div className="p-1.5 border-t border-[#eceef1]">
                <button
                  type="button"
                  onClick={handleAddNew}
                  className="w-full flex items-center px-3 py-2 text-xs font-semibold rounded-md transition-colors bg-label-primary hover:opacity-90"
                >
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Tambah &quot;<span className="underline">{search.trim()}</span>&quot; baru
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
