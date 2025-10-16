// API client untuk komunikasi dengan backend
// Sesuaikan BASE_URL dengan URL backend Anda

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  stock: number
  category: string
}

export interface CartItem {
  productId: string
  quantity: number
  product?: Product
}

export interface Order {
  id: string
  userId: string
  items: CartItem[]
  total: number
  status: string
  createdAt: string
}

export interface User {
  id: string
  email: string
  name: string
  role: "user" | "admin"
}

// Products
export async function getProducts(category?: string) {
  const url = new URL(`${BASE_URL}/products`)
  if (category) url.searchParams.append("category", category)

  const response = await fetch(url.toString())
  if (!response.ok) throw new Error("Failed to fetch products")
  return response.json()
}

export async function getProductById(id: string) {
  const response = await fetch(`${BASE_URL}/products/${id}`)
  if (!response.ok) throw new Error("Failed to fetch product")
  return response.json()
}

// Auth
export async function login(email: string, password: string) {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  if (!response.ok) throw new Error("Login failed")
  return response.json()
}

export async function register(email: string, password: string, name: string) {
  const response = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name }),
  })
  if (!response.ok) throw new Error("Registration failed")
  return response.json()
}

export async function logout() {
  const response = await fetch(`${BASE_URL}/auth/logout`, {
    method: "POST",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  })
  if (!response.ok) throw new Error("Logout failed")
  return response.json()
}

// Orders
export async function createOrder(items: CartItem[]) {
  const response = await fetch(`${BASE_URL}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({ items }),
  })
  if (!response.ok) throw new Error("Failed to create order")
  return response.json()
}

export async function getOrders() {
  const response = await fetch(`${BASE_URL}/orders`, {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  })
  if (!response.ok) throw new Error("Failed to fetch orders")
  return response.json()
}

// Admin - Products
export async function createProduct(product: Omit<Product, "id">) {
  const response = await fetch(`${BASE_URL}/admin/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify(product),
  })
  if (!response.ok) throw new Error("Failed to create product")
  return response.json()
}

export async function updateProduct(id: string, product: Partial<Product>) {
  const response = await fetch(`${BASE_URL}/admin/products/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify(product),
  })
  if (!response.ok) throw new Error("Failed to update product")
  return response.json()
}

export async function deleteProduct(id: string) {
  const response = await fetch(`${BASE_URL}/admin/products/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  })
  if (!response.ok) throw new Error("Failed to delete product")
  return response.json()
}
