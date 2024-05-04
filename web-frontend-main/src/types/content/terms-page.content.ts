import {Asset} from "contentful";

export interface TermsPageContent extends Asset {
    fields: {
        buttonLink: string;
        back: string;
        buttonText: string;
        goToDashboard: string;
        pageTitle: string;
        title: string;
        description: any;
        file: {
            url: string;
            details: {size: number; image?: {width: number; height: number}};
            fileName: string;
            contentType: string
        }
    }
}


