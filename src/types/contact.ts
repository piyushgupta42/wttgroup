
export interface ContactOffice {
    _id?: string;
    city: string;
    country: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
    mapUrl: string;
    email: string;
    phone: string;
    displayOrder: number;
    isActive: boolean;
  }

  export interface ContactPageContent {
    hero: {
      eyebrow: string;
      headingLine1: string;
      headingLine2: string;
      headingLine3: string;
      description: string;
      footerText: string;
      mapLabel: string;
      mapDescription: string;
      scrollTarget: string;
      isActive: boolean;
    };

    connect: {
      eyebrow: string;
      headingLine1: string;
      headingLine2: string;
      description: string;
      networkLabel: string;
      networkTitle: string;
      networkDescription: string;
      emailLabel: string;
      email: string;
      emailDescription: string;
      formEyebrow: string;
      formHeading: string;
      formDescription: string;
      submitButtonText: string;
      successMessage: string;
      isActive: boolean;
    };

    outlook: {
      eyebrow: string;
      headingLine1: string;
      headingLine2: string;
      description: string;
      tagline: string;
      footerText: string;
      isActive: boolean;
    };

    seo: {
      title: string;
      description: string;
    };

    isPublished: boolean;
  }

  export interface ContactEnquiry {
    _id?: string;
    name: string;
    mobile: string;
    email?: string;
    message: string;
    status: "new" | "in-progress" | "contacted" | "closed";
    notes?: string;
    isArchived: boolean;
    createdAt?: string;
  }
