export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // in demo only (not secure)
}
