import { createContext } from 'react';

export const ThemeContext = createContext(null);

export default function ThemeContextProvider({ children }) {
  return (
    <ThemeContext.Provider value={{}}>
      {children}
    </ThemeContext.Provider>
  );
}
