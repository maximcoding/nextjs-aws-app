import {Asset} from "contentful";

export interface DashboardPageContent extends Asset {
    fields: {
        welcomeMedia: {
            sys: {
                id: any;
            };
        };
        pageTitle: string;
        welcomeHeading: string;
        welcomeDescription: string;
        welcomeButtonText: string;
        socialsTrafficHeading: string;
        socialTrafficHeadingOne: string;
        socialTrafficHeadingTwo: string;
        socialTrafficHeadingThree: string;
        socialTrafficRunningPost: string;
        socialTrafficChartOneHeading: string;
        socialTrafficChartTwoHeading: string;
        socialTrafficChartThreeHeading: string;
        returningCustomerHeading: string;
        returningCustomerCardOneHeading: string;
        returningCustomerCardTwoHeading: string;
        returningCustomerCardThreeHeading: string;
        returningCustomerCardFourHeading: string;
        returningCustomerConversionHeading: string;
        newCustomerHeading: string;
        newCustomerCardOneHeading: string;
        newCustomerCardTwoHeading: string;
        newCustomerCardThreeHeading: string;
        newCustomerCardFourHeading: string;
        newCustomerConversionHeading: string;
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
