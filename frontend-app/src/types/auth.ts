export type LoginRequest = {
  email: string;
  password: string;
};

export type MeResponse = {
  id: string;
  email: string;
  roles: string[];
};