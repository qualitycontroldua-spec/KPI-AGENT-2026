import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  ThemeMode,
  applyThemeModeToDocument,
  loadThemeModePreference,
  saveThemeModePreference,
} from '../utils/themeMode';

interface ThemeModeContextValue {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => ThemeMode;
}

const ThemeModeContext = createContext<ThemeModeContextValue>({
  themeMode: 'light',
  setThemeMode: () => undefined,
  toggleThemeMode: () => 'light',
});

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    const initial = loadThemeModePreference();
    applyThemeModeToDocument(initial);
    return initial;
  });

  useEffect(() => {
    applyThemeModeToDocument(themeMode);
  }, [themeMode]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    saveThemeModePreference(mode);
    applyThemeModeToDocument(mode);
  }, []);

  const toggleThemeMode = useCallback(() => {
    let nextMode: ThemeMode = 'light';
    setThemeModeState((prev) => {
      nextMode = prev === 'light' ? 'dark' : 'light';
      saveThemeModePreference(nextMode);
      applyThemeModeToDocument(nextMode);
      return nextMode;
    });
    return nextMode;
  }, []);

  return (
    <ThemeModeContext.Provider
      value={{
        themeMode,
        setThemeMode,
        toggleThemeMode,
      }}
    >
      {children}
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode(): ThemeModeContextValue {
  return useContext(ThemeModeContext);
}
