/**
 * Global Color Configuration
 * Centralized color palette for the entire application
 */

export const COLORS = {
  // Primary colors (greens)
  primary: "#149777", // Dark green
  secondary: "#149777", // Lighter green

  // Accent colors
  accent: "#f3f6f5", // Red accent

  // Background
  background: "#F5F7F6", // Light background

  // Additional utility colors
  text: {
    primary: "#000000", // Primary text
    secondary: "#666666", // Secondary text
    light: "#FFFFFF", // Light text
  },

  // Status colors
  success: "#4CAF50", // Success green
  error: "#D2153D", // Error red
  warning: "#FFA500", // Warning orange
  info: "#2196F3", // Info blue

  // Dark mode colors
  darkBg: "#1A1A1A", // Dark background
  darkText: "#FFFFFF", // Dark mode text

  // Utility colors
  border: "#E0E0E0", // Border color
  shadow: "rgba(0, 0, 0, 0.1)", // Shadow color
} as const;

export type Colors = typeof COLORS;
