import { Asset } from 'contentful';

export interface VerifyPageContent extends Asset {
  fields: {
    pageTitle: string;
    emailAlreadyVerified: string;
    goToDashboard: string;
    buttonText: string;
    forgotPassword: string;
    emailVerifiedSubTitle: string;
    returnToSignIn: string;
    title: string;
    description: string;
    resendCode: string;
    file: {
      url: string;
      details: { size: number; image?: { width: number; height: number } };
      fileName: string;
      contentType: string;
    };
  };
}
