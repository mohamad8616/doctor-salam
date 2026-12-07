import { ReactNode } from "react";

export interface FooterLink {
  id: number;
  name: string;
  href: string;
  icon?: ReactNode;
}

/** A health blog category in the footer; rows come from the database. */
export interface FooterBlogCategory {
  slug: string;
  name: string;
  icon: string | null;
}

/** A specialty tile in the footer; rows come from the database in the layout. */
export interface FooterSpecialty {
  slug: string;
  name: string;
  icon: string | null;
}

export interface SocialLink {
  id: number;
  href: string;
  label: string;
  icon: ReactNode;
}
