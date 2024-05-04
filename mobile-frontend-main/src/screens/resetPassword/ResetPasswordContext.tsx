import React, { createContext, useContext, useState } from 'react';

import { TranslationId } from '../../types/translations';

type ResetPasswordContextState = {
  setEmail: (email: string | null) => void;
  email: string | null;
  setOTP: (otp: string | null) => void;
  otp: string | null;
  setErrorMessage: (errorMessage: TranslationId | null) => void;
  errorMessage: TranslationId | null;
};

interface ResetPasswordProviderProps {
  children: React.ReactNode;
}

const ResetPasswordContext = createContext<
  ResetPasswordContextState | undefined
>(undefined);

const ResetPasswordProvider = ({ children }: ResetPasswordProviderProps) => {
  const [email, setEmail] = useState<string | null>(null);
  const [otp, setOTP] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<TranslationId | null>(null);

  return (
    <ResetPasswordContext.Provider
      value={{ setEmail, email, setOTP, otp, setErrorMessage, errorMessage }}
    >
      {children}
    </ResetPasswordContext.Provider>
  );
};

const useResetPassword = () => {
  const context = useContext(ResetPasswordContext);

  if (context === undefined) {
    throw new Error(
      'useResetPassword must be used within a ResetPasswordProvider'
    );
  }

  return context;
};

export { ResetPasswordProvider, useResetPassword };
