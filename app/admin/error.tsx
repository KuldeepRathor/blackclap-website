"use client";

// Catches failures in the panel layout itself (e.g. backend unreachable while
// loading the admin session), which (panel)/error.tsx cannot.
export { default } from "./(panel)/error";
