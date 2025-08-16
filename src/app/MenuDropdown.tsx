"use client"
import { useState } from "react"
import Link from "next/link"
import { NavLink } from "@/components/nav-links"
import { Menu, X } from "lucide-react"

export function MenuDropdown({ user }: { user: any }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        className="p-2 rounded-md border bg-white md:hidden"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-40 rounded-md shadow-lg bg-white border z-50 flex flex-col">
          {user ? <NavLink href="/private">Private</NavLink> : null}
          <NavLink href="/forms">Forms</NavLink>
          <NavLink href="/error">Error</NavLink>
          <NavLink href="/tournament-parser">Tournament Parser</NavLink>
        </div>
      )}
    </div>
  )
}
