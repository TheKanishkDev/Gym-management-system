export type SelectedGym = {
  id: string;
  slug: string;
  name: string;
};

export type AuthSession = {
  accessToken: string;
  tokenType: "Bearer";
  expiresAt: string;
  csrfToken: string;
  userId: string;
  gym: SelectedGym;
  roles: string[];
  permissions: string[];
};

export type GymContext = SelectedGym & { roles: string[] };
