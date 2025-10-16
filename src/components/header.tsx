"use client"

import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { useCart } from "@/lib/cart-context"
import { Button } from "@/components/ui/button"
import { ShoppingCart, LogOut, User } from "lucide-react"

export default function Header() {
  const { user, logout } = useAuth()
  const { items } = useCart()

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-primary">
          TechStore
        </Link>

        <nav className="flex items-center gap-6">
          <Link href="/" className="text-foreground hover:text-primary transition-colors">
            Products
          </Link>

          {user?.role === "admin" && (
            <Link href="/admin" className="text-foreground hover:text-primary transition-colors">
              Admin
            </Link>
          )}

          <Link href="/cart" className="relative">
            <Button variant="outline" size="icon">
              <ShoppingCart size={20} />
              {items.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {items.length}
                </span>
              )}
            </Button>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{user.name}</span>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut size={16} className="mr-1" />
                Logout
              </Button>
            </div>
          ) : (
            <Link href="/login">
              <Button size="sm">
                <User size={16} className="mr-1" />
                Login
              </Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
