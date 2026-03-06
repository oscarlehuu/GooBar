import { useCallback, useDeferredValue, useEffect, useRef, useState } from "react";

import { getDriveHome } from "@/domains/drive/gws-drive-api";
import type { DriveHomeResult } from "@/domains/drive/drive-types";

const EMPTY_DRIVE_HOME: DriveHomeResult = {
  files: [],
  warnings: [],
};

interface UseDriveHomeResult {
  errorMessage: string | null;
  files: DriveHomeResult["files"];
  hasSearched: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  reload: () => Promise<void>;
  searchValue: string;
  setSearchValue: (value: string) => void;
  warnings: string[];
}

/**
 * Fetches recent or searched Drive files for GooBar's enabled accounts without blocking panel mount.
 */
export function useDriveHome(
  accountKey: string,
  shouldLoad: boolean,
): UseDriveHomeResult {
  const [driveHome, setDriveHome] = useState(EMPTY_DRIVE_HOME);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const deferredSearchValue = useDeferredValue(searchValue.trim());
  const hasLoadedRef = useRef(false);
  const requestSequenceRef = useRef(0);

  /**
   * Refreshes GooBar's Drive payload for the current account selection and search term.
   */
  const loadDriveHome = useCallback(
    async (query: string, showInitialLoading: boolean) => {
      const requestSequence = requestSequenceRef.current + 1;
      requestSequenceRef.current = requestSequence;
      setErrorMessage(null);
      if (showInitialLoading) {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }

      try {
        const nextDriveHome = await getDriveHome(query);
        if (requestSequence !== requestSequenceRef.current) {
          return;
        }

        setDriveHome(nextDriveHome);
        hasLoadedRef.current = true;
      } catch (error) {
        if (requestSequence !== requestSequenceRef.current) {
          return;
        }

        const message =
          error instanceof Error ? error.message : "Drive could not be loaded.";
        setErrorMessage(message);
        setDriveHome(EMPTY_DRIVE_HOME);
      } finally {
        if (requestSequence !== requestSequenceRef.current) {
          return;
        }

        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!shouldLoad) {
      hasLoadedRef.current = false;
      requestSequenceRef.current += 1;
      setDriveHome(EMPTY_DRIVE_HOME);
      setErrorMessage(null);
      setIsLoading(false);
      setIsRefreshing(false);
      return;
    }

    return () => {
      requestSequenceRef.current += 1;
    };
  }, [accountKey, deferredSearchValue, loadDriveHome, shouldLoad]);

  useEffect(() => {
    if (!shouldLoad) {
      return;
    }

    const timeoutMs = deferredSearchValue.length > 0 ? 180 : 0;
    const timeoutId = window.setTimeout(() => {
      void loadDriveHome(deferredSearchValue, !hasLoadedRef.current);
    }, timeoutMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [accountKey, deferredSearchValue, loadDriveHome, shouldLoad]);

  /**
   * Reloads the current Drive view without changing the active search query.
   */
  const reload = useCallback(async () => {
    if (!shouldLoad) {
      return;
    }

    await loadDriveHome(deferredSearchValue, false);
  }, [deferredSearchValue, loadDriveHome, shouldLoad]);

  return {
    errorMessage,
    files: driveHome.files,
    hasSearched: deferredSearchValue.length > 0,
    isLoading,
    isRefreshing,
    reload,
    searchValue,
    setSearchValue,
    warnings: driveHome.warnings,
  };
}
