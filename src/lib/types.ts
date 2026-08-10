export type Institution = {
  id: string;
  name: string;
  previousMinimumScore: number;
};

export type Preference = {
  id: string;
  preferenceNumber: number;
  institutionId: string;
  institution: Institution;
};

export type SessionUser = {
  id: string;
  fullName: string;
  email: string;
};
