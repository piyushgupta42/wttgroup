export interface MenuItem {
    _id: string;
    number: string;
    label: string;
    href: string;
    order: number;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
  }

  export interface MenuFormData {
    label: string;
    href: string;
    order: number;
    isActive: boolean;
  }
