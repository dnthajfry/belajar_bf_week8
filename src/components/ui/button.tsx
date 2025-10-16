import React from "react";

type ButtonVariant = "default" | "outline";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit" | "reset";
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type" | "onClick" | "disabled" | "className">;

export function Button({
  children,
  className = "",
  type = "button",
  variant = "default",
  size = "md",
  disabled = false,
  onClick,
  ...rest
}: ButtonProps) {
  const sizeClasses =
    size === "sm" ? "px-3 py-1.5 text-sm" : size === "lg" ? "px-5 py-3 text-base" : "px-4 py-2";
  const baseClasses = `${sizeClasses} rounded-lg transition`;
  const variantClasses =
    variant === "outline"
      ? "border border-gray-300 text-gray-800 bg-transparent hover:bg-gray-50"
      : "bg-blue-600 text-white hover:bg-blue-700";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses} ${disabled ? "opacity-60 cursor-not-allowed" : ""} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
