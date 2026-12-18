export type Role = 'user' | 'admin';

export type User = {
  id: string;
  username: string;
  name: string;
  email: string;
  role: Role;
  imageUrl: string | null;
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  description: string;
  imageUrl: string | null;
  updatedAt: string;
};

export type ImageChange = File | 'remove' | undefined;
export type ProfileInput = Pick<User, 'name' | 'email'>;
export type SignUpInput = ProfileInput & { username: string; password: string };
export type ProductInput = Pick<Product, 'name' | 'sku' | 'quantity' | 'description'>;
export type UserInput = ProfileInput & { role: Role; password?: string };

export interface InventoryClient {
  currentUser(): Promise<User | null>;
  signIn(username: string, password: string): Promise<User>;
  signUp(input: SignUpInput): Promise<User>;
  signOut(): Promise<void>;
  updateProfile(input: ProfileInput, image?: ImageChange): Promise<User>;
  listProducts(): Promise<Product[]>;
  saveProduct(id: string | null, input: ProductInput, image?: ImageChange): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  listUsers(): Promise<User[]>;
  createUser(input: SignUpInput & { role: Role }): Promise<User>;
  updateUser(id: string, input: UserInput): Promise<User>;
  deleteUser(id: string): Promise<void>;
}
