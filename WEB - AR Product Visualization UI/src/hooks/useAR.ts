import { useARContext } from "../contexts/ARContext";

/**
 * Hook to access global AR state and controls
 */
export function useAR() {
  return useARContext();
}
