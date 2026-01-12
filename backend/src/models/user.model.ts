import { query } from '../db';

// User interface
export interface User {
  id: number;
  email: string;
  password: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserDTO {
  email: string;
  password: string;
}

// User Model - Database operations
export const UserModel = {
  // Create new user
  async create(data: CreateUserDTO): Promise<User> {
    const result = await query(
      `INSERT INTO users (email, password) 
       VALUES ($1, $2) 
       RETURNING *`,
      [data.email, data.password]
    );
    return result.rows[0] as User;
  },

  // Find by email
  async findByEmail(email: string): Promise<User | null> {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return (result.rows[0] as User) || null;
  },

  // Find by ID
  async findById(id: number): Promise<User | null> {
    const result = await query(
      'SELECT id, email, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );
    return (result.rows[0] as User) || null;
  },

  // Check if email exists
  async emailExists(email: string): Promise<boolean> {
    const result = await query(
      'SELECT 1 FROM users WHERE email = $1',
      [email]
    );
    return (result.rowCount ?? 0) > 0;
  },

  // Delete user
  async delete(id: number): Promise<boolean> {
    const result = await query(
      'DELETE FROM users WHERE id = $1',
      [id]
    );
    return (result.rowCount ?? 0) > 0;
  },
};
