import { connectToDatabase } from '@/lib/db/mongoose';
import { User, IUser } from '@/models/User';
import { UserRole } from '@/lib/contracts/auth.contract';

export class UserRepository {
  static async findByEmail(email: string, includePassword = false): Promise<IUser | null> {
    await connectToDatabase();
    const query = User.findOne({ email: email.toLowerCase().trim() });
    if (includePassword) {
      query.select('+passwordHash');
    }
    return query.exec();
  }

  static async findById(id: string): Promise<IUser | null> {
    await connectToDatabase();
    return User.findById(id).select('-passwordHash').exec();
  }

  static async findAllAdmins(): Promise<IUser[]> {
    await connectToDatabase();
    return User.find().select('-passwordHash').sort({ createdAt: -1 }).exec();
  }

  static async create(data: {
    email: string;
    passwordHash: string;
    name: string;
    role: UserRole;
  }): Promise<IUser> {
    await connectToDatabase();
    const user = new User({
      email: data.email.toLowerCase().trim(),
      passwordHash: data.passwordHash,
      name: data.name.trim(),
      role: data.role,
    });
    return user.save();
  }

  static async count(): Promise<number> {
    await connectToDatabase();
    return User.countDocuments();
  }
}

