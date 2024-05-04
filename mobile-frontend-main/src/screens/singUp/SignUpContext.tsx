import React, { createContext, useContext, useState } from 'react';

type SignUpContextState = {
  setEmail: (email: string | null) => void;
  email: string | null;
};

interface SignUpProviderProps {
  children: React.ReactNode;
  initEmail?: string;
}

const SignUpContext = createContext<SignUpContextState | undefined>(undefined);

const SignUpProvider = ({ children, initEmail }: SignUpProviderProps) => {
  const [email, setEmail] = useState<string | null>(initEmail || null);

  return (
    <SignUpContext.Provider value={{ setEmail, email }}>
      {children}
    </SignUpContext.Provider>
  );
};

const useSignUp = () => {
  const context = useContext(SignUpContext);

  if (context === undefined) {
    throw new Error('useSignUp must be used within a SignUpProvider');
  }

  return context;
};

export { SignUpProvider, useSignUp };
