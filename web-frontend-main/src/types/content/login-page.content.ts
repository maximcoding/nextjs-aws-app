import {Asset} from "contentful";

export interface LoginPageContent extends Asset {
    fields: {
        pageTitle: string;
        leftSectionTitle: string;
        LoginFormTitle: string;
        loginFormDescription: string;
        loginFormEmailFieldTitle: string;
        leftSectionMedia: {syd: {id: string}}
    } & {
        title: string;
        description: string;
        file: {
            url: string;
            details: {size: number; image?: {width: number; height: number}};
            fileName: string;
            contentType: string
        }
    };
}
